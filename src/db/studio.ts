import { asc, desc, eq } from 'drizzle-orm';
import { db } from './index.ts';
import {
  bookings,
  feedbacks,
  galleryItems,
  packages,
  services,
  shortVideos,
  siteSettings,
} from './schema.ts';
import { ensureDefaultStudioData } from './seed.ts';

export async function getPublicStudioData() {
  try {
    await ensureDefaultStudioData();

    const [
      settingsRows,
      serviceRows,
      packageRows,
      galleryRows,
      shortVideoRows,
      feedbackRows,
    ] = await Promise.all([
      db.select().from(siteSettings).orderBy(asc(siteSettings.id)).limit(1),
      db
        .select()
        .from(services)
        .where(eq(services.isActive, true))
        .orderBy(asc(services.sortOrder), asc(services.id)),
      db
        .select()
        .from(packages)
        .orderBy(asc(packages.sortOrder), asc(packages.id)),
      db
        .select()
        .from(galleryItems)
        .orderBy(desc(galleryItems.featuredOnHome), desc(galleryItems.id)),
      db
        .select()
        .from(shortVideos)
        .orderBy(desc(shortVideos.featuredOnHome), desc(shortVideos.id)),
      db
        .select({
          id: feedbacks.id,
          customerName: feedbacks.customerName,
          serviceType: feedbacks.serviceType,
          rating: feedbacks.rating,
          message: feedbacks.message,
          createdAt: feedbacks.createdAt,
        })
        .from(feedbacks)
        .orderBy(desc(feedbacks.createdAt), desc(feedbacks.id))
        .limit(50),
    ]);

    const seenGalleryUrls = new Set<string>();
    const uniqueGalleryRows = galleryRows.filter((item) => {
      const key = item.imageUrl.trim();
      if (!key || seenGalleryUrls.has(key)) return false;
      seenGalleryUrls.add(key);
      return true;
    });

    return {
      settings: settingsRows[0],
      services: serviceRows,
      packages: packageRows,
      gallery: uniqueGalleryRows,
      shortVideos: shortVideoRows,
      feedbacks: feedbackRows,
    };
  } catch (error) {
    console.error('Database query failed in getPublicStudioData:', error);
    throw new Error('Unable to load studio data right now.', { cause: error });
  }
}

export interface CreateBookingInput {
  customerName: string;
  mobileNumber: string;
  serviceType: string;
  eventDate: string;
  eventLocation: string;
  message: string;
}

export async function createPublicBooking(input: CreateBookingInput) {
  try {
    const inserted = await db
      .insert(bookings)
      .values({
        customerName: input.customerName,
        mobileNumber: input.mobileNumber,
        serviceType: input.serviceType,
        eventDate: input.eventDate,
        eventLocation: input.eventLocation,
        message: input.message,
        status: 'pending',
      })
      .returning({
        id: bookings.id,
        status: bookings.status,
        createdAt: bookings.createdAt,
      });

    return inserted[0];
  } catch (error) {
    console.error('Database insert failed in createPublicBooking:', error);
    throw new Error('Unable to save booking request right now.', {
      cause: error,
    });
  }
}

export async function getAdminOverview() {
  try {
    await ensureDefaultStudioData();
    const [
      settingsRows,
      serviceRows,
      packageRows,
      galleryRows,
      shortVideoRows,
      bookingRows,
      feedbackRows,
    ] = await Promise.all([
      db.select().from(siteSettings).orderBy(asc(siteSettings.id)).limit(1),
      db
        .select()
        .from(services)
        .orderBy(asc(services.sortOrder), asc(services.id)),
      db
        .select()
        .from(packages)
        .orderBy(asc(packages.sortOrder), asc(packages.id)),
      db.select().from(galleryItems).orderBy(desc(galleryItems.id)),
      db.select().from(shortVideos).orderBy(desc(shortVideos.id)),
      db.select().from(bookings).orderBy(desc(bookings.createdAt)),
      db
        .select()
        .from(feedbacks)
        .orderBy(desc(feedbacks.createdAt), desc(feedbacks.id)),
    ]);

    return {
      settings: settingsRows[0],
      services: serviceRows,
      packages: packageRows,
      gallery: galleryRows,
      shortVideos: shortVideoRows,
      bookings: bookingRows,
      feedbacks: feedbackRows,
    };
  } catch (error) {
    console.error('Database query failed in getAdminOverview:', error);
    throw new Error('Unable to load admin records.', { cause: error });
  }
}

