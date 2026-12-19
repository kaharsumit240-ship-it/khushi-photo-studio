import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  AlertTriangle,
  LogOut,
  Plus,
  RefreshCw,
  ShieldAlert,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import { auth, googleAuthProvider } from '../lib/firebase';
import { buildWhatsAppHref, UI_COPY } from '../i18n/translations';
import type {
  BookingRecord,
  FeedbackItem,
  GalleryItem,
  Language,
  PackageItem,
  ServiceItem,
  SiteSettings,
} from '../types/studio';
import { ResilientImage } from '../components/ResilientImage';

interface AdminDashboardPageProps {
  lang: Language;
  onDataUpdated: () => Promise<void>;
}

type AdminTab =
  | 'bookings'
  | 'feedback'
  | 'gallery'
  | 'services'
  | 'packages'
  | 'content';
type AdminAccessState = 'idle' | 'checking' | 'authorized' | 'denied' | 'error';

class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

const PRESET_STUDIO_IMAGES = [
  {
    label: 'Royal Wedding Portrait',
    url: '/assets/aistudio/Elegant_Indian_Wedding_Portrait_3274b358.png',
  },
  {
    label: 'Wedding Celebration Portrait',
    url: '/assets/aistudio/Romantic_Indian_Wedding_Embrace_d130eb90.png',
  },
  {
    label: 'Better Together Wedding Embrace',
    url: '/assets/aistudio/Better_Together__Indian_Wedding_Embrace_1d714713.png',
  },
  {
    label: 'Radiant Bridal Portrait',
    url: '/assets/aistudio/Radiant_Teal_Bridal_Portrait_1fb55118.png',
  },
  {
    label: 'Lehenga Bridal Portrait',
    url: '/assets/aistudio/Turquoise_Lehenga_Wedding_Portrait_1fa1195f.png',
  },
  {
    label: 'Red & Gold Bridal Portrait',
    url: '/assets/aistudio/Glamorous_Red_and_Gold_Bridal_Portrait_8472d2e7.png',
  },
  {
    label: 'Festive Turquoise & Pink Portrait',
    url: '/assets/aistudio/saloni__1aa1faf5.jpeg',
  },
  {
    label: 'Pre-Wedding Ghat Sunset',
    url: '/src/assets/images/service_prewedding_golden_1796815355671.jpg',
  },
  {
    label: 'Birthday Celebration',
    url: '/src/assets/images/service_birthday_celebration_1796815355564.jpg',
  },
  {
    label: 'Sangeet Stage Event',
    url: '/src/assets/images/service_event_stage_1796815356024.jpg',
  },
  {
    label: 'Gangaur Festival Procession',
    url: '/assets/aistudio/Vibrant_Gangaur_Festival_Procession_in_Rajasthan_d88a1c14.png',
  },
  {
    label: 'Dandiya Cultural Festival',
    url: '/assets/aistudio/Vibrant_Dandiya_Cultural_Festival_bdc94a3e.png',
  },
  {
    label: 'Album Designing Showcase',
    url: '/src/assets/images/service_album_designing_1797693175180.jpg',
  },
  {
    label: 'Royal Wedding Album Spread',
    url: '/assets/aistudio/Elegant_Indian_Wedding_Album_Memories_627825dd.png',
  },
  {
    label: 'Video Mixing Studio',
    url: '/src/assets/images/service_video_mixing_1797693174937.jpg',
  },
  {
    label: 'Studio Portrait',
    url: '/assets/aistudio/bhai_2_3e9cf970.jpeg',
  },
  {
    label: 'Studio Pro Camera',
    url: '/src/assets/images/studio_camera_showcase_1796908536453.jpg',
  },
];

