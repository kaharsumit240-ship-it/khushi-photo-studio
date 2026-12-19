import 'dotenv/config';
import crypto from 'crypto';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  createGalleryRecord,
  createPackageRecord,
  createPublicBooking,
  createPublicFeedback,
  createServiceRecord,
  createShortVideoRecord,
  deleteBookingById,
  deleteFeedbackById,
  deleteGalleryRecord,
  deletePackageRecord,
  deleteServiceRecord,
  deleteShortVideoRecord,
  getAdminOverview,
  getPublicStudioData,
  updateBookingStatusById,
  updateGalleryRecord,
  updatePackageRecord,
  updateServiceRecord,
  updateShortVideoRecord,
  updateSiteSettingsRecord,
} from './src/db/studio.ts';
import {
  isAuthorizedAdmin,
  requireAdmin,
  requireAuth,
  type AuthRequest,
} from './src/middleware/auth.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALLOWED_BOOKING_STATUSES = new Set([
  'pending',
  'confirmed',
  'completed',
  'cancelled',
]);

const ALLOWED_CATEGORIES = new Set([
  'wedding',
  'pre-wedding',
  'birthday',
  'events',
  'album-designing',
  'video-mixing',
]);

const UPLOAD_DIR = path.resolve(__dirname, 'public', 'assets', 'uploads');

const BOOKING_WINDOW_MS = 10 * 60 * 1000;
const MAX_BOOKINGS_PER_WINDOW = 8;
const bookingHits = new Map<string, number[]>();

function isBookingRateLimited(clientKey: string): boolean {
  const now = Date.now();
  const timestamps = (bookingHits.get(clientKey) || []).filter(
    (t) => now - t < BOOKING_WINDOW_MS
  );
  if (timestamps.length >= MAX_BOOKINGS_PER_WINDOW) {
    bookingHits.set(clientKey, timestamps);
    return true;
  }
  timestamps.push(now);
  bookingHits.set(clientKey, timestamps);
  if (bookingHits.size > 500) {
    for (const [k, times] of bookingHits.entries()) {
      if (times.every((t) => now - t >= BOOKING_WINDOW_MS)) {
        bookingHits.delete(k);
      }
    }
  }
  return false;
}

const FEEDBACK_WINDOW_MS = 10 * 60 * 1000;
const MAX_FEEDBACKS_PER_WINDOW = 6;
const feedbackHits = new Map<string, number[]>();

function isFeedbackRateLimited(clientKey: string): boolean {
  const now = Date.now();
  const timestamps = (feedbackHits.get(clientKey) || []).filter(
    (t) => now - t < FEEDBACK_WINDOW_MS
  );
  if (timestamps.length >= MAX_FEEDBACKS_PER_WINDOW) {
    feedbackHits.set(clientKey, timestamps);
    return true;
  }
  timestamps.push(now);
  feedbackHits.set(clientKey, timestamps);
  if (feedbackHits.size > 500) {
    for (const [k, times] of feedbackHits.entries()) {
      if (times.every((t) => now - t >= FEEDBACK_WINDOW_MS)) {
        feedbackHits.delete(k);
      }
    }
  }
  return false;
}

function isPrivateOrLocalHost(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (
    host === 'localhost' ||
    host === '0.0.0.0' ||
    host === '::1' ||
    host.endsWith('.local') ||
    host.endsWith('.internal')
  ) {
    return true;
  }
  const ipv4Match = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(host);
  if (!ipv4Match) return false;
  const [, a, b] = ipv4Match.map(Number);
  return (
    a === 10 ||
    a === 127 ||
    a === 0 ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168)
  );
}

function isSafeImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed || trimmed.includes('..')) return false;
  if (trimmed.startsWith('/src/assets/') || trimmed.startsWith('/assets/')) {
    const normalized = path.posix.normalize(trimmed);
    return (
      normalized.startsWith('/src/assets/') || normalized.startsWith('/assets/')
    );
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return false;
    }
    return !isPrivateOrLocalHost(parsed.hostname);
  } catch {
    return false;
  }
}

function isSafeVideoUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed || trimmed.includes('..')) return false;
  if (trimmed.startsWith('/assets/videos/')) {
    const normalized = path.posix.normalize(trimmed);
    return normalized.startsWith('/assets/videos/');
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return false;
    }
    return !isPrivateOrLocalHost(parsed.hostname);
  } catch {
    return false;
  }
}

function cleanText(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLen);
}

function parsePositiveId(raw: string): number | null {
  const n = Number(raw);
  if (!Number.isInteger(n) || n <= 0) return null;
  return n;
}

function isValidIsoDate(val: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(val);
}

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;

  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader(
      'Permissions-Policy',
      'camera=(), microphone=(), geolocation=()'
    );
    next();
  });
  app.use(['/api/admin', '/api/auth'], (_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    res.setHeader('Pragma', 'no-cache');
    next();
  });
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  app.use('/assets/uploads', express.static(UPLOAD_DIR));

  // Admin: Direct photo upload from device (parsed up to 8MB before global 512kb parser)
  app.post(
    '/api/admin/upload-image',
    express.json({ limit: '8mb' }),
    requireAuth,
    requireAdmin,
    async (req: AuthRequest, res) => {
      const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl.trim() : '';
      const match = /^data:image\/(?:jpeg|jpg|png|webp);base64,([A-Za-z0-9+/=]+)$/i.exec(
        dataUrl
      );
      if (!match) {
        res.status(400).json({
          error: 'Please choose a valid JPG, PNG, or WebP image file.',
        });
        return;
      }

      const buf = Buffer.from(match[1], 'base64');
      if (buf.length === 0 || buf.length > 5 * 1024 * 1024) {
        res.status(400).json({
          error: 'Image size must be under 5 MB.',
        });
        return;
      }

      let ext: 'jpg' | 'png' | 'webp' | null = null;
      if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
        ext = 'jpg';
      } else if (
        buf.length >= 4 &&
        buf[0] === 0x89 &&
        buf[1] === 0x50 &&
        buf[2] === 0x4e &&
        buf[3] === 0x47
      ) {
        ext = 'png';
      } else if (
        buf.length >= 12 &&
        buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
        buf.subarray(8, 12).toString('ascii') === 'WEBP'
      ) {
        ext = 'webp';
      }

      if (!ext) {
        res.status(400).json({
          error: 'Invalid image file signature. Only JPG, PNG, and WebP are allowed.',
        });
        return;
      }

      const safeName = `studio_${Date.now()}_${crypto.randomBytes(6).toString('hex')}.${ext}`;
      const targetPath = path.resolve(UPLOAD_DIR, safeName);
      if (!targetPath.startsWith(UPLOAD_DIR + path.sep)) {
        res.status(400).json({ error: 'Invalid upload destination.' });
        return;
      }

      try {
        await fs.promises.writeFile(targetPath, buf);
        res.status(201).json({ url: `/assets/uploads/${safeName}` });
      } catch (error: unknown) {
        const message =
          error instanceof Error ? error.message : 'Unable to save uploaded image.';
        res.status(500).json({ error: message });
      }
    }
  );

  app.use(express.json({ limit: '512kb' }));

  // Public studio content (no PII or private bookings)
  app.get('/api/public/studio', async (_req, res) => {
    try {
      const data = await getPublicStudioData();
      res.json(data);
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'Unable to load studio data.';
      res.status(500).json({ error: message });
    }
  });

  // Public customer booking intake (rate-limited + validated)
  app.post('/api/public/bookings', async (req, res) => {
    const clientKey = req.ip || 'unknown';
    if (isBookingRateLimited(clientKey)) {
      res.status(429).json({
        error:
          'Too many booking requests submitted recently. Please wait a few minutes or contact via WhatsApp.',
      });
      return;
    }

    try {
      const customerName = cleanText(req.body?.customerName, 120);
      const mobileNumber = cleanText(req.body?.mobileNumber, 24);
      const serviceType = cleanText(req.body?.serviceType, 80);
      const eventDate = cleanText(req.body?.eventDate, 30);
      const eventLocation = cleanText(req.body?.eventLocation, 200);
      const message = cleanText(req.body?.message ?? '', 1200);

      const mobileDigits = mobileNumber.replace(/\D/g, '');
      if (
        customerName.length < 2 ||
        mobileDigits.length < 10 ||
        mobileDigits.length > 15 ||
        !serviceType ||
        !isValidIsoDate(eventDate) ||
        eventLocation.length < 2
      ) {
        res.status(400).json({
          error:
            'Please provide valid name, 10 to 15 digit mobile number, service, valid event date (YYYY-MM-DD), and event location.',
        });
        return;
      }

      const booking = await createPublicBooking({
        customerName,
        mobileNumber,
        serviceType,
        eventDate,
        eventLocation,
        message,
      });

      res.status(201).json({
        booking,
      });
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'Unable to submit booking.';
      res.status(500).json({ error: message });
    }
  });

  // Public customer feedback submission (rate-limited + validated)
  app.post('/api/public/feedback', async (req, res) => {
    const clientKey = req.ip || 'unknown';
    if (isFeedbackRateLimited(clientKey)) {
      res.status(429).json({
        error:
          'Too many feedback submissions recently. Please wait a few minutes and try again.',
      });
      return;
    }

    try {
      const customerName = cleanText(req.body?.customerName, 80);
      const serviceType = cleanText(req.body?.serviceType ?? 'General', 60) || 'General';
      const ratingRaw = Number(req.body?.rating);
      const message = cleanText(req.body?.message, 800);

      if (
        customerName.length < 2 ||
        !Number.isInteger(ratingRaw) ||
        ratingRaw < 1 ||
        ratingRaw > 5 ||
        message.length < 5
      ) {
        res.status(400).json({
          error:
            'Please provide your name (at least 2 characters), a star rating from 1 to 5, and a short feedback message.',
        });
        return;
      }

      const feedback = await createPublicFeedback({
        customerName,
        serviceType,
        rating: ratingRaw,
        message,
      });

      res.status(201).json({ feedback });
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'Unable to submit feedback.';
      res.status(500).json({ error: message });
    }
  });

  // Authenticated profile check
  app.get('/api/auth/me', requireAuth, (req: AuthRequest, res) => {
    const isAdmin = isAuthorizedAdmin(req);
    res.json({
      uid: req.dbUser?.uid,
      email: req.dbUser?.email,
      role: isAdmin ? 'admin' : 'user',
      isAdmin,
    });
  });

  // Protected Admin overview
  app.get(
    '/api/admin/overview',
    requireAuth,
    requireAdmin,
    async (_req: AuthRequest, res) => {
      try {
        const overview = await getAdminOverview();
        res.json(overview);
      } catch (error: unknown) {
        const message =
          error instanceof Error ? error.message : 'Failed to load dashboard.';
        res.status(500).json({ error: message });
      }
    }
  );

  // Admin: Bookings status update & deletion
  app.patch(
    '/api/admin/bookings/:id',
    requireAuth,
    requireAdmin,
    async (req: AuthRequest, res) => {
      const id = parsePositiveId(req.params.id);
      const status = cleanText(req.body?.status, 30);
      if (!id || !ALLOWED_BOOKING_STATUSES.has(status)) {
        res.status(400).json({ error: 'Invalid booking id or status.' });
        return;
      }
      try {
        const updated = await updateBookingStatusById(id, status);
        if (!updated) {
          res.status(404).json({ error: 'Booking not found.' });
          return;
        }
        res.json(updated);
      } catch (error: unknown) {
        const message =
          error instanceof Error ? error.message : 'Failed to update booking.';
        res.status(500).json({ error: message });
      }
    }
  );

  app.delete(
    '/api/admin/bookings/:id',
    requireAuth,
    requireAdmin,
    async (req: AuthRequest, res) => {
      const id = parsePositiveId(req.params.id);
      if (!id) {
        res.status(400).json({ error: 'Invalid booking id.' });
        return;
      }
      try {
        const deleted = await deleteBookingById(id);
        if (!deleted) {
          res.status(404).json({ error: 'Booking not found.' });
          return;
        }
        res.json(deleted);
      } catch (error: unknown) {
        const message =
          error instanceof Error ? error.message : 'Failed to delete booking.';
        res.status(500).json({ error: message });
      }
    }
  );

  // Admin: Customer feedback deletion (owner-only)
  app.delete(
    '/api/admin/feedback/:id',
    requireAuth,
    requireAdmin,
    async (req: AuthRequest, res) => {
      const id = parsePositiveId(req.params.id);
      if (!id) {
        res.status(400).json({ error: 'Invalid feedback id.' });
        return;
      }
      try {
        const deleted = await deleteFeedbackById(id);
        if (!deleted) {
          res.status(404).json({ error: 'Feedback not found.' });
          return;
        }
        res.json(deleted);
      } catch (error: unknown) {
        const message =
          error instanceof Error ? error.message : 'Failed to delete feedback.';
        res.status(500).json({ error: message });
      }
    }
  );

  // Admin: Website settings update
  app.put(
    '/api/admin/settings',
    requireAuth,
    requireAdmin,
    async (req: AuthRequest, res) => {
      const id = parsePositiveId(String(req.body?.id ?? '1'));
      if (!id) {
        res.status(400).json({ error: 'Invalid settings id.' });
        return;
      }

      const payload = {
        businessName: cleanText(req.body?.businessName, 120),
        locationEn: cleanText(req.body?.locationEn, 160),
        locationHi: cleanText(req.body?.locationHi, 160),
        whatsapp1: cleanText(req.body?.whatsapp1, 30),
        whatsapp2: cleanText(req.body?.whatsapp2, 30),
        heroTaglineEn: cleanText(req.body?.heroTaglineEn, 200),
        heroTaglineHi: cleanText(req.body?.heroTaglineHi, 200),
        heroSubtitleEn: cleanText(req.body?.heroSubtitleEn, 500),
        heroSubtitleHi: cleanText(req.body?.heroSubtitleHi, 500),
        aboutStoryEn: cleanText(req.body?.aboutStoryEn, 1200),
        aboutStoryHi: cleanText(req.body?.aboutStoryHi, 1200),
      };

      if (
        !payload.businessName ||
        !payload.locationEn ||
        !payload.locationHi ||
        !payload.whatsapp1 ||
        !payload.whatsapp2
      ) {
        res.status(400).json({
          error: 'Business name, locations, and WhatsApp numbers are required.',
        });
        return;
      }

      try {
        const updated = await updateSiteSettingsRecord(id, payload);
        if (!updated) {
          res.status(404).json({ error: 'Settings record not found.' });
          return;
        }
        res.json(updated);
      } catch (error: unknown) {
        const message =
          error instanceof Error ? error.message : 'Failed to save settings.';
        res.status(500).json({ error: message });
      }
    }
  );

  // Admin: Services CRUD
  app.post(
    '/api/admin/services',
    requireAuth,
    requireAdmin,
    async (req: AuthRequest, res) => {
      const slug = cleanText(req.body?.slug, 60)
        .toLowerCase()
        .replace(/[^a-z0-9-]/g, '-');
      const titleEn = cleanText(req.body?.titleEn, 120);
      const titleHi = cleanText(req.body?.titleHi, 120);
      const summaryEn = cleanText(req.body?.summaryEn, 300);
      const summaryHi = cleanText(req.body?.summaryHi, 300);
      const descriptionEn = cleanText(req.body?.descriptionEn, 1000);
      const descriptionHi = cleanText(req.body?.descriptionHi, 1000);
      const highlightsEn = cleanText(req.body?.highlightsEn ?? '[]', 1500);
      const highlightsHi = cleanText(req.body?.highlightsHi ?? '[]', 1500);
      const imageUrl = cleanText(req.body?.imageUrl, 500);
      const sortOrder = Number(req.body?.sortOrder) || 0;
      const isActive = req.body?.isActive !== false;

      if (!slug || !titleEn || !titleHi || !isSafeImageUrl(imageUrl)) {
        res.status(400).json({ error: 'Invalid service fields or image URL.' });
        return;
      }

      try {
        const created = await createServiceRecord({
          slug,
          titleEn,
          titleHi,
          summaryEn,
          summaryHi,
          descriptionEn,
          descriptionHi,
          highlightsEn,
          highlightsHi,
          imageUrl,
          sortOrder,
          isActive,
        });
        res.status(201).json(created);
      } catch (error: unknown) {
        const message =
          error instanceof Error ? error.message : 'Failed to create service.';
        res.status(500).json({ error: message });
      }
    }
  );

  app.put(
    '/api/admin/services/:id',
    requireAuth,
    requireAdmin,
    async (req: AuthRequest, res) => {
      const id = parsePositiveId(req.params.id);
      if (!id) {
        res.status(400).json({ error: 'Invalid service id.' });
        return;
      }

      const imageUrl = cleanText(req.body?.imageUrl, 500);
      if (imageUrl && !isSafeImageUrl(imageUrl)) {
        res.status(400).json({ error: 'Invalid image URL.' });
        return;
      }

      const titleEn = cleanText(req.body?.titleEn, 120);
      const titleHi = cleanText(req.body?.titleHi, 120);
      const summaryEn = cleanText(req.body?.summaryEn, 300);
      const summaryHi = cleanText(req.body?.summaryHi, 300);
      const descriptionEn = cleanText(req.body?.descriptionEn, 1000);
      const descriptionHi = cleanText(req.body?.descriptionHi, 1000);

      if (!titleEn || !titleHi || !summaryEn || !summaryHi) {
        res.status(400).json({ error: 'Service titles and summaries are required.' });
        return;
      }

      try {
        const updated = await updateServiceRecord(id, {
          titleEn,
          titleHi,
          summaryEn,
          summaryHi,
          ...(descriptionEn ? { descriptionEn } : {}),
          ...(descriptionHi ? { descriptionHi } : {}),
          highlightsEn: cleanText(req.body?.highlightsEn ?? '[]', 1500),
          highlightsHi: cleanText(req.body?.highlightsHi ?? '[]', 1500),
          ...(imageUrl ? { imageUrl } : {}),
          sortOrder: Number(req.body?.sortOrder) || 0,
          isActive: req.body?.isActive !== false,
        });
        if (!updated) {
          res.status(404).json({ error: 'Service not found.' });
          return;
        }
        res.json(updated);
      } catch (error: unknown) {
        const message =
          error instanceof Error ? error.message : 'Failed to update service.';
        res.status(500).json({ error: message });
      }
    }
  );

  app.delete(
    '/api/admin/services/:id',
    requireAuth,
    requireAdmin,
    async (req: AuthRequest, res) => {
      const id = parsePositiveId(req.params.id);
      if (!id) {
        res.status(400).json({ error: 'Invalid service id.' });
        return;
      }
      try {
        const deleted = await deleteServiceRecord(id);
        if (!deleted) {
          res.status(404).json({ error: 'Service not found.' });
          return;
        }
        res.json(deleted);
      } catch (error: unknown) {
        const message =
          error instanceof Error ? error.message : 'Failed to delete service.';
        res.status(500).json({ error: message });
      }
    }
  );

  // Admin: Packages CRUD
  app.post(
    '/api/admin/packages',
    requireAuth,
    requireAdmin,
    async (req: AuthRequest, res) => {
      const category = cleanText(req.body?.category, 60);
      const nameEn = cleanText(req.body?.nameEn, 120);
      const nameHi = cleanText(req.body?.nameHi, 120);
      const priceLabelEn = cleanText(req.body?.priceLabelEn, 80);
      const priceLabelHi = cleanText(req.body?.priceLabelHi, 80);
      const featuresEn = cleanText(req.body?.featuresEn ?? '[]', 1500);
      const featuresHi = cleanText(req.body?.featuresHi ?? '[]', 1500);
      const isFeatured = Boolean(req.body?.isFeatured);
      const sortOrder = Number(req.body?.sortOrder) || 0;

      if (
        !ALLOWED_CATEGORIES.has(category) ||
        !nameEn ||
        !nameHi ||
        !priceLabelEn ||
        !priceLabelHi
      ) {
        res.status(400).json({ error: 'All package fields and valid category are required.' });
        return;
      }

      try {
        const created = await createPackageRecord({
          category,
          nameEn,
          nameHi,
          priceLabelEn,
          priceLabelHi,
          featuresEn,
          featuresHi,
          isFeatured,
          sortOrder,
        });
        res.status(201).json(created);
      } catch (error: unknown) {
        const message =
          error instanceof Error ? error.message : 'Failed to create package.';
        res.status(500).json({ error: message });
      }
    }
  );

  app.put(
    '/api/admin/packages/:id',
    requireAuth,
    requireAdmin,
    async (req: AuthRequest, res) => {
      const id = parsePositiveId(req.params.id);
      if (!id) {
        res.status(400).json({ error: 'Invalid package id.' });
        return;
      }
      const category = cleanText(req.body?.category, 60);
      const nameEn = cleanText(req.body?.nameEn, 120);
      const nameHi = cleanText(req.body?.nameHi, 120);
      const priceLabelEn = cleanText(req.body?.priceLabelEn, 80);
      const priceLabelHi = cleanText(req.body?.priceLabelHi, 80);

      if (
        !ALLOWED_CATEGORIES.has(category) ||
        !nameEn ||
        !nameHi ||
        !priceLabelEn ||
        !priceLabelHi
      ) {
        res.status(400).json({ error: 'Valid package category, names, and price labels are required.' });
        return;
      }

      try {
        const updated = await updatePackageRecord(id, {
          category,
          nameEn,
          nameHi,
          priceLabelEn,
          priceLabelHi,
          featuresEn: cleanText(req.body?.featuresEn ?? '[]', 1500),
          featuresHi: cleanText(req.body?.featuresHi ?? '[]', 1500),
          isFeatured: Boolean(req.body?.isFeatured),
          sortOrder: Number(req.body?.sortOrder) || 0,
        });
        if (!updated) {
          res.status(404).json({ error: 'Package not found.' });
          return;
        }
        res.json(updated);
      } catch (error: unknown) {
        const message =
          error instanceof Error ? error.message : 'Failed to update package.';
        res.status(500).json({ error: message });
      }
    }
  );

  app.delete(
    '/api/admin/packages/:id',
    requireAuth,
    requireAdmin,
    async (req: AuthRequest, res) => {
      const id = parsePositiveId(req.params.id);
      if (!id) {
        res.status(400).json({ error: 'Invalid package id.' });
        return;
      }
      try {
        const deleted = await deletePackageRecord(id);
        if (!deleted) {
          res.status(404).json({ error: 'Package not found.' });
          return;
        }
        res.json(deleted);
      } catch (error: unknown) {
        const message =
          error instanceof Error ? error.message : 'Failed to delete package.';
        res.status(500).json({ error: message });
      }
    }
  );

  // Admin: Gallery CRUD
  app.post(
    '/api/admin/gallery',
    requireAuth,
    requireAdmin,
    async (req: AuthRequest, res) => {
      const titleEn = cleanText(req.body?.titleEn, 140);
      const titleHi = cleanText(req.body?.titleHi, 140);
      const category = cleanText(req.body?.category, 60);
      const locationLabelEn = cleanText(
        req.body?.locationLabelEn ?? 'Harda, Madhya Pradesh',
        120
      );
      const locationLabelHi = cleanText(
        req.body?.locationLabelHi ?? 'हरदा, मध्य प्रदेश',
        120
      );
      const imageUrl = cleanText(req.body?.imageUrl, 500);
      const cameraMeta = cleanText(
        req.body?.cameraMeta ?? '50mm f/1.4 · Editorial',
        100
      );
      const folder = 'general';
      const featuredOnHome = req.body?.featuredOnHome !== false;

      if (
        !titleEn ||
        !titleHi ||
        !ALLOWED_CATEGORIES.has(category) ||
        !isSafeImageUrl(imageUrl)
      ) {
        res.status(400).json({ error: 'Invalid gallery item, category, or image URL.' });
        return;
      }

      try {
        const created = await createGalleryRecord({
          titleEn,
          titleHi,
          category,
          locationLabelEn,
          locationLabelHi,
          imageUrl,
          cameraMeta,
          folder,
          featuredOnHome,
        });
        res.status(201).json(created);
      } catch (error: unknown) {
        const message =
          error instanceof Error ? error.message : 'Failed to add photo.';
        res.status(500).json({ error: message });
      }
    }
  );

  app.put(
    '/api/admin/gallery/:id',
    requireAuth,
    requireAdmin,
    async (req: AuthRequest, res) => {
      const id = parsePositiveId(req.params.id);
      if (!id) {
        res.status(400).json({ error: 'Invalid gallery id.' });
        return;
      }
      const imageUrl = cleanText(req.body?.imageUrl, 500);
      if (imageUrl && !isSafeImageUrl(imageUrl)) {
        res.status(400).json({ error: 'Invalid image URL.' });
        return;
      }

      const titleEn = cleanText(req.body?.titleEn, 140);
      const titleHi = cleanText(req.body?.titleHi, 140);
      const category = cleanText(req.body?.category, 60);
      const folder = 'general';

      if (!titleEn || !titleHi || !ALLOWED_CATEGORIES.has(category)) {
        res.status(400).json({ error: 'Valid gallery titles and category are required.' });
        return;
      }

      try {
        const updated = await updateGalleryRecord(id, {
          titleEn,
          titleHi,
          category,
          locationLabelEn: cleanText(req.body?.locationLabelEn, 120),
          locationLabelHi: cleanText(req.body?.locationLabelHi, 120),
          ...(imageUrl ? { imageUrl } : {}),
          cameraMeta: cleanText(req.body?.cameraMeta, 100),
          folder,
          featuredOnHome: req.body?.featuredOnHome !== false,
        });
        if (!updated) {
          res.status(404).json({ error: 'Gallery photo not found.' });
          return;
        }
        res.json(updated);
      } catch (error: unknown) {
        const message =
          error instanceof Error ? error.message : 'Failed to update photo.';
        res.status(500).json({ error: message });
      }
    }
  );

  app.delete(
    '/api/admin/gallery/:id',
    requireAuth,
    requireAdmin,
    async (req: AuthRequest, res) => {
      const id = parsePositiveId(req.params.id);
      if (!id) {
        res.status(400).json({ error: 'Invalid gallery id.' });
        return;
      }
      try {
        const deleted = await deleteGalleryRecord(id);
        if (!deleted) {
          res.status(404).json({ error: 'Gallery photo not found.' });
          return;
        }
        res.json(deleted);
      } catch (error: unknown) {
        const message =
          error instanceof Error ? error.message : 'Failed to delete photo.';
        res.status(500).json({ error: message });
      }
    }
  );

  // Admin: Short Videos / Reels CRUD
  app.post(
    '/api/admin/short-videos',
    requireAuth,
    requireAdmin,
    async (req: AuthRequest, res) => {
      const titleEn = cleanText(req.body?.titleEn, 140);
      const titleHi = cleanText(req.body?.titleHi, 140);
      const category = cleanText(req.body?.category, 60);
      const videoUrl = cleanText(req.body?.videoUrl, 600);
      const thumbnailUrl = cleanText(
        req.body?.thumbnailUrl ||
          '/assets/aistudio/Glamorous_Red_and_Gold_Bridal_Portrait_8472d2e7.png',
        500
      );
      const durationLabel = cleanText(req.body?.durationLabel ?? '0:30', 20);
      const featuredOnHome = req.body?.featuredOnHome !== false;

      if (
        !titleEn ||
        !titleHi ||
        !ALLOWED_CATEGORIES.has(category) ||
        !isSafeVideoUrl(videoUrl) ||
        !isSafeImageUrl(thumbnailUrl)
      ) {
        res.status(400).json({
          error:
            'Please provide valid English & Hindi titles, category, video URL (MP4 / YouTube Shorts / Instagram Reel), and thumbnail URL.',
        });
        return;
      }

      try {
        const created = await createShortVideoRecord({
          titleEn,
          titleHi,
          category,
          videoUrl,
          thumbnailUrl,
          durationLabel: durationLabel || '0:30',
          featuredOnHome,
        });
        res.status(201).json(created);
      } catch (error: unknown) {
        const message =
          error instanceof Error ? error.message : 'Failed to add short video.';
        res.status(500).json({ error: message });
      }
    }
  );

  app.put(
    '/api/admin/short-videos/:id',
    requireAuth,
    requireAdmin,
    async (req: AuthRequest, res) => {
      const id = parsePositiveId(req.params.id);
      if (!id) {
        res.status(400).json({ error: 'Invalid short video id.' });
        return;
      }

      const titleEn = cleanText(req.body?.titleEn, 140);
      const titleHi = cleanText(req.body?.titleHi, 140);
      const category = cleanText(req.body?.category, 60);
      const videoUrl = cleanText(req.body?.videoUrl, 600);
      const thumbnailUrl = cleanText(req.body?.thumbnailUrl, 500);

      if (videoUrl && !isSafeVideoUrl(videoUrl)) {
        res.status(400).json({ error: 'Invalid video URL.' });
        return;
      }
      if (thumbnailUrl && !isSafeImageUrl(thumbnailUrl)) {
        res.status(400).json({ error: 'Invalid thumbnail URL.' });
        return;
      }
      if (!titleEn || !titleHi || !ALLOWED_CATEGORIES.has(category)) {
        res
          .status(400)
          .json({ error: 'Valid short video titles and category are required.' });
        return;
      }

      try {
        const updated = await updateShortVideoRecord(id, {
          titleEn,
          titleHi,
          category,
          ...(videoUrl ? { videoUrl } : {}),
          ...(thumbnailUrl ? { thumbnailUrl } : {}),
          durationLabel: cleanText(req.body?.durationLabel ?? '0:30', 20),
          featuredOnHome: req.body?.featuredOnHome !== false,
        });
        if (!updated) {
          res.status(404).json({ error: 'Short video not found.' });
          return;
        }
        res.json(updated);
      } catch (error: unknown) {
        const message =
          error instanceof Error ? error.message : 'Failed to update short video.';
        res.status(500).json({ error: message });
      }
    }
  );

  app.delete(
    '/api/admin/short-videos/:id',
    requireAuth,
    requireAdmin,
    async (req: AuthRequest, res) => {
      const id = parsePositiveId(req.params.id);
      if (!id) {
        res.status(400).json({ error: 'Invalid short video id.' });
        return;
      }
      try {
        const deleted = await deleteShortVideoRecord(id);
        if (!deleted) {
          res.status(404).json({ error: 'Short video not found.' });
          return;
        }
        res.json(deleted);
      } catch (error: unknown) {
        const message =
          error instanceof Error ? error.message : 'Failed to delete short video.';
        res.status(500).json({ error: message });
      }
    }
  );

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`KHUSHI PHOTO STUDIO server listening on port ${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