export async function updateBookingStatusById(id: number, status: string) {
  try {
    const updated = await db
      .update(bookings)
      .set({ status })
      .where(eq(bookings.id, id))
      .returning();
    return updated[0] ?? null;
  } catch (error) {
    console.error('Database update failed in updateBookingStatusById:', error);
    throw new Error('Unable to update booking status.', { cause: error });
  }
}

export async function deleteBookingById(id: number) {
  try {
    const deleted = await db
      .delete(bookings)
      .where(eq(bookings.id, id))
      .returning({ id: bookings.id });
    return deleted[0] ?? null;
  } catch (error) {
    console.error('Database delete failed in deleteBookingById:', error);
    throw new Error('Unable to delete booking.', { cause: error });
  }
}

export async function updateSiteSettingsRecord(
  id: number,
  data: {
    businessName: string;
    locationEn: string;
    locationHi: string;
    whatsapp1: string;
    whatsapp2: string;
    heroTaglineEn: string;
    heroTaglineHi: string;
    heroSubtitleEn: string;
    heroSubtitleHi: string;
    aboutStoryEn: string;
    aboutStoryHi: string;
  }
) {
  try {
    const updated = await db
      .update(siteSettings)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(siteSettings.id, id))
      .returning();
    return updated[0] ?? null;
  } catch (error) {
    console.error('Database update failed in updateSiteSettingsRecord:', error);
    throw new Error('Unable to update studio settings.', { cause: error });
  }
}

export async function createServiceRecord(data: {
  slug: string;
  titleEn: string;
  titleHi: string;
  summaryEn: string;
  summaryHi: string;
  descriptionEn: string;
  descriptionHi: string;
  highlightsEn: string;
  highlightsHi: string;
  imageUrl: string;
  sortOrder: number;
  isActive: boolean;
}) {
  try {
    const inserted = await db.insert(services).values(data).returning();
    return inserted[0];
  } catch (error) {
    console.error('Database insert failed in createServiceRecord:', error);
    throw new Error('Unable to create service.', { cause: error });
  }
}

export async function updateServiceRecord(
  id: number,
  data: Partial<{
    titleEn: string;
    titleHi: string;
    summaryEn: string;
    summaryHi: string;
    descriptionEn: string;
    descriptionHi: string;
    highlightsEn: string;
    highlightsHi: string;
    imageUrl: string;
    sortOrder: number;
    isActive: boolean;
  }>
) {
  try {
    const updated = await db
      .update(services)
      .set(data)
      .where(eq(services.id, id))
      .returning();
    return updated[0] ?? null;
  } catch (error) {
    console.error('Database update failed in updateServiceRecord:', error);
    throw new Error('Unable to update service.', { cause: error });
  }
}

export async function deleteServiceRecord(id: number) {
  try {
    const deleted = await db
      .delete(services)
      .where(eq(services.id, id))
      .returning({ id: services.id });
    return deleted[0] ?? null;
  } catch (error) {
    console.error('Database delete failed in deleteServiceRecord:', error);
    throw new Error('Unable to delete service.', { cause: error });
  }
}

export async function createPackageRecord(data: {
  category: string;
  nameEn: string;
  nameHi: string;
  priceLabelEn: string;
  priceLabelHi: string;
  featuresEn: string;
  featuresHi: string;
  isFeatured: boolean;
  sortOrder: number;
}) {
  try {
    const inserted = await db.insert(packages).values(data).returning();
    return inserted[0];
  } catch (error) {
    console.error('Database insert failed in createPackageRecord:', error);
    throw new Error('Unable to create package.', { cause: error });
  }
}

export async function updatePackageRecord(
  id: number,
  data: Partial<{
    category: string;
    nameEn: string;
    nameHi: string;
    priceLabelEn: string;
    priceLabelHi: string;
    featuresEn: string;
    featuresHi: string;
    isFeatured: boolean;
    sortOrder: number;
  }>
) {
  try {
    const updated = await db
      .update(packages)
      .set(data)
      .where(eq(packages.id, id))
      .returning();
    return updated[0] ?? null;
  } catch (error) {
    console.error('Database update failed in updatePackageRecord:', error);
    throw new Error('Unable to update package.', { cause: error });
  }
}

export async function deletePackageRecord(id: number) {
  try {
    const deleted = await db
      .delete(packages)
      .where(eq(packages.id, id))
      .returning({ id: packages.id });
    return deleted[0] ?? null;
  } catch (error) {
    console.error('Database delete failed in deletePackageRecord:', error);
    throw new Error('Unable to delete package.', { cause: error });
  }
}