export function AdminDashboardPage({
  lang,
  onDataUpdated,
}: AdminDashboardPageProps) {
  const copy = UI_COPY[lang].admin;

  const [fbUser, setFbUser] = useState<User | null>(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [accessState, setAccessState] = useState<AdminAccessState>('idle');
  const [activeTab, setActiveTab] = useState<AdminTab>('bookings');
  const [statusNotice, setStatusNotice] = useState('');
  const [errorNotice, setErrorNotice] = useState('');

  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [feedbacks, setFeedbacks] = useState<FeedbackItem[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [packages, setPackages] = useState<PackageItem[]>([]);
  const [settingsForm, setSettingsForm] = useState<SiteSettings | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);

  // New Gallery form state
  const [newPhoto, setNewPhoto] = useState({
    titleEn: '',
    titleHi: '',
    category: 'wedding',
    locationLabelEn: 'Harda, Madhya Pradesh',
    locationLabelHi: 'हरदा, मध्य प्रदेश',
    imageUrl: '',
    cameraMeta: '85mm f/1.4 · Editorial',
    featuredOnHome: true,
  });

  // New Package form state
  const [newPackage, setNewPackage] = useState({
    category: 'wedding',
    nameEn: '',
    nameHi: '',
    priceLabelEn: 'Custom Quote · Harda, MP',
    priceLabelHi: 'संपर्क पर मूल्य · हरदा',
    featuresTextEn: '',
    featuresTextHi: '',
    isFeatured: false,
  });

  const clearAdminData = useCallback(() => {
    setBookings([]);
    setFeedbacks([]);
    setGallery([]);
    setServices([]);
    setPackages([]);
    setSettingsForm(null);
  }, []);

  const adminFetch = useCallback(
    async (url: string, options: RequestInit = {}) => {
      if (!fbUser) throw new ApiError(401, 'Not signed in');

      const execute = async (forceRefresh: boolean) => {
        const token = await fbUser.getIdToken(forceRefresh);
        const res = await fetch(url, {
          ...options,
          headers: {
            'Content-Type': 'application/json',
            ...(options.headers || {}),
            Authorization: `Bearer ${token}`,
          },
        });
        let json: Record<string, unknown> = {};
        try {
          json = (await res.json()) as Record<string, unknown>;
        } catch {
          json = {};
        }
        return { res, json };
      };

      let { res, json } = await execute(false);
      if (res.status === 401) {
        ({ res, json } = await execute(true));
      }

      if (!res.ok) {
        const message =
          typeof json.error === 'string' && json.error.trim()
            ? json.error
            : `Request failed (${res.status})`;
        throw new ApiError(res.status, message);
      }

      return json;
    },
    [fbUser]
  );

  const loadOverview = useCallback(
    async (markChecking = false) => {
      if (!fbUser) return;
      if (markChecking) {
        setAccessState('checking');
      }
      setErrorNotice('');
      try {
        const me = await adminFetch('/api/auth/me');
        if (me.role !== 'admin' || me.isAdmin !== true) {
          clearAdminData();
          setAccessState('denied');
          return;
        }
        const data = await adminFetch('/api/admin/overview');
        setBookings((data.bookings as BookingRecord[]) || []);
        setFeedbacks((data.feedbacks as FeedbackItem[]) || []);
        setGallery((data.gallery as GalleryItem[]) || []);
        setServices((data.services as ServiceItem[]) || []);
        setPackages((data.packages as PackageItem[]) || []);
        setSettingsForm((data.settings as SiteSettings) || null);
        setAccessState('authorized');
      } catch (err: unknown) {
        if (err instanceof ApiError && err.status === 403) {
          clearAdminData();
          setAccessState('denied');
          return;
        }
        const message =
          err instanceof Error ? err.message : 'Failed to verify admin session';
        setErrorNotice(message);
        setAccessState((prev) => (prev === 'authorized' ? 'authorized' : 'error'));
      }
    },
    [fbUser, adminFetch, clearAdminData]
  );

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setFbUser(user);
      setAuthChecking(false);
      if (!user) {
        clearAdminData();
        setAccessState('idle');
      } else {
        setAccessState('checking');
      }
    });
    return () => unsub();
  }, [clearAdminData]);

  useEffect(() => {
    if (fbUser) {
      void loadOverview(true);
    }
  }, [fbUser, loadOverview]);

  const handleSignIn = async () => {
    setErrorNotice('');
    try {
      await signInWithPopup(auth, googleAuthProvider);
    } catch (err: unknown) {
      setErrorNotice(
        err instanceof Error ? err.message : 'Google Sign-In failed'
      );
    }
  };

  const handleSignOut = async () => {
    setErrorNotice('');
    setStatusNotice('');
    clearAdminData();
    setAccessState('idle');
    await signOut(auth);
  };

  const handleSwitchAccount = async () => {
    setErrorNotice('');
    setStatusNotice('');
    clearAdminData();
    setAccessState('idle');
    try {
      await signOut(auth);
      await signInWithPopup(auth, googleAuthProvider);
    } catch (err: unknown) {
      setErrorNotice(
        err instanceof Error ? err.message : 'Google Sign-In failed'
      );
    }
  };

  const notifySaved = (msg: string) => {
    setStatusNotice(msg);
    setTimeout(() => setStatusNotice(''), 3500);
  };

  const handleBookingStatus = async (id: number, status: string) => {
    try {
      await adminFetch(`/api/admin/bookings/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      await loadOverview();
      notifySaved('Booking status updated.');
    } catch (err: unknown) {
      setErrorNotice(err instanceof Error ? err.message : 'Update failed');
    }
  };

  const handleDeleteBooking = async (id: number) => {
    try {
      await adminFetch(`/api/admin/bookings/${id}`, { method: 'DELETE' });
      await loadOverview();
      notifySaved('Booking deleted.');
    } catch (err: unknown) {
      setErrorNotice(err instanceof Error ? err.message : 'Delete failed');
    }
  };

  const handleDeleteFeedback = async (id: number) => {
    try {
      await adminFetch(`/api/admin/feedback/${id}`, { method: 'DELETE' });
      await loadOverview();
      await onDataUpdated();
      notifySaved('Feedback removed.');
    } catch (err: unknown) {
      setErrorNotice(err instanceof Error ? err.message : 'Delete failed');
    }
  };

  const handleAddPhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminFetch('/api/admin/gallery', {
        method: 'POST',
        body: JSON.stringify(newPhoto),
      });
      setNewPhoto((p) => ({ ...p, titleEn: '', titleHi: '', imageUrl: '' }));
      await loadOverview();
      await onDataUpdated();
      notifySaved('Gallery photo added.');
    } catch (err: unknown) {
      setErrorNotice(err instanceof Error ? err.message : 'Add photo failed');
    }
  };

  const handleUploadImageFile = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setErrorNotice('Please select an image smaller than 5 MB.');
      return;
    }
    setUploadingImage(true);
    setErrorNotice('');
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Failed to read image file'));
        reader.readAsDataURL(file);
      });
      const res = await adminFetch('/api/admin/upload-image', {
        method: 'POST',
        body: JSON.stringify({ dataUrl }),
      });
      if (typeof res.url === 'string' && res.url) {
        setNewPhoto((p) => ({ ...p, imageUrl: res.url as string }));
        notifySaved('Photo uploaded! Fill titles and click Add Photo.');
      }
    } catch (err: unknown) {
      setErrorNotice(err instanceof Error ? err.message : 'Image upload failed');
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  const handleDeletePhoto = async (id: number) => {
    try {
      await adminFetch(`/api/admin/gallery/${id}`, { method: 'DELETE' });
      await loadOverview();
      await onDataUpdated();
      notifySaved('Gallery photo removed.');
    } catch (err: unknown) {
      setErrorNotice(err instanceof Error ? err.message : 'Delete failed');
    }
  };

  const handleSaveService = async (service: ServiceItem) => {
    try {
      await adminFetch(`/api/admin/services/${service.id}`, {
        method: 'PUT',
        body: JSON.stringify(service),
      });
      await loadOverview();
      await onDataUpdated();
      notifySaved('Service updated.');
    } catch (err: unknown) {
      setErrorNotice(err instanceof Error ? err.message : 'Save failed');
    }
  };

  const handleSavePackage = async (pkg: PackageItem) => {
    try {
      await adminFetch(`/api/admin/packages/${pkg.id}`, {
        method: 'PUT',
        body: JSON.stringify(pkg),
      });
      await loadOverview();
      await onDataUpdated();
      notifySaved('Package updated.');
    } catch (err: unknown) {
      setErrorNotice(err instanceof Error ? err.message : 'Save failed');
    }
  };

  const handleAddPackage = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const featuresEn = JSON.stringify(
        newPackage.featuresTextEn
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean)
      );
      const featuresHi = JSON.stringify(
        newPackage.featuresTextHi
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean)
      );
      await adminFetch('/api/admin/packages', {
        method: 'POST',
        body: JSON.stringify({
          category: newPackage.category,
          nameEn: newPackage.nameEn,
          nameHi: newPackage.nameHi,
          priceLabelEn: newPackage.priceLabelEn,
          priceLabelHi: newPackage.priceLabelHi,
          featuresEn,
          featuresHi,
          isFeatured: newPackage.isFeatured,
          sortOrder: packages.length + 1,
        }),
      });
      setNewPackage({
        category: 'wedding',
        nameEn: '',
        nameHi: '',
        priceLabelEn: 'Custom Quote · Harda, MP',
        priceLabelHi: 'संपर्क पर मूल्य · हरदा',
        featuresTextEn: '',
        featuresTextHi: '',
        isFeatured: false,
      });
      await loadOverview();
      await onDataUpdated();
      notifySaved('Package added.');
    } catch (err: unknown) {
      setErrorNotice(err instanceof Error ? err.message : 'Add failed');
    }
  };

  const handleDeletePackage = async (id: number) => {
    try {
      await adminFetch(`/api/admin/packages/${id}`, { method: 'DELETE' });
      await loadOverview();
      await onDataUpdated();
      notifySaved('Package deleted.');
    } catch (err: unknown) {
      setErrorNotice(err instanceof Error ? err.message : 'Delete failed');
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settingsForm) return;
    try {
      await adminFetch('/api/admin/settings', {
        method: 'PUT',
        body: JSON.stringify(settingsForm),
      });
      await loadOverview();
      await onDataUpdated();
      notifySaved('Website content saved.');
    } catch (err: unknown) {
      setErrorNotice(err instanceof Error ? err.message : 'Save failed');
    }
  };

  if (authChecking || (fbUser && accessState === 'checking')) {
    return (
      <div className="mx-auto max-w-[1100px] px-5 py-20 text-center text-sm text-[#9C9688]">
        {fbUser ? copy.verifyingAccess : 'Loading...'}
      </div>
    );
  }

  if (!fbUser) {
    return (
      <div className="mx-auto max-w-[540px] px-5 py-20">
        <div className="rounded-2xl border border-white/10 bg-[#101014] p-8 text-center">
          <h1 className="font-display text-3xl font-semibold text-[#F5F2EB]">
            {copy.signInHeading}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#A39D90]">
            {copy.signInDesc}
          </p>
          {errorNotice && (
            <p className="mt-4 rounded border border-red-400/30 bg-red-950/40 p-3 text-xs text-red-200">
              {errorNotice}
            </p>
          )}
          <button
            type="button"
            onClick={handleSignIn}
            className="mt-6 w-full rounded-md bg-[#D4AF37] px-6 py-3 text-sm font-semibold text-[#070709] transition-colors hover:bg-[#E5C158]"
          >
            {copy.signInBtn}
          </button>
        </div>
      </div>
    );
  }

  if (accessState === 'error') {
    return (
      <div className="mx-auto max-w-[580px] px-5 py-20">
        <div className="rounded-2xl border border-amber-400/30 bg-[#14120E] p-8 text-center">
          <AlertTriangle
            className="mx-auto h-8 w-8 text-amber-300"
            aria-hidden="true"
          />
          <h1 className="font-display mt-4 text-3xl font-semibold text-[#F5F2EB]">
            {copy.verifyErrorTitle}
          </h1>
          <p className="mt-3 text-sm text-[#C7C0B3]">
            {errorNotice || copy.verifyErrorDesc}
          </p>
          <p className="font-mono-tabular mt-3 text-xs text-[#9C9688]">
            {copy.signedInAs}: {fbUser.email}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => void loadOverview(true)}
              className="inline-flex items-center gap-2 rounded-md bg-[#D4AF37] px-5 py-2.5 text-xs font-semibold text-[#070709] hover:bg-[#E5C158]"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>{copy.retryBtn}</span>
            </button>
            <button
              type="button"
              onClick={handleSwitchAccount}
              className="inline-flex items-center gap-2 rounded-md border border-white/20 px-5 py-2.5 text-xs font-medium text-[#F5F2EB] hover:border-[#D4AF37]"
            >
              <span>{copy.switchAccountBtn}</span>
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-2 rounded-md border border-white/20 px-5 py-2.5 text-xs font-medium text-[#F5F2EB] hover:border-[#D4AF37]"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>{copy.signOutBtn}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (accessState !== 'authorized') {
    return (
      <div className="mx-auto max-w-[580px] px-5 py-20">
        <div className="rounded-2xl border border-red-400/30 bg-[#140E0F] p-8 text-center">
          <ShieldAlert
            className="mx-auto h-8 w-8 text-red-300"
            aria-hidden="true"
          />
          <h1 className="font-display mt-4 text-3xl font-semibold text-[#F5F2EB]">
            {copy.accessDeniedTitle}
          </h1>
          <p className="mt-3 text-sm text-[#C7C0B3]">{copy.accessDeniedDesc}</p>
          <p className="font-mono-tabular mt-3 text-xs text-[#9C9688]">
            {copy.signedInAs}: {fbUser.email}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleSwitchAccount}
              className="inline-flex items-center gap-2 rounded-md bg-[#D4AF37] px-5 py-2.5 text-xs font-semibold text-[#070709] hover:bg-[#E5C158]"
            >
              <span>{copy.switchAccountBtn}</span>
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-2 rounded-md border border-white/20 px-5 py-2.5 text-xs font-medium text-[#F5F2EB] hover:border-[#D4AF37]"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>{copy.signOutBtn}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1280px] space-y-8 px-5 py-10 sm:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#F5F2EB] sm:text-4xl">
            {copy.title}
          </h1>
          <p className="mt-1 text-sm text-[#A39D90]">{copy.subtitle}</p>
        </div>

        <div className="flex items-center gap-3">
          <span className="font-mono-tabular text-xs text-[#9C9688]">
            {fbUser.email}
          </span>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-1.5 rounded-md border border-white/15 px-3.5 py-2 text-xs font-medium text-[#F5F2EB] hover:border-[#D4AF37]"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{copy.signOutBtn}</span>
          </button>
        </div>
      </div>

      {statusNotice && (
        <div className="rounded-lg border border-[#D4AF37]/50 bg-[#17140B] px-4 py-3 text-xs font-medium text-[#E5C158]">
          {statusNotice}
        </div>
      )}
      {errorNotice && (
        <div className="rounded-lg border border-red-400/40 bg-red-950/40 px-4 py-3 text-xs text-red-200">
          {errorNotice}
        </div>
      )}

      {/* Admin Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-white/10 pb-4">
        {(
          [
            ['bookings', copy.tabs.bookings],
            ['feedback', copy.tabs.feedback],
            ['gallery', copy.tabs.gallery],
            ['services', copy.tabs.services],
            ['packages', copy.tabs.packages],
            ['content', copy.tabs.content],
          ] as [AdminTab, string][]
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setActiveTab(key)}
            className={`whitespace-nowrap rounded-md px-4 py-2 text-xs font-semibold transition-colors ${
              activeTab === key
                ? 'bg-[#D4AF37] text-[#070709]'
                : 'border border-white/15 bg-[#101014] text-[#C7C0B3] hover:border-[#D4AF37]/50'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Tab 1: Bookings */}
      {activeTab === 'bookings' && (
        <div className="space-y-4">
          {bookings.length === 0 ? (
            <div className="rounded-xl border border-white/10 bg-[#101014] p-10 text-center text-sm text-[#9C9688]">
              No customer bookings received yet.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#101014]">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-white/10 bg-[#0B0B0F] text-xs text-[#9C9688]">
                  <tr>
                    <th className="px-4 py-3">Ref</th>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">Service</th>
                    <th className="px-4 py-3">Event Date</th>
                    <th className="px-4 py-3">Location</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {bookings.map((b) => (
                    <tr key={b.id} className="align-top">
                      <td className="font-mono-tabular px-4 py-3 text-xs text-[#D4AF37]">
                        #KPS-{b.id}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-[#F5F2EB]">
                          {b.customerName}
                        </p>
                        <p className="font-mono-tabular text-xs text-[#9C9688]">
                          {b.mobileNumber}
                        </p>
                        {b.message && (
                          <p className="mt-1 max-w-xs text-xs text-[#B7B0A4]">
                            {b.message}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs text-[#E3DED3]">
                        {b.serviceType}
                      </td>
                      <td className="font-mono-tabular px-4 py-3 text-xs text-[#E3DED3]">
                        {b.eventDate}
                      </td>
                      <td className="px-4 py-3 text-xs text-[#C7C0B3]">
                        {b.eventLocation}
                      </td>
                      <td className="px-4 py-3">
                        <select
                          aria-label={`Status for booking ${b.id}`}
                          value={b.status}
                          onChange={(e) =>
                            handleBookingStatus(b.id, e.target.value)
                          }
                          className="rounded border border-white/15 bg-[#070709] px-2.5 py-1.5 text-xs text-[#F5F2EB]"
                        >
                          <option value="pending">Pending</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="completed">Completed</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <a
                            href={buildWhatsAppHref(
                              b.mobileNumber,
                              `Hello ${b.customerName}, regarding your KHUSHI PHOTO STUDIO (Harda) inquiry #KPS-${b.id} for ${b.serviceType} on ${b.eventDate}.`
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded border border-[#D4AF37]/40 px-2.5 py-1 text-xs text-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#070709]"
                          >
                            WhatsApp
                          </a>
                          <button
                            type="button"
                            onClick={() => handleDeleteBooking(b.id)}
                            aria-label="Delete booking"
                            className="rounded p-1.5 text-[#9C9688] hover:text-red-300"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Tab: Customer Feedback */}
      {activeTab === 'feedback' && (
        <div className="space-y-4">
          {feedbacks.length === 0 ? (
            <div className="rounded-xl border border-white/10 bg-[#101014] p-10 text-center text-sm text-[#9C9688]">
              No customer feedback submitted yet.
            </div>
          ) : (
            <div className="divide-y divide-white/10 rounded-xl border border-white/10 bg-[#101014]">
              {feedbacks.map((fb) => (
                <div
                  key={fb.id}
                  className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-start"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <p className="text-sm font-semibold text-[#F5F2EB]">
                        {fb.customerName}
                      </p>
                      <span className="text-xs text-[#9C9688]">
                        {fb.serviceType}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono-tabular text-xs text-[#E5C158]">
                        <Star
                          className="h-3.5 w-3.5 fill-[#D4AF37] text-[#D4AF37]"
                          aria-hidden="true"
                        />
                        {fb.rating}/5
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-[#D4CEC2]">
                      {fb.message}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteFeedback(fb.id)}
                    aria-label="Delete feedback"
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-red-400/30 px-3 py-1.5 text-xs text-red-200 transition-colors hover:bg-red-950/40"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Delete</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Gallery */}
      {activeTab === 'gallery' && (
        <div className="space-y-8">
          <form
            onSubmit={handleAddPhoto}
            className="grid grid-cols-1 gap-4 rounded-xl border border-white/10 bg-[#101014] p-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            <input
              type="text"
              required
              placeholder="Title (English)"
              value={newPhoto.titleEn}
              onChange={(e) =>
                setNewPhoto({ ...newPhoto, titleEn: e.target.value })
              }
              className="rounded border border-white/15 bg-[#070709] px-3 py-2 text-sm text-[#F5F2EB]"
            />
            <input
              type="text"
              required
              placeholder="Title (Hindi)"
              value={newPhoto.titleHi}
              onChange={(e) =>
                setNewPhoto({ ...newPhoto, titleHi: e.target.value })
              }
              className="rounded border border-white/15 bg-[#070709] px-3 py-2 text-sm text-[#F5F2EB]"
            />
            <select
              value={newPhoto.category}
              onChange={(e) =>
                setNewPhoto({ ...newPhoto, category: e.target.value })
              }
              className="rounded border border-white/15 bg-[#070709] px-3 py-2 text-sm text-[#F5F2EB]"
            >
              <option value="wedding">Wedding</option>
              <option value="pre-wedding">Pre-Wedding</option>
              <option value="birthday">Birthday</option>
              <option value="events">Events</option>
              <option value="album-designing">Album Designing</option>
              <option value="video-mixing">Video Mixing</option>
            </select>

            <div className="flex items-center gap-3 rounded border border-dashed border-[#D4AF37]/45 bg-[#070709] px-3 py-2 sm:col-span-2 lg:col-span-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-[#1A170E] px-3.5 py-1.5 text-xs font-semibold text-[#E5C158] transition-colors hover:bg-[#D4AF37] hover:text-[#070709]">
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {uploadingImage
                    ? 'Uploading Photo...'
                    : 'Upload Photo from Phone / PC'}
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  disabled={uploadingImage}
                  onChange={handleUploadImageFile}
                  className="sr-only"
                />
              </label>
              <span className="text-xs text-[#9C9688]">
                JPG, PNG or WebP (max 5 MB) — or choose a preset / paste URL below
              </span>
            </div>

            <select
              value={newPhoto.imageUrl}
              onChange={(e) =>
                setNewPhoto({ ...newPhoto, imageUrl: e.target.value })
              }
              className="rounded border border-white/15 bg-[#070709] px-3 py-2 text-sm text-[#F5F2EB]"
            >
              <option value="">-- Choose Preset Photo (or Upload Above) --</option>
              {PRESET_STUDIO_IMAGES.map((img) => (
                <option key={img.url} value={img.url}>
                  {img.label}
                </option>
              ))}
            </select>
            <input
              type="text"
              required
              placeholder="Image URL (/assets/uploads/... or https://...)"
              value={newPhoto.imageUrl}
              onChange={(e) =>
                setNewPhoto({ ...newPhoto, imageUrl: e.target.value })
              }
              className="rounded border border-white/15 bg-[#070709] px-3 py-2 text-sm text-[#F5F2EB]"
            />
            <input
              type="text"
              placeholder="Camera / Lens Meta"
              value={newPhoto.cameraMeta}
              onChange={(e) =>
                setNewPhoto({ ...newPhoto, cameraMeta: e.target.value })
              }
              className="rounded border border-white/15 bg-[#070709] px-3 py-2 text-sm text-[#F5F2EB]"
            />
            <div className="sm:col-span-2 lg:col-span-3">
              <button
                type="submit"
                disabled={uploadingImage}
                className="inline-flex items-center gap-2 rounded-md bg-[#D4AF37] px-5 py-2.5 text-xs font-semibold text-[#070709] hover:bg-[#E5C158] disabled:opacity-60"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Add Photo to Gallery</span>
              </button>
            </div>
          </form>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {gallery.map((item) => (
              <div
                key={item.id}
                className="overflow-hidden rounded-xl border border-white/10 bg-[#101014]"
              >
                <div className="aspect-[4/3]">
                  <ResilientImage
                    src={item.imageUrl}
                    alt={item.titleEn}
                    className="h-full w-full object-cover object-top"
                  />
                </div>
                <div className="flex items-center justify-between p-4">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[#F5F2EB]">
                      {item.titleEn}
                    </p>
                    <p className="truncate text-xs text-[#9C9688]">
                      {item.category} · {item.locationLabelEn}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeletePhoto(item.id)}
                    aria-label="Remove photo"
                    className="rounded p-2 text-[#9C9688] hover:text-red-300"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Services */}
      {activeTab === 'services' && (
        <div className="space-y-6">
          {services.map((svc, idx) => (
            <div
              key={svc.id}
              className="space-y-4 rounded-xl border border-white/10 bg-[#101014] p-6"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <input
                  type="text"
                  value={svc.titleEn}
                  onChange={(e) => {
                    const next = [...services];
                    next[idx] = { ...svc, titleEn: e.target.value };
                    setServices(next);
                  }}
                  placeholder="Title (EN)"
                  className="rounded border border-white/15 bg-[#070709] px-3 py-2 text-sm text-[#F5F2EB]"
                />
                <input
                  type="text"
                  value={svc.titleHi}
                  onChange={(e) => {
                    const next = [...services];
                    next[idx] = { ...svc, titleHi: e.target.value };
                    setServices(next);
                  }}
                  placeholder="Title (HI)"
                  className="rounded border border-white/15 bg-[#070709] px-3 py-2 text-sm text-[#F5F2EB]"
                />
                <textarea
                  rows={2}
                  value={svc.summaryEn}
                  onChange={(e) => {
                    const next = [...services];
                    next[idx] = { ...svc, summaryEn: e.target.value };
                    setServices(next);
                  }}
                  placeholder="Summary (EN)"
                  className="rounded border border-white/15 bg-[#070709] px-3 py-2 text-sm text-[#F5F2EB]"
                />
                <textarea
                  rows={2}
                  value={svc.summaryHi}
                  onChange={(e) => {
                    const next = [...services];
                    next[idx] = { ...svc, summaryHi: e.target.value };
                    setServices(next);
                  }}
                  placeholder="Summary (HI)"
                  className="rounded border border-white/15 bg-[#070709] px-3 py-2 text-sm text-[#F5F2EB]"
                />
              </div>
              <button
                type="button"
                onClick={() => handleSaveService(svc)}
                className="rounded-md bg-[#D4AF37] px-5 py-2 text-xs font-semibold text-[#070709] hover:bg-[#E5C158]"
              >
                Save Service
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Tab 4: Packages */}
      {activeTab === 'packages' && (
        <div className="space-y-8">
          <form
            onSubmit={handleAddPackage}
            className="grid grid-cols-1 gap-4 rounded-xl border border-white/10 bg-[#101014] p-6 sm:grid-cols-2"
          >
            <input
              type="text"
              required
              placeholder="Package Name (English)"
              value={newPackage.nameEn}
              onChange={(e) =>
                setNewPackage({ ...newPackage, nameEn: e.target.value })
              }
              className="rounded border border-white/15 bg-[#070709] px-3 py-2 text-sm text-[#F5F2EB]"
            />
            <input
              type="text"
              required
              placeholder="Package Name (Hindi)"
              value={newPackage.nameHi}
              onChange={(e) =>
                setNewPackage({ ...newPackage, nameHi: e.target.value })
              }
              className="rounded border border-white/15 bg-[#070709] px-3 py-2 text-sm text-[#F5F2EB]"
            />
            <input
              type="text"
              required
              placeholder="Price Label (EN)"
              value={newPackage.priceLabelEn}
              onChange={(e) =>
                setNewPackage({ ...newPackage, priceLabelEn: e.target.value })
              }
              className="rounded border border-white/15 bg-[#070709] px-3 py-2 text-sm text-[#F5F2EB]"
            />
            <input
              type="text"
              required
              placeholder="Price Label (HI)"
              value={newPackage.priceLabelHi}
              onChange={(e) =>
                setNewPackage({ ...newPackage, priceLabelHi: e.target.value })
              }
              className="rounded border border-white/15 bg-[#070709] px-3 py-2 text-sm text-[#F5F2EB]"
            />
            <textarea
              rows={3}
              placeholder="Features (EN, one per line)"
              value={newPackage.featuresTextEn}
              onChange={(e) =>
                setNewPackage({ ...newPackage, featuresTextEn: e.target.value })
              }
              className="rounded border border-white/15 bg-[#070709] px-3 py-2 text-sm text-[#F5F2EB]"
            />
            <textarea
              rows={3}
              placeholder="Features (HI, one per line)"
              value={newPackage.featuresTextHi}
              onChange={(e) =>
                setNewPackage({ ...newPackage, featuresTextHi: e.target.value })
              }
              className="rounded border border-white/15 bg-[#070709] px-3 py-2 text-sm text-[#F5F2EB]"
            />
            <div className="flex items-center gap-4 sm:col-span-2">
              <select
                value={newPackage.category}
                onChange={(e) =>
                  setNewPackage({ ...newPackage, category: e.target.value })
                }
                className="rounded border border-white/15 bg-[#070709] px-3 py-2 text-sm text-[#F5F2EB]"
              >
                <option value="wedding">Wedding</option>
                <option value="pre-wedding">Pre-Wedding</option>
                <option value="birthday">Birthday</option>
                <option value="events">Events</option>
                <option value="album-designing">Album Designing</option>
                <option value="video-mixing">Video Mixing</option>
              </select>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-md bg-[#D4AF37] px-5 py-2 text-xs font-semibold text-[#070709] hover:bg-[#E5C158]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Add Package</span>
              </button>
            </div>
          </form>

          <div className="space-y-4">
            {packages.map((pkg, idx) => (
              <div
                key={pkg.id}
                className="grid grid-cols-1 gap-4 rounded-xl border border-white/10 bg-[#101014] p-6 sm:grid-cols-2"
              >
                <input
                  type="text"
                  value={pkg.nameEn}
                  onChange={(e) => {
                    const next = [...packages];
                    next[idx] = { ...pkg, nameEn: e.target.value };
                    setPackages(next);
                  }}
                  className="rounded border border-white/15 bg-[#070709] px-3 py-2 text-sm text-[#F5F2EB]"
                />
                <input
                  type="text"
                  value={pkg.nameHi}
                  onChange={(e) => {
                    const next = [...packages];
                    next[idx] = { ...pkg, nameHi: e.target.value };
                    setPackages(next);
                  }}
                  className="rounded border border-white/15 bg-[#070709] px-3 py-2 text-sm text-[#F5F2EB]"
                />
                <input
                  type="text"
                  value={pkg.priceLabelEn}
                  onChange={(e) => {
                    const next = [...packages];
                    next[idx] = { ...pkg, priceLabelEn: e.target.value };
                    setPackages(next);
                  }}
                  className="rounded border border-white/15 bg-[#070709] px-3 py-2 text-sm text-[#F5F2EB]"
                />
                <input
                  type="text"
                  value={pkg.priceLabelHi}
                  onChange={(e) => {
                    const next = [...packages];
                    next[idx] = { ...pkg, priceLabelHi: e.target.value };
                    setPackages(next);
                  }}
                  className="rounded border border-white/15 bg-[#070709] px-3 py-2 text-sm text-[#F5F2EB]"
                />
                <div className="flex items-center gap-3 sm:col-span-2">
                  <button
                    type="button"
                    onClick={() => handleSavePackage(pkg)}
                    className="rounded-md bg-[#D4AF37] px-5 py-2 text-xs font-semibold text-[#070709] hover:bg-[#E5C158]"
                  >
                    Save Package
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeletePackage(pkg.id)}
                    className="rounded-md border border-red-400/30 px-4 py-2 text-xs text-red-200 hover:bg-red-950/40"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 5: Website Content */}
      {activeTab === 'content' && settingsForm && (
        <form
          onSubmit={handleSaveSettings}
          className="space-y-5 rounded-xl border border-white/10 bg-[#101014] p-6"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs text-[#9C9688]">Business Name</label>
              <input
                type="text"
                required
                value={settingsForm.businessName}
                onChange={(e) =>
                  setSettingsForm({
                    ...settingsForm,
                    businessName: e.target.value,
                  })
                }
                className="mt-1 w-full rounded border border-white/15 bg-[#070709] px-3 py-2 text-sm text-[#F5F2EB]"
              />
            </div>
            <div>
              <label className="text-xs text-[#9C9688]">
                Location (English)
              </label>
              <input
                type="text"
                required
                value={settingsForm.locationEn}
                onChange={(e) =>
                  setSettingsForm({
                    ...settingsForm,
                    locationEn: e.target.value,
                  })
                }
                className="mt-1 w-full rounded border border-white/15 bg-[#070709] px-3 py-2 text-sm text-[#F5F2EB]"
              />
            </div>
            <div>
              <label className="text-xs text-[#9C9688]">Location (Hindi)</label>
              <input
                type="text"
                required
                value={settingsForm.locationHi}
                onChange={(e) =>
                  setSettingsForm({
                    ...settingsForm,
                    locationHi: e.target.value,
                  })
                }
                className="mt-1 w-full rounded border border-white/15 bg-[#070709] px-3 py-2 text-sm text-[#F5F2EB]"
              />
            </div>
            <div>
              <label className="text-xs text-[#9C9688]">
                WhatsApp 1 (Manoj Kahar)
              </label>
              <input
                type="text"
                required
                value={settingsForm.whatsapp1}
                onChange={(e) =>
                  setSettingsForm({
                    ...settingsForm,
                    whatsapp1: e.target.value,
                  })
                }
                className="font-mono-tabular mt-1 w-full rounded border border-white/15 bg-[#070709] px-3 py-2 text-sm text-[#F5F2EB]"
              />
            </div>
            <div>
              <label className="text-xs text-[#9C9688]">
                WhatsApp 2 (Sumit Kahar)
              </label>
              <input
                type="text"
                required
                value={settingsForm.whatsapp2}
                onChange={(e) =>
                  setSettingsForm({
                    ...settingsForm,
                    whatsapp2: e.target.value,
                  })
                }
                className="font-mono-tabular mt-1 w-full rounded border border-white/15 bg-[#070709] px-3 py-2 text-sm text-[#F5F2EB]"
              />
            </div>
            <div>
              <label className="text-xs text-[#9C9688]">
                Hero Tagline (English)
              </label>
              <input
                type="text"
                required
                value={settingsForm.heroTaglineEn}
                onChange={(e) =>
                  setSettingsForm({
                    ...settingsForm,
                    heroTaglineEn: e.target.value,
                  })
                }
                className="mt-1 w-full rounded border border-white/15 bg-[#070709] px-3 py-2 text-sm text-[#F5F2EB]"
              />
            </div>
            <div>
              <label className="text-xs text-[#9C9688]">
                Hero Tagline (Hindi)
              </label>
              <input
                type="text"
                required
                value={settingsForm.heroTaglineHi}
                onChange={(e) =>
                  setSettingsForm({
                    ...settingsForm,
                    heroTaglineHi: e.target.value,
                  })
                }
                className="mt-1 w-full rounded border border-white/15 bg-[#070709] px-3 py-2 text-sm text-[#F5F2EB]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs text-[#9C9688]">
                Hero Subtitle (English)
              </label>
              <textarea
                rows={3}
                value={settingsForm.heroSubtitleEn}
                onChange={(e) =>
                  setSettingsForm({
                    ...settingsForm,
                    heroSubtitleEn: e.target.value,
                  })
                }
                className="mt-1 w-full rounded border border-white/15 bg-[#070709] px-3 py-2 text-sm text-[#F5F2EB]"
              />
            </div>
            <div>
              <label className="text-xs text-[#9C9688]">
                Hero Subtitle (Hindi)
              </label>
              <textarea
                rows={3}
                value={settingsForm.heroSubtitleHi}
                onChange={(e) =>
                  setSettingsForm({
                    ...settingsForm,
                    heroSubtitleHi: e.target.value,
                  })
                }
                className="mt-1 w-full rounded border border-white/15 bg-[#070709] px-3 py-2 text-sm text-[#F5F2EB]"
              />
            </div>
            <div>
              <label className="text-xs text-[#9C9688]">
                About Story (English)
              </label>
              <textarea
                rows={4}
                value={settingsForm.aboutStoryEn}
                onChange={(e) =>
                  setSettingsForm({
                    ...settingsForm,
                    aboutStoryEn: e.target.value,
                  })
                }
                className="mt-1 w-full rounded border border-white/15 bg-[#070709] px-3 py-2 text-sm text-[#F5F2EB]"
              />
            </div>
            <div>
              <label className="text-xs text-[#9C9688]">
                About Story (Hindi)
              </label>
              <textarea
                rows={4}
                value={settingsForm.aboutStoryHi}
                onChange={(e) =>
                  setSettingsForm({
                    ...settingsForm,
                    aboutStoryHi: e.target.value,
                  })
                }
                className="mt-1 w-full rounded border border-white/15 bg-[#070709] px-3 py-2 text-sm text-[#F5F2EB]"
              />
            </div>
          </div>

          <button
            type="submit"
            className="rounded-md bg-[#D4AF37] px-6 py-2.5 text-xs font-semibold text-[#070709] hover:bg-[#E5C158]"
          >
            Save Website Content
          </button>
        </form>
      )}
    </div>
  );
}
