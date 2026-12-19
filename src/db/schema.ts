import {
  boolean,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  role: text('role').notNull().default('user'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const siteSettings = pgTable('site_settings', {
  id: serial('id').primaryKey(),
  businessName: text('business_name').notNull().default('KHUSHI PHOTO STUDIO'),
  locationEn: text('location_en').notNull().default('Harda, Madhya Pradesh, India'),
  locationHi: text('location_hi').notNull().default('हरदा, मध्य प्रदेश, भारत'),
  whatsapp1: text('whatsapp_1').notNull().default('+91 9111585616'),
  whatsapp2: text('whatsapp_2').notNull().default('+91 9201543565'),
  heroTaglineEn: text('hero_tagline_en').notNull(),
  heroTaglineHi: text('hero_tagline_hi').notNull(),
  heroSubtitleEn: text('hero_subtitle_en').notNull(),
  heroSubtitleHi: text('hero_subtitle_hi').notNull(),
  aboutStoryEn: text('about_story_en').notNull(),
  aboutStoryHi: text('about_story_hi').notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const services = pgTable('services', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  titleEn: text('title_en').notNull(),
  titleHi: text('title_hi').notNull(),
  summaryEn: text('summary_en').notNull(),
  summaryHi: text('summary_hi').notNull(),
  descriptionEn: text('description_en').notNull(),
  descriptionHi: text('description_hi').notNull(),
  highlightsEn: text('highlights_en').notNull(),
  highlightsHi: text('highlights_hi').notNull(),
  imageUrl: text('image_url').notNull(),
  sortOrder: integer('sort_order').notNull().default(0),
  isActive: boolean('is_active').notNull().default(true),
});

export const packages = pgTable('packages', {
  id: serial('id').primaryKey(),
  category: text('category').notNull(),
  nameEn: text('name_en').notNull(),
  nameHi: text('name_hi').notNull(),
  priceLabelEn: text('price_label_en').notNull(),
  priceLabelHi: text('price_label_hi').notNull(),
  featuresEn: text('features_en').notNull(),
  featuresHi: text('features_hi').notNull(),
  isFeatured: boolean('is_featured').notNull().default(false),
  sortOrder: integer('sort_order').notNull().default(0),
});

export const galleryItems = pgTable('gallery_items', {
  id: serial('id').primaryKey(),
  titleEn: text('title_en').notNull(),
  titleHi: text('title_hi').notNull(),
  category: text('category').notNull(),
  locationLabelEn: text('location_label_en').notNull(),
  locationLabelHi: text('location_label_hi').notNull(),
  imageUrl: text('image_url').notNull(),
  cameraMeta: text('camera_meta').notNull(),
  folder: text('folder').notNull().default('general'),
  featuredOnHome: boolean('featured_on_home').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const bookings = pgTable('bookings', {
  id: serial('id').primaryKey(),
  customerName: text('customer_name').notNull(),
  mobileNumber: text('mobile_number').notNull(),
  serviceType: text('service_type').notNull(),
  eventDate: text('event_date').notNull(),
  eventLocation: text('event_location').notNull(),
  message: text('message').notNull().default(''),
  status: text('status').notNull().default('pending'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const shortVideos = pgTable('short_videos', {
  id: serial('id').primaryKey(),
  titleEn: text('title_en').notNull(),
  titleHi: text('title_hi').notNull(),
  category: text('category').notNull(),
  videoUrl: text('video_url').notNull(),
  thumbnailUrl: text('thumbnail_url').notNull(),
  durationLabel: text('duration_label').notNull().default('0:30'),
  featuredOnHome: boolean('featured_on_home').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const feedbacks = pgTable('feedbacks', {
  id: serial('id').primaryKey(),
  customerName: text('customer_name').notNull(),
  serviceType: text('service_type').notNull().default('General'),
  rating: integer('rating').notNull().default(5),
  message: text('message').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});