export async function createGalleryRecord(data: {
  titleEn: string;
  titleHi: string;
  category: string;
  locationLabelEn: string;
  locationLabelHi: string;
  imageUrl: string;
  cameraMeta: string;
  folder?: string;
  featuredOnHome: boolean;
}) {
  try {
    const inserted = await db.insert(galleryItems).values(data).returning();
    return inserted[0];
  } catch (error) {
    console.error('Database insert failed in createGalleryRecord:', error);
    throw new Error('Unable to add gallery photo.', { cause: error });
  }
}

export async function updateGalleryRecord(
  id: number,
  data: Partial<{
    titleEn: string;
    titleHi: string;
    category: string;
    locationLabelEn: string;
    locationLabelHi: string;
    imageUrl: string;
    cameraMeta: string;
    folder: string;
    featuredOnHome: boolean;
  }>
) {
  try {
    const updated = await db
      .update(galleryItems)
      .set(data)
      .where(eq(galleryItems.id, id))
      .returning();
    return updated[0] ?? null;
  } catch (error) {
    console.error('Database update failed in updateGalleryRecord:', error);
    throw new Error('Unable to update gallery photo.', { cause: error });
  }
}

export async function deleteGalleryRecord(id: number) {
  try {
    const deleted = await db
      .delete(galleryItems)
      .where(eq(galleryItems.id, id))
      .returning({ id: galleryItems.id });
    return deleted[0] ?? null;
  } catch (error) {
    console.error('Database delete failed in deleteGalleryRecord:', error);
    throw new Error('Unable to delete gallery photo.', { cause: error });
  }
}

export async function createShortVideoRecord(data: {
  titleEn: string;
  titleHi: string;
  category: string;
  videoUrl: string;
  thumbnailUrl: string;
  durationLabel: string;
  featuredOnHome: boolean;
}) {
  try {
    const inserted = await db.insert(shortVideos).values(data).returning();
    return inserted[0];
  } catch (error) {
    console.error('Database insert failed in createShortVideoRecord:', error);
    throw new Error('Unable to add short video.', { cause: error });
  }
}

export async function updateShortVideoRecord(
  id: number,
  data: Partial<{
    titleEn: string;
    titleHi: string;
    category: string;
    videoUrl: string;
    thumbnailUrl: string;
    durationLabel: string;
    featuredOnHome: boolean;
  }>
) {
  try {
    const updated = await db
      .update(shortVideos)
      .set(data)
      .where(eq(shortVideos.id, id))
      .returning();
    return updated[0] ?? null;
  } catch (error) {
    console.error('Database update failed in updateShortVideoRecord:', error);
    throw new Error('Unable to update short video.', { cause: error });
  }
}

export async function deleteShortVideoRecord(id: number) {
  try {
    const deleted = await db
      .delete(shortVideos)
      .where(eq(shortVideos.id, id))
      .returning({ id: shortVideos.id });
    return deleted[0] ?? null;
  } catch (error) {
    console.error('Database delete failed in deleteShortVideoRecord:', error);
    throw new Error('Unable to delete short video.', { cause: error });
  }
}

export interface CreateFeedbackInput {
  customerName: string;
  serviceType: string;
  rating: number;
  message: string;
}

export async function createPublicFeedback(input: CreateFeedbackInput) {
  try {
    const inserted = await db
      .insert(feedbacks)
      .values({
        customerName: input.customerName,
        serviceType: input.serviceType,
        rating: input.rating,
        message: input.message,
      })
      .returning({
        id: feedbacks.id,
        customerName: feedbacks.customerName,
        serviceType: feedbacks.serviceType,
        rating: feedbacks.rating,
        message: feedbacks.message,
        createdAt: feedbacks.createdAt,
      });

    return inserted[0];
  } catch (error) {
    console.error('Database insert failed in createPublicFeedback:', error);
    throw new Error('Unable to save feedback right now.', { cause: error });
  }
}

export async function deleteFeedbackById(id: number) {
  try {
    const deleted = await db
      .delete(feedbacks)
      .where(eq(feedbacks.id, id))
      .returning({ id: feedbacks.id });
    return deleted[0] ?? null;
  } catch (error) {
    console.error('Database delete failed in deleteFeedbackById:', error);
    throw new Error('Unable to delete feedback.', { cause: error });
  }
}
