export type ArtworkCategory =
  | 'Black & Grey'
  | 'Fine Line'
  | 'Traditional'
  | 'Realism'
  | 'Colour'
  | 'Custom Work';

export type AspectHint = 'portrait' | 'landscape' | 'square' | 'wide';

export type PublicationStatus = 'published' | 'draft';

export type AssetSourceStatus = 'demo-replaceable' | 'studio-uploaded' | 'verified-gaslight';

export interface StudioHourEntry {
  days: string;
  hours: string;
  note?: string;
}

export interface StudioConfig {
  name: string;
  shortName: string;
  streetAddress: string;
  city: string;
  province: string;
  postalCode: string;
  country: string;
  phoneDisplay: string;
  phoneHref: string;
  email: string;
  facebookUrl: string;
  instagramUrl: string;
  googleMapsUrl: string;
  hours: StudioHourEntry[];
  hoursVerificationNote: string;
  walkInNote: string;
  heroHeadline: string;
  heroSubheadline: string;
  aboutSummary: string;
  categories: ArtworkCategory[];
  demoClientCredit: string;
}

export interface ArtistProfile {
  id: string;
  slug: string;
  name: string;
  role: string;
  bio: string;
  specialties: ArtworkCategory[];
  instagramUrl?: string;
  facebookUrl?: string;
  avatarUrl?: string;
  avatarMediaId?: string;
  status: PublicationStatus;
  isPlaceholderProfile: boolean;
  availabilityNote: string;
  sortOrder: number;
}

export interface GalleryCollection {
  id: string;
  slug: string;
  title: string;
  description: string;
  status: PublicationStatus;
  featured: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface ArtworkItem {
  id: string;
  title: string;
  caption: string;
  category: ArtworkCategory;
  artistId: string;
  galleryIds: string[];
  placement?: string;
  sessionNote?: string;
  /** Static path (e.g. /src/assets/images/...) OR empty when backed by IndexedDB mediaId */
  imageUrl: string;
  /** Optional lower-res display derivative for grid thumbnails when uploaded via Admin */
  thumbnailUrl?: string;
  /** IndexedDB key for full-resolution original blob */
  mediaId?: string;
  /** IndexedDB key for optimized thumbnail blob */
  thumbMediaId?: string;
  width: number;
  height: number;
  aspectHint: AspectHint;
  featured: boolean;
  status: PublicationStatus;
  sortOrder: number;
  fileName: string;
  fileSizeBytes?: number;
  sourceAttribution: string;
  assetStatus: AssetSourceStatus;
  createdAt: string;
}

export type VideoPlatform = 'youtube' | 'instagram' | 'facebook' | 'direct-url' | 'uploaded-file';

export interface MediaVideoItem {
  id: string;
  title: string;
  caption: string;
  platform: VideoPlatform;
  sourceUrl: string;
  embedUrl?: string;
  mediaId?: string; // IndexedDB key for direct uploaded video file
  thumbnailUrl?: string;
  category: ArtworkCategory | 'Studio';
  artistId?: string;
  galleryIds: string[];
  status: PublicationStatus;
  embedNote?: string;
  createdAt: string;
}

export interface ConsultationEnquiry {
  id: string;
  name: string;
  email: string;
  phone?: string;
  preferredContact: 'email' | 'phone' | 'instagram';
  artistPreference: string;
  serviceType: 'Custom Tattoo' | 'Body Piercing' | 'Walk-In Question' | 'General Enquiry';
  ideaDescription: string;
  placement: string;
  approximateSize: string;
  preferredAvailability: string;
  referenceFileNames: string[];
  consentGiven: boolean;
  submittedAt: string;
}

export interface VerifiedFactRecord {
  id: string;
  fact: string;
  value: string;
  source: string;
  status: 'Verified' | 'Needs Studio Confirmation';
}

export interface StudioState {
  version: number;
  config: StudioConfig;
  artists: ArtistProfile[];
  galleries: GalleryCollection[];
  artworks: ArtworkItem[];
  videos: MediaVideoItem[];
  enquiries: ConsultationEnquiry[];
}

export interface StoredMediaBlob {
  id: string;
  blob: Blob;
  fileName: string;
  mimeType: string;
  size: number;
  width?: number;
  height?: number;
  createdAt: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  description?: string;
}
