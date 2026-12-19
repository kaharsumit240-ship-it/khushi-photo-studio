export type Language = 'en' | 'hi';

export type PageRoute =
  | 'home'
  | 'about'
  | 'services'
  | 'wedding'
  | 'pre-wedding'
  | 'birthday'
  | 'events'
  | 'album-designing'
  | 'video-mixing'
  | 'gallery'
  | 'packages'
  | 'booking'
  | 'contact'
  | 'admin';

export interface SiteSettings {
  id: number;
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

export interface ServiceItem {
  id: number;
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
}

export interface PackageItem {
  id: number;
  category: string;
  nameEn: string;
  nameHi: string;
  priceLabelEn: string;
  priceLabelHi: string;
  featuresEn: string;
  featuresHi: string;
  isFeatured: boolean;
  sortOrder: number;
}

export interface GalleryItem {
  id: number;
  titleEn: string;
  titleHi: string;
  category: string;
  locationLabelEn: string;
  locationLabelHi: string;
  imageUrl: string;
  cameraMeta: string;
  folder: string;
  featuredOnHome: boolean;
}

export interface BookingRecord {
  id: number;
  customerName: string;
  mobileNumber: string;
  serviceType: string;
  eventDate: string;
  eventLocation: string;
  message: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled' | string;
  createdAt: string;
}

export interface FeedbackItem {
  id: number;
  customerName: string;
  serviceType: string;
  rating: number;
  message: string;
  createdAt: string;
}

export interface StudioData {
  settings: SiteSettings;
  services: ServiceItem[];
  packages: PackageItem[];
  gallery: GalleryItem[];
  feedbacks: FeedbackItem[];
}
