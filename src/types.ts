export type DishModelType =
  | 'steak_plate'
  | 'grilled_fish'
  | 'creamy_pasta'
  | 'grilled_shrimp'
  | 'feijoada_pot'
  | 'grilled_squid'
  | 'caldo_verde_bowl'
  | 'pudim_dessert'
  | 'sorvete_cup'
  | 'braised_gizzards'
  | 'draft_beer';

export type PageRoute =
  | 'home'
  | 'menu'
  | 'product'
  | 'specialities'
  | 'gallery'
  | 'about'
  | 'reservations'
  | 'contact'
  | 'admin-login'
  | 'admin';

export interface RestaurantSettings {
  name: string;
  tagline: string;
  description: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  addressNote: string;
  city: string;
  mapLat: number;
  mapLng: number;
  openingHours: string;
  heroHeadline: string;
  heroSubheadline: string;
  heroVideoUrl: string;
  promoBannerText: string;
  promoBannerActive: boolean;
  instagramHandle: string;
  instagramUrl: string;
  facebookUrl: string;
  updatedAt?: unknown;
}

export interface MenuCategory {
  id: string;
  name: string;
  slug: string;
  dayLabel?: string;
  description?: string;
  sortOrder: number;
  active: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface MenuProduct {
  id: string;
  name: string;
  categoryId: string;
  categoryName: string;
  dayLabel?: string;
  description: string;
  ingredients: string[];
  price: number;
  currency: string;
  imageUrl?: string;
  videoUrl?: string;
  modelType: DishModelType;
  isSpeciality: boolean;
  isPopular: boolean;
  isNew: boolean;
  isRecommended: boolean;
  isPromo: boolean;
  promoLabel?: string;
  promoPrice?: number;
  available: boolean;
  sortOrder: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type MediaCategory = 'atmosphere' | 'preparation' | 'chef' | 'dishes' | 'events';

export interface MediaItem {
  id: string;
  title: string;
  caption?: string;
  type: 'image' | 'video';
  category: MediaCategory;
  url: string;
  thumbnailUrl?: string;
  featured: boolean;
  sortOrder?: number;
  createdAt?: unknown;
}

export interface Testimonial {
  id: string;
  authorName: string;
  authorRole?: string;
  rating: number;
  quote: string;
  dishTag?: string;
  featured: boolean;
  createdAt?: unknown;
}

export interface Reservation {
  id: string;
  guestName: string;
  guestPhone: string;
  guestEmail?: string;
  date: string;
  time: string;
  guests: number;
  seatingPreference?: string;
  notes?: string;
  status: 'pending' | 'confirmed' | 'cancelled';
  createdAt?: unknown;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  status: 'unread' | 'replied' | 'archived';
  createdAt?: unknown;
}

export interface AdminUserRecord {
  uid: string;
  email: string;
  displayName?: string;
  role: 'owner' | 'manager';
  createdAt?: unknown;
}

export interface CartItem {
  product: MenuProduct;
  quantity: number;
  notes?: string;
}
