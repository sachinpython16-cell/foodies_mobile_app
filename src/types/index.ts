export type SpecialTagType =
  | "regular"
  | "upcoming"
  | "festival"
  | "seasonal"
  | "nightfood"
  | "sweetmart";

export type QueueStatus = "no-wait" | "moderate" | "busy";

export type UserRole = "consumer" | "producer" | "blogger" | "admin";

export type UserStatus = "active" | "suspended" | "banned";

export type OrderStatus = "pending" | "confirmed" | "ready" | "collected" | "cancelled";

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  isVeg: boolean;
  isPopular?: boolean;
  isSignature?: boolean;
  isSoldOut?: boolean;
  specialTagType?: SpecialTagType;
  festivalName?: string;
  seasonName?: string;
  availabilityTime?: string;
  isStreetFood?: boolean;
}

export interface ReviewReply {
  message: string;
  authorName: string;
  repliedAt: string;
}

export interface Review {
  id: string;
  stallId: string;
  userId?: string;
  userName: string;
  userRole?: UserRole;
  isVerifiedBlogger?: boolean;
  bloggerHandle?: string;
  userImage?: string;
  dishId?: string;
  dishName?: string;
  isVerifiedOrder?: boolean;
  rating: number; // 1 to 5
  comment: string;
  date: string;
  tags?: string[];
  officialReply?: ReviewReply;
  isHidden?: boolean;
}

export interface OperatingHours {
  weekday?: string;
  sat?: string;
  sun?: string;
  monday?: string;
  tuesday?: string;
  wednesday?: string;
  thursday?: string;
  friday?: string;
  saturday?: string;
  sunday?: string;
}

export interface Stall {
  id: string;
  uniqueCode: string;
  name: string;
  cuisine: string[];
  rating: number;
  priceRange: string;
  image: string;
  coverImage: string;
  isOpen: boolean;
  menu: MenuItem[];
  lat: number;
  lng: number;
  address: string;
  phone: string;
  ownerName?: string;
  tagline?: string;
  stallType?: string;
  instagram?: string;
  email?: string;
  fssai?: string;
  fssaiVerified?: boolean;
  hygieneTags?: string[];
  isJainFriendly?: boolean;
  isFeatured?: boolean;
  isSuspended?: boolean;
  operatingHours?: OperatingHours;
  queueStatus?: QueueStatus;
  reviews?: Review[];
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  status?: UserStatus;
  stallId?: string;
  handle?: string;
  city?: string;
  bio?: string;
  isVerifiedBlogger?: boolean;
  passwordHash?: string;
  createdAt: string;
}

export interface Session {
  user: User | null;
  token?: string;
}

export interface OrderItem {
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  userId?: string;
  stallId: string;
  stallName: string;
  customerName: string;
  customerPhone: string;
  items: OrderItem[];
  pickupDate: string;
  pickupTime: string;
  status: OrderStatus;
  totalAmount: number;
  createdAt: string;
  notes?: string;
  cancelReason?: string;
}

export interface Analytics {
  stallId: string;
  menuViews: number;
  directionsRequested: number;
  bookmarkCount: number;
  dishClicks: Record<string, number>;
  lastUpdated: string;
}

export interface LocationPreset {
  name: string;
  lat: number;
  lng: number;
  city?: string;
  isGps?: boolean;
}

export interface StallFilterState {
  searchQuery: string;
  category: string | null;
  openOnly: boolean;
  vegOnly: boolean;
  jainOnly: boolean;
  savedOnly: boolean;
  specialFilter: SpecialTagType | "streetfood" | null;
  maxDistanceKm: number | null;
  minRating: number | null;
  sortBy: "distance" | "rating" | "price-asc" | "price-desc";
}

export interface FoodTrail {
  id: string;
  title: string;
  description: string;
  city: string;
  authorId: string;
  authorName: string;
  authorHandle: string;
  stallIds: string[];
  walkMinutes: number;
  estimatedBudgetInr: number;
  saves: number;
  tags?: string[];
  isFeatured?: boolean;
  status: "published" | "removed";
  createdAt: string;
}

export interface FoodReel {
  id: string;
  title: string;
  caption: string;
  mediaUrl: string;
  stallId: string;
  stallName: string;
  dishName?: string;
  authorId: string;
  authorName: string;
  authorRole: UserRole;
  authorHandle?: string;
  isVerifiedBlogger?: boolean;
  isSponsored?: boolean;
  views: number;
  likes: number;
  directionClicks: number;
  isFeatured?: boolean;
  status: "published" | "removed";
  createdAt: string;
}

export interface FssaiRequest {
  id: string;
  stallId: string;
  stallName: string;
  ownerName: string;
  licenseNo: string;
  hygieneNotes?: string;
  status: "pending" | "approved" | "rejected";
  rejectionReason?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  submittedAt: string;
}

export interface BloggerApplication {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  handle: string;
  city: string;
  portfolioUrl?: string;
  bio: string;
  status: "pending" | "approved" | "rejected";
  reviewedBy?: string;
  reviewedAt?: string;
  submittedAt: string;
}

export interface FlaggedReview {
  id: string;
  reviewId: string;
  stallId: string;
  stallName: string;
  reviewAuthor: string;
  reviewComment: string;
  reason: string;
  reportedByUserId: string;
  reportedByName: string;
  status: "pending" | "dismissed" | "removed";
  resolvedBy?: string;
  resolvedAt?: string;
  createdAt: string;
}

export interface FestivalEvent {
  id: string;
  name: string;
  city: string;
  startDate: string;
  endDate: string;
  highlightDishes: string[];
  description: string;
  isActive: boolean;
}

export interface AuditLog {
  id: string;
  actorId: string;
  actorName: string;
  actorRole: UserRole;
  action: string;
  targetId: string;
  summary: string;
  timestamp: string;
}
