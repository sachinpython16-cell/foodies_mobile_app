import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  Stall,
  MenuItem,
  User,
  UserRole,
  UserStatus,
  Order,
  OrderStatus,
  Analytics,
  LocationPreset,
  Review,
  FoodTrail,
  FoodReel,
  FssaiRequest,
  BloggerApplication,
  FlaggedReview,
  FestivalEvent,
  AuditLog,
  QueueStatus,
} from "../types";
import {
  initialStalls,
  initialLocationPresets,
  initialDemoUsers,
  initialOrders,
  initialFoodTrails,
  initialFoodReels,
  initialFssaiRequests,
  initialBloggerApplications,
  initialFlaggedReviews,
  initialFestivals,
  initialAuditLogs,
} from "../data/seedData";
import { can } from "../permissions/rbac";

const STORAGE_KEYS = {
  STALLS: "fl_mobile_stalls_v3",
  USERS: "fl_mobile_users_v3",
  CURRENT_USER: "fl_mobile_current_user_v3",
  BOOKMARKS: "fl_mobile_bookmarks_v3",
  ORDERS: "fl_mobile_orders_v3",
  ANALYTICS: "fl_mobile_analytics_v3",
  LOCATION: "fl_mobile_location_v3",
  TRAILS: "fl_mobile_trails_v3",
  REELS: "fl_mobile_reels_v3",
  FSSAI: "fl_mobile_fssai_v3",
  BLOGGERS: "fl_mobile_bloggers_v3",
  FLAGS: "fl_mobile_flags_v3",
  FESTIVALS: "fl_mobile_festivals_v3",
  AUDIT: "fl_mobile_audit_v3",
};

const hashPw = (pw: string) => `fl_hash_${pw}`;

const checkPw = (user: User, pw: string) => {
  if (!user.passwordHash) return pw === "12345" || pw === "demo123";
  return user.passwordHash === hashPw(pw);
};

interface ActionResult {
  ok: boolean;
  message?: string;
}

interface StoreContextValue {
  hydrated: boolean;
  stalls: Stall[];
  users: User[];
  currentUser: User | null;
  bookmarks: string[];
  orders: Order[];
  analytics: Analytics[];
  userLocation: LocationPreset;
  locationPresets: LocationPreset[];
  trails: FoodTrail[];
  reels: FoodReel[];
  fssaiRequests: FssaiRequest[];
  bloggerApps: BloggerApplication[];
  flaggedReviews: FlaggedReview[];
  festivals: FestivalEvent[];
  auditLogs: AuditLog[];

  // Auth
  login: (email: string, password: string, roleHint?: UserRole) => ActionResult & { user?: User };
  register: (payload: {
    name: string;
    email: string;
    phone: string;
    password: string;
    role?: UserRole;
  }) => ActionResult & { user?: User };
  resetPassword: (email: string, newPassword: string) => ActionResult;
  logout: () => void;
  setLocation: (loc: LocationPreset) => void;

  // Consumer
  toggleBookmark: (stallId: string) => ActionResult;
  placeOrder: (
    order: Omit<Order, "id" | "createdAt" | "status"> & { status?: OrderStatus }
  ) => ActionResult & { order?: Order };
  cancelOwnOrder: (orderId: string, reason?: string) => ActionResult;

  // Reviews
  addReview: (
    stallId: string,
    payload: {
      rating: number;
      comment: string;
      tags?: string[];
      dishId?: string;
      dishName?: string;
    }
  ) => ActionResult;
  updateReview: (stallId: string, reviewId: string, rating: number, comment: string) => ActionResult;
  deleteReview: (stallId: string, reviewId: string) => ActionResult;
  replyToReview: (stallId: string, reviewId: string, message: string) => ActionResult;
  flagReview: (stallId: string, review: Review, reason: string) => ActionResult;

  // Producer
  toggleStallOpen: (stallId: string) => ActionResult;
  updateQueueStatus: (stallId: string, queueStatus: QueueStatus) => ActionResult;
  updateStallProfile: (stallId: string, patch: Partial<Stall>) => ActionResult;
  addMenuItem: (stallId: string, item: Omit<MenuItem, "id">) => ActionResult;
  updateMenuItem: (stallId: string, itemId: string, patch: Partial<MenuItem>) => ActionResult;
  deleteMenuItem: (stallId: string, itemId: string) => ActionResult;
  toggleItemSoldOut: (stallId: string, itemId: string) => ActionResult;
  updateOrderStatus: (orderId: string, nextStatus: OrderStatus) => ActionResult;
  submitFssaiRequest: (stallId: string, licenseNo: string, hygieneNotes?: string) => ActionResult;

  // Blogger & Community
  publishTrail: (
    trail: Omit<FoodTrail, "id" | "createdAt" | "authorId" | "authorName" | "authorHandle" | "saves" | "status">
  ) => ActionResult;
  saveTrail: (trailId: string) => void;
  publishReel: (
    reel: Omit<FoodReel, "id" | "createdAt" | "authorId" | "authorName" | "authorRole" | "views" | "likes" | "directionClicks" | "status">
  ) => ActionResult;
  likeReel: (reelId: string) => void;
  applyAsBlogger: (payload: { handle: string; city: string; bio: string; portfolioUrl?: string }) => ActionResult;

  // Admin Governance
  resolveFssaiRequest: (reqId: string, approve: boolean, reason?: string) => ActionResult;
  resolveBloggerApp: (appId: string, approve: boolean) => ActionResult;
  resolveFlaggedReview: (flagId: string, removeReview: boolean) => ActionResult;
  toggleStallFeatured: (stallId: string) => ActionResult;
  toggleStallSuspended: (stallId: string) => ActionResult;
  setUserStatus: (userId: string, status: UserStatus) => ActionResult;
  toggleFestivalActive: (festId: string) => ActionResult;
  addFestival: (fest: Omit<FestivalEvent, "id">) => ActionResult;
  toggleTrailRemoved: (trailId: string) => ActionResult;
  toggleReelRemoved: (reelId: string) => ActionResult;
  trackAnalytics: (stallId: string, event: "menu_view" | "directions") => void;

  // Data portability
  exportAllJson: () => string;
  resetAllData: () => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function makeInitialAnalytics(): Analytics[] {
  return initialStalls.map((s, idx) => ({
    stallId: s.id,
    menuViews: 140 + idx * 37,
    directionsRequested: 42 + idx * 14,
    bookmarkCount: 18 + idx * 7,
    dishClicks: {},
    lastUpdated: new Date().toISOString(),
  }));
}

function recalcStallRating(stall: Stall, reviews: Review[]): Stall {
  const visible = reviews.filter((r) => !r.isHidden);
  const avg =
    visible.length > 0
      ? Number((visible.reduce((acc, r) => acc + r.rating, 0) / visible.length).toFixed(1))
      : stall.rating;
  return { ...stall, reviews, rating: avg };
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [stalls, setStalls] = useState<Stall[]>(initialStalls);
  const [users, setUsers] = useState<User[]>(initialDemoUsers);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [bookmarks, setBookmarks] = useState<string[]>(["stall-01", "stall-03"]);
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [analytics, setAnalytics] = useState<Analytics[]>(makeInitialAnalytics);
  const [userLocation, setUserLocation] = useState<LocationPreset>(initialLocationPresets[0]);
  const [trails, setTrails] = useState<FoodTrail[]>(initialFoodTrails);
  const [reels, setReels] = useState<FoodReel[]>(initialFoodReels);
  const [fssaiRequests, setFssaiRequests] = useState<FssaiRequest[]>(initialFssaiRequests);
  const [bloggerApps, setBloggerApps] = useState<BloggerApplication[]>(initialBloggerApplications);
  const [flaggedReviews, setFlaggedReviews] = useState<FlaggedReview[]>(initialFlaggedReviews);
  const [festivals, setFestivals] = useState<FestivalEvent[]>(initialFestivals);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(initialAuditLogs);

  useEffect(() => {
    const load = async () => {
      try {
        const entries = await AsyncStorage.multiGet(Object.values(STORAGE_KEYS));
        const map = new Map(entries);
        const parse = <T,>(key: string, fallback: T): T => {
          const raw = map.get(key);
          if (!raw) return fallback;
          try {
            return JSON.parse(raw) as T;
          } catch {
            return fallback;
          }
        };
        setStalls(parse(STORAGE_KEYS.STALLS, initialStalls));
        setUsers(parse(STORAGE_KEYS.USERS, initialDemoUsers));
        setCurrentUser(parse(STORAGE_KEYS.CURRENT_USER, null));
        setBookmarks(parse(STORAGE_KEYS.BOOKMARKS, ["stall-01", "stall-03"]));
        setOrders(parse(STORAGE_KEYS.ORDERS, initialOrders));
        setAnalytics(parse(STORAGE_KEYS.ANALYTICS, makeInitialAnalytics()));
        setUserLocation(parse(STORAGE_KEYS.LOCATION, initialLocationPresets[0]));
        setTrails(parse(STORAGE_KEYS.TRAILS, initialFoodTrails));
        setReels(parse(STORAGE_KEYS.REELS, initialFoodReels));
        setFssaiRequests(parse(STORAGE_KEYS.FSSAI, initialFssaiRequests));
        setBloggerApps(parse(STORAGE_KEYS.BLOGGERS, initialBloggerApplications));
        setFlaggedReviews(parse(STORAGE_KEYS.FLAGS, initialFlaggedReviews));
        setFestivals(parse(STORAGE_KEYS.FESTIVALS, initialFestivals));
        setAuditLogs(parse(STORAGE_KEYS.AUDIT, initialAuditLogs));
      } finally {
        setHydrated(true);
      }
    };
    load();
  }, []);

  const persist = useCallback((key: string, value: unknown) => {
    AsyncStorage.setItem(key, JSON.stringify(value)).catch(() => {});
  }, []);

  const appendAudit = useCallback(
    (actor: User | null, action: string, targetId: string, summary: string) => {
      const entry: AuditLog = {
        id: `log-${Date.now()}`,
        actorId: actor?.id ?? "system",
        actorName: actor?.name ?? "System",
        actorRole: actor?.role ?? "admin",
        action,
        targetId,
        summary,
        timestamp: new Date().toISOString(),
      };
      setAuditLogs((prev) => {
        const next = [entry, ...prev];
        persist(STORAGE_KEYS.AUDIT, next);
        return next;
      });
    },
    [persist]
  );

  // Auth
  const login = (email: string, password: string, roleHint?: UserRole) => {
    const cleanEmail = email.trim().toLowerCase();
    const candidates = users.filter((u) => u.email.toLowerCase() === cleanEmail);
    let matched = roleHint
      ? candidates.find((u) => u.role === roleHint) || candidates[0]
      : candidates[0];

    if (!matched && cleanEmail === "xyz@gmail.com" && password === "12345") {
      const targetRole: UserRole = roleHint || "consumer";
      matched = {
        id: `u-xyz-${targetRole}`,
        name:
          targetRole === "producer"
            ? "XYZ Stall Owner"
            : targetRole === "blogger"
            ? "XYZ Food Blogger"
            : targetRole === "admin"
            ? "XYZ Admin"
            : "XYZ Explorer",
        email: "xyz@gmail.com",
        phone: "9876543210",
        role: targetRole,
        status: "active",
        stallId: targetRole === "producer" ? "stall-01" : undefined,
        handle: targetRole === "blogger" ? "@xyz_foodies" : undefined,
        isVerifiedBlogger: targetRole === "blogger",
        passwordHash: hashPw("12345"),
        createdAt: new Date().toISOString(),
      };
      const nextUsers = [...users, matched];
      setUsers(nextUsers);
      persist(STORAGE_KEYS.USERS, nextUsers);
    }

    if (!matched) {
      return { ok: false, message: "No account found with this email." };
    }
    if (!checkPw(matched, password)) {
      return { ok: false, message: "Incorrect password." };
    }
    if (matched.status === "banned" || matched.status === "suspended") {
      return { ok: false, message: `Account is currently ${matched.status}.` };
    }

    setCurrentUser(matched);
    persist(STORAGE_KEYS.CURRENT_USER, matched);
    return { ok: true, user: matched };
  };

  const register: StoreContextValue["register"] = ({ name, email, phone, password, role }) => {
    const cleanEmail = email.trim().toLowerCase();
    const targetRole: UserRole = role || "consumer";
    if (!name.trim() || !cleanEmail || !password) {
      return { ok: false, message: "Please fill all required fields." };
    }
    const exists = users.some(
      (u) => u.email.toLowerCase() === cleanEmail && u.role === targetRole
    );
    if (exists) {
      return { ok: false, message: "An account with this email already exists." };
    }
    const created: User = {
      id: `u-${Date.now()}`,
      name: name.trim(),
      email: cleanEmail,
      phone: phone.trim() || "9876500000",
      role: targetRole,
      status: "active",
      stallId: targetRole === "producer" ? "stall-01" : undefined,
      passwordHash: hashPw(password),
      createdAt: new Date().toISOString(),
    };
    const nextUsers = [...users, created];
    setUsers(nextUsers);
    persist(STORAGE_KEYS.USERS, nextUsers);
    setCurrentUser(created);
    persist(STORAGE_KEYS.CURRENT_USER, created);
    return { ok: true, user: created };
  };

  const resetPassword = (email: string, newPassword: string): ActionResult => {
    const cleanEmail = email.trim().toLowerCase();
    if (!newPassword || newPassword.length < 4) {
      return { ok: false, message: "Password must be at least 4 characters." };
    }
    let found = false;
    const nextUsers = users.map((u) => {
      if (u.email.toLowerCase() === cleanEmail) {
        found = true;
        return { ...u, passwordHash: hashPw(newPassword) };
      }
      return u;
    });
    if (!found) {
      return { ok: false, message: "Email address not found." };
    }
    setUsers(nextUsers);
    persist(STORAGE_KEYS.USERS, nextUsers);
    return { ok: true, message: "Password updated! You can now sign in." };
  };

  const logout = () => {
    setCurrentUser(null);
    persist(STORAGE_KEYS.CURRENT_USER, null);
  };

  const setLocation = (loc: LocationPreset) => {
    setUserLocation(loc);
    persist(STORAGE_KEYS.LOCATION, loc);
  };

  // Consumer actions
  const toggleBookmark = (stallId: string): ActionResult => {
    if (currentUser && !can(currentUser, "bookmark:toggle")) {
      return { ok: false, message: "Account suspended from bookmarking." };
    }
    setBookmarks((prev) => {
      const next = prev.includes(stallId)
        ? prev.filter((id) => id !== stallId)
        : [...prev, stallId];
      persist(STORAGE_KEYS.BOOKMARKS, next);
      return next;
    });
    return { ok: true };
  };

  const placeOrder: StoreContextValue["placeOrder"] = (payload) => {
    if (currentUser && !can(currentUser, "order:place")) {
      return {
        ok: false,
        message: "Only Consumers and Food Bloggers can place pre-orders.",
      };
    }
    const newOrder: Order = {
      ...payload,
      id: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
      userId: currentUser?.id,
      status: payload.status ?? "pending",
      createdAt: new Date().toISOString(),
    };
    const nextOrders = [newOrder, ...orders];
    setOrders(nextOrders);
    persist(STORAGE_KEYS.ORDERS, nextOrders);
    return { ok: true, order: newOrder };
  };

  const cancelOwnOrder = (orderId: string, reason?: string): ActionResult => {
    const target = orders.find((o) => o.id === orderId);
    if (!target) return { ok: false, message: "Order not found." };
    if (currentUser && !can(currentUser, "order:cancel_own", { order: target })) {
      return { ok: false, message: "Cannot cancel an order that is already confirmed or collected." };
    }
    if (!currentUser && target.status !== "pending") {
      return { ok: false, message: "Only pending orders can be cancelled." };
    }
    const nextOrders = orders.map((o) =>
      o.id === orderId
        ? { ...o, status: "cancelled" as OrderStatus, cancelReason: reason || "Cancelled by customer" }
        : o
    );
    setOrders(nextOrders);
    persist(STORAGE_KEYS.ORDERS, nextOrders);
    return { ok: true, message: "Order cancelled." };
  };

  // Reviews
  const addReview: StoreContextValue["addReview"] = (stallId, payload) => {
    if (!currentUser) {
      return { ok: false, message: "Please sign in to submit food ratings & reviews." };
    }
    if (!can(currentUser, "review:write", { stallId })) {
      return { ok: false, message: "Your role cannot write consumer food reviews." };
    }
    const hasVerifiedOrder = orders.some(
      (o) =>
        o.stallId === stallId &&
        o.status === "collected" &&
        (o.userId === currentUser.id || o.customerName === currentUser.name)
    );
    const newReview: Review = {
      id: `rev-${Date.now()}`,
      stallId,
      userId: currentUser.id,
      userName: currentUser.name,
      userRole: currentUser.role,
      isVerifiedBlogger: currentUser.isVerifiedBlogger,
      bloggerHandle: currentUser.handle,
      dishId: payload.dishId,
      dishName: payload.dishName,
      isVerifiedOrder: hasVerifiedOrder,
      rating: payload.rating,
      comment: payload.comment.trim(),
      tags: payload.tags || [],
      date: "Just now",
    };
    const nextStalls = stalls.map((s) =>
      s.id === stallId ? recalcStallRating(s, [newReview, ...(s.reviews || [])]) : s
    );
    setStalls(nextStalls);
    persist(STORAGE_KEYS.STALLS, nextStalls);
    return { ok: true, message: "Food review posted!" };
  };

  const updateReview = (stallId: string, reviewId: string, rating: number, comment: string): ActionResult => {
    if (!currentUser) return { ok: false, message: "Sign in required." };
    const nextStalls = stalls.map((s) => {
      if (s.id !== stallId) return s;
      const nextReviews = (s.reviews || []).map((r) =>
        r.id === reviewId && (r.userId === currentUser.id || currentUser.role === "admin")
          ? { ...r, rating, comment: comment.trim(), date: "Edited" }
          : r
      );
      return recalcStallRating(s, nextReviews);
    });
    setStalls(nextStalls);
    persist(STORAGE_KEYS.STALLS, nextStalls);
    return { ok: true };
  };

  const deleteReview = (stallId: string, reviewId: string): ActionResult => {
    if (!currentUser) return { ok: false, message: "Sign in required." };
    const nextStalls = stalls.map((s) => {
      if (s.id !== stallId) return s;
      const nextReviews = (s.reviews || []).filter(
        (r) => !(r.id === reviewId && (r.userId === currentUser.id || currentUser.role === "admin"))
      );
      return recalcStallRating(s, nextReviews);
    });
    setStalls(nextStalls);
    persist(STORAGE_KEYS.STALLS, nextStalls);
    return { ok: true };
  };

  const replyToReview = (stallId: string, reviewId: string, message: string): ActionResult => {
    if (!can(currentUser, "review:reply", { stallId })) {
      return { ok: false, message: "Only the stall owner or admin can reply." };
    }
    const nextStalls = stalls.map((s) => {
      if (s.id !== stallId) return s;
      const nextReviews = (s.reviews || []).map((r) =>
        r.id === reviewId
          ? {
              ...r,
              officialReply: {
                message: message.trim(),
                authorName: currentUser?.name ?? "Stall Owner",
                repliedAt: new Date().toLocaleDateString(),
              },
            }
          : r
      );
      return { ...s, reviews: nextReviews };
    });
    setStalls(nextStalls);
    persist(STORAGE_KEYS.STALLS, nextStalls);
    return { ok: true };
  };

  const flagReview = (stallId: string, review: Review, reason: string): ActionResult => {
    if (!currentUser) return { ok: false, message: "Please sign in to report a review." };
    const stall = stalls.find((s) => s.id === stallId);
    const entry: FlaggedReview = {
      id: `flag-${Date.now()}`,
      reviewId: review.id,
      stallId,
      stallName: stall?.name ?? "Stall",
      reviewAuthor: review.userName,
      reviewComment: review.comment,
      reason: reason.trim() || "Inappropriate content",
      reportedByUserId: currentUser.id,
      reportedByName: currentUser.name,
      status: "pending",
      createdAt: new Date().toISOString(),
    };
    const next = [entry, ...flaggedReviews];
    setFlaggedReviews(next);
    persist(STORAGE_KEYS.FLAGS, next);
    return { ok: true, message: "Review reported to moderation queue." };
  };

  // Producer
  const toggleStallOpen = (stallId: string): ActionResult => {
    if (!can(currentUser, "stall:toggle_open", { stallId })) {
      return { ok: false, message: "Permission denied." };
    }
    const next = stalls.map((s) => (s.id === stallId ? { ...s, isOpen: !s.isOpen } : s));
    setStalls(next);
    persist(STORAGE_KEYS.STALLS, next);
    return { ok: true };
  };

  const updateQueueStatus = (stallId: string, queueStatus: QueueStatus): ActionResult => {
    if (!can(currentUser, "stall:update_queue", { stallId }) && currentUser?.role !== "admin") {
      return { ok: false, message: "Permission denied." };
    }
    const next = stalls.map((s) => (s.id === stallId ? { ...s, queueStatus } : s));
    setStalls(next);
    persist(STORAGE_KEYS.STALLS, next);
    return { ok: true };
  };

  const updateStallProfile = (stallId: string, patch: Partial<Stall>): ActionResult => {
    if (!can(currentUser, "stall:edit", { stallId })) {
      return { ok: false, message: "Permission denied." };
    }
    const next = stalls.map((s) => (s.id === stallId ? { ...s, ...patch } : s));
    setStalls(next);
    persist(STORAGE_KEYS.STALLS, next);
    return { ok: true, message: "Stall details saved." };
  };

  const addMenuItem = (stallId: string, item: Omit<MenuItem, "id">): ActionResult => {
    if (!can(currentUser, "menu:manage", { stallId })) {
      return { ok: false, message: "Permission denied." };
    }
    const created: MenuItem = { ...item, id: `m-${Date.now()}` };
    const next = stalls.map((s) =>
      s.id === stallId ? { ...s, menu: [created, ...s.menu] } : s
    );
    setStalls(next);
    persist(STORAGE_KEYS.STALLS, next);
    return { ok: true, message: "Dish added to menu." };
  };

  const updateMenuItem = (stallId: string, itemId: string, patch: Partial<MenuItem>): ActionResult => {
    if (!can(currentUser, "menu:manage", { stallId })) {
      return { ok: false, message: "Permission denied." };
    }
    const next = stalls.map((s) =>
      s.id === stallId
        ? { ...s, menu: s.menu.map((m) => (m.id === itemId ? { ...m, ...patch } : m)) }
        : s
    );
    setStalls(next);
    persist(STORAGE_KEYS.STALLS, next);
    return { ok: true, message: "Dish updated." };
  };

  const deleteMenuItem = (stallId: string, itemId: string): ActionResult => {
    if (!can(currentUser, "menu:manage", { stallId })) {
      return { ok: false, message: "Permission denied." };
    }
    const next = stalls.map((s) =>
      s.id === stallId ? { ...s, menu: s.menu.filter((m) => m.id !== itemId) } : s
    );
    setStalls(next);
    persist(STORAGE_KEYS.STALLS, next);
    return { ok: true };
  };

  const toggleItemSoldOut = (stallId: string, itemId: string): ActionResult => {
    if (!can(currentUser, "menu:manage", { stallId })) {
      return { ok: false, message: "Permission denied." };
    }
    const next = stalls.map((s) =>
      s.id === stallId
        ? {
            ...s,
            menu: s.menu.map((m) => (m.id === itemId ? { ...m, isSoldOut: !m.isSoldOut } : m)),
          }
        : s
    );
    setStalls(next);
    persist(STORAGE_KEYS.STALLS, next);
    return { ok: true };
  };

  const updateOrderStatus = (orderId: string, nextStatus: OrderStatus): ActionResult => {
    const target = orders.find((o) => o.id === orderId);
    if (!target) return { ok: false, message: "Order not found." };
    if (!can(currentUser, "order:manage_stall", { stallId: target.stallId })) {
      return { ok: false, message: "Permission denied." };
    }
    const nextOrders = orders.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o));
    setOrders(nextOrders);
    persist(STORAGE_KEYS.ORDERS, nextOrders);
    return { ok: true };
  };

  const submitFssaiRequest = (stallId: string, licenseNo: string, hygieneNotes?: string): ActionResult => {
    if (!can(currentUser, "stall:edit", { stallId })) {
      return { ok: false, message: "Permission denied." };
    }
    const stall = stalls.find((s) => s.id === stallId);
    const req: FssaiRequest = {
      id: `fssai-${Date.now()}`,
      stallId,
      stallName: stall?.name ?? "Stall",
      ownerName: stall?.ownerName ?? currentUser?.name ?? "Owner",
      licenseNo: licenseNo.trim(),
      hygieneNotes: hygieneNotes?.trim(),
      status: "pending",
      submittedAt: new Date().toISOString(),
    };
    const next = [req, ...fssaiRequests];
    setFssaiRequests(next);
    persist(STORAGE_KEYS.FSSAI, next);
    return { ok: true, message: "FSSAI verification submitted." };
  };

  // Blogger & Community
  const publishTrail: StoreContextValue["publishTrail"] = (payload) => {
    if (!can(currentUser, "trail:publish")) {
      return { ok: false, message: "Verified Blogger or Admin role required to publish Food Trails." };
    }
    const created: FoodTrail = {
      ...payload,
      id: `trail-${Date.now()}`,
      authorId: currentUser!.id,
      authorName: currentUser!.name,
      authorHandle: currentUser!.handle || `@${currentUser!.name.toLowerCase().replace(/\s+/g, "_")}`,
      saves: 0,
      status: "published",
      createdAt: new Date().toISOString(),
    };
    const next = [created, ...trails];
    setTrails(next);
    persist(STORAGE_KEYS.TRAILS, next);
    return { ok: true, message: "Food Trail published!" };
  };

  const saveTrail = (trailId: string) => {
    const next = trails.map((t) => (t.id === trailId ? { ...t, saves: t.saves + 1 } : t));
    setTrails(next);
    persist(STORAGE_KEYS.TRAILS, next);
  };

  const publishReel: StoreContextValue["publishReel"] = (payload) => {
    if (!can(currentUser, "reel:publish", { stallId: payload.stallId })) {
      return { ok: false, message: "Permission denied." };
    }
    const created: FoodReel = {
      ...payload,
      id: `reel-${Date.now()}`,
      authorId: currentUser!.id,
      authorName: currentUser!.name,
      authorRole: currentUser!.role,
      authorHandle: currentUser!.handle,
      isVerifiedBlogger: currentUser!.isVerifiedBlogger,
      views: 1,
      likes: 0,
      directionClicks: 0,
      status: "published",
      createdAt: new Date().toISOString(),
    };
    const next = [created, ...reels];
    setReels(next);
    persist(STORAGE_KEYS.REELS, next);
    return { ok: true, message: "Food Reel published!" };
  };

  const likeReel = (reelId: string) => {
    const next = reels.map((r) => (r.id === reelId ? { ...r, likes: r.likes + 1 } : r));
    setReels(next);
    persist(STORAGE_KEYS.REELS, next);
  };

  const applyAsBlogger: StoreContextValue["applyAsBlogger"] = (payload) => {
    if (!currentUser || !can(currentUser, "blogger:apply")) {
      return { ok: false, message: "Sign in as a Consumer to apply for Verified Blogger status." };
    }
    const app: BloggerApplication = {
      id: `bapp-${Date.now()}`,
      userId: currentUser.id,
      userName: currentUser.name,
      userEmail: currentUser.email,
      handle: payload.handle.trim(),
      city: payload.city.trim(),
      bio: payload.bio.trim(),
      portfolioUrl: payload.portfolioUrl?.trim(),
      status: "pending",
      submittedAt: new Date().toISOString(),
    };
    const next = [app, ...bloggerApps];
    setBloggerApps(next);
    persist(STORAGE_KEYS.BLOGGERS, next);
    return { ok: true, message: "Application submitted for Admin review." };
  };

  // Admin Governance
  const resolveFssaiRequest = (reqId: string, approve: boolean, reason?: string): ActionResult => {
    if (!can(currentUser, "stall:verify_fssai")) return { ok: false, message: "Admin access required." };
    const req = fssaiRequests.find((r) => r.id === reqId);
    if (!req) return { ok: false, message: "Request not found." };
    const nextReqs = fssaiRequests.map((r) =>
      r.id === reqId
        ? {
            ...r,
            status: (approve ? "approved" : "rejected") as FssaiRequest["status"],
            rejectionReason: approve ? undefined : reason,
            reviewedBy: currentUser?.name,
            reviewedAt: new Date().toISOString(),
          }
        : r
    );
    setFssaiRequests(nextReqs);
    persist(STORAGE_KEYS.FSSAI, nextReqs);
    if (approve) {
      const nextStalls = stalls.map((s) =>
        s.id === req.stallId ? { ...s, fssai: req.licenseNo, fssaiVerified: true } : s
      );
      setStalls(nextStalls);
      persist(STORAGE_KEYS.STALLS, nextStalls);
    }
    appendAudit(
      currentUser,
      approve ? "FSSAI_APPROVED" : "FSSAI_REJECTED",
      req.stallId,
      `${approve ? "Approved" : "Rejected"} FSSAI #${req.licenseNo} for ${req.stallName}`
    );
    return { ok: true };
  };

  const resolveBloggerApp = (appId: string, approve: boolean): ActionResult => {
    if (!can(currentUser, "blogger:approve")) return { ok: false, message: "Admin access required." };
    const app = bloggerApps.find((a) => a.id === appId);
    if (!app) return { ok: false, message: "Application not found." };
    const nextApps = bloggerApps.map((a) =>
      a.id === appId
        ? {
            ...a,
            status: (approve ? "approved" : "rejected") as BloggerApplication["status"],
            reviewedBy: currentUser?.name,
            reviewedAt: new Date().toISOString(),
          }
        : a
    );
    setBloggerApps(nextApps);
    persist(STORAGE_KEYS.BLOGGERS, nextApps);
    if (approve) {
      const nextUsers = users.map((u) =>
        u.id === app.userId
          ? { ...u, role: "blogger" as UserRole, isVerifiedBlogger: true, handle: app.handle }
          : u
      );
      setUsers(nextUsers);
      persist(STORAGE_KEYS.USERS, nextUsers);
    }
    appendAudit(
      currentUser,
      approve ? "BLOGGER_APPROVED" : "BLOGGER_REJECTED",
      app.userId,
      `${approve ? "Approved" : "Rejected"} creator ${app.handle} (${app.userName})`
    );
    return { ok: true };
  };

  const resolveFlaggedReview = (flagId: string, removeReview: boolean): ActionResult => {
    if (!can(currentUser, "review:moderate")) return { ok: false, message: "Admin access required." };
    const flag = flaggedReviews.find((f) => f.id === flagId);
    if (!flag) return { ok: false, message: "Flag not found." };
    const nextFlags = flaggedReviews.map((f) =>
      f.id === flagId
        ? {
            ...f,
            status: (removeReview ? "removed" : "dismissed") as FlaggedReview["status"],
            resolvedBy: currentUser?.name,
            resolvedAt: new Date().toISOString(),
          }
        : f
    );
    setFlaggedReviews(nextFlags);
    persist(STORAGE_KEYS.FLAGS, nextFlags);
    if (removeReview) {
      const nextStalls = stalls.map((s) => {
        if (s.id !== flag.stallId) return s;
        const nextRevs = (s.reviews || []).map((r) =>
          r.id === flag.reviewId ? { ...r, isHidden: true } : r
        );
        return recalcStallRating(s, nextRevs);
      });
      setStalls(nextStalls);
      persist(STORAGE_KEYS.STALLS, nextStalls);
    }
    appendAudit(
      currentUser,
      removeReview ? "REVIEW_REMOVED" : "FLAG_DISMISSED",
      flag.reviewId,
      `${removeReview ? "Hid flagged review" : "Dismissed flag"} on ${flag.stallName}`
    );
    return { ok: true };
  };

  const toggleStallFeatured = (stallId: string): ActionResult => {
    if (!can(currentUser, "stall:feature")) return { ok: false, message: "Admin access required." };
    const next = stalls.map((s) =>
      s.id === stallId ? { ...s, isFeatured: !s.isFeatured } : s
    );
    setStalls(next);
    persist(STORAGE_KEYS.STALLS, next);
    return { ok: true };
  };

  const toggleStallSuspended = (stallId: string): ActionResult => {
    if (!can(currentUser, "stall:suspend")) return { ok: false, message: "Admin access required." };
    const target = stalls.find((s) => s.id === stallId);
    const next = stalls.map((s) =>
      s.id === stallId ? { ...s, isSuspended: !s.isSuspended } : s
    );
    setStalls(next);
    persist(STORAGE_KEYS.STALLS, next);
    appendAudit(
      currentUser,
      target?.isSuspended ? "STALL_RESTORED" : "STALL_SUSPENDED",
      stallId,
      `${target?.isSuspended ? "Restored" : "Suspended"} ${target?.name ?? stallId}`
    );
    return { ok: true };
  };

  const setUserStatus = (userId: string, status: UserStatus): ActionResult => {
    if (!can(currentUser, "admin:panel")) return { ok: false, message: "Admin access required." };
    const next = users.map((u) => (u.id === userId ? { ...u, status } : u));
    setUsers(next);
    persist(STORAGE_KEYS.USERS, next);
    appendAudit(currentUser, "USER_STATUS_CHANGED", userId, `Set user ${userId} status to ${status}`);
    return { ok: true };
  };

  const toggleFestivalActive = (festId: string): ActionResult => {
    if (!can(currentUser, "admin:panel")) return { ok: false, message: "Admin access required." };
    const next = festivals.map((f) => (f.id === festId ? { ...f, isActive: !f.isActive } : f));
    setFestivals(next);
    persist(STORAGE_KEYS.FESTIVALS, next);
    return { ok: true };
  };

  const addFestival = (fest: Omit<FestivalEvent, "id">): ActionResult => {
    if (!can(currentUser, "admin:panel")) return { ok: false, message: "Admin access required." };
    const created: FestivalEvent = { ...fest, id: `fest-${Date.now()}` };
    const next = [created, ...festivals];
    setFestivals(next);
    persist(STORAGE_KEYS.FESTIVALS, next);
    return { ok: true };
  };

  const toggleTrailRemoved = (trailId: string): ActionResult => {
    if (!can(currentUser, "trail:moderate")) return { ok: false, message: "Admin access required." };
    const next = trails.map((t) =>
      t.id === trailId
        ? { ...t, status: (t.status === "published" ? "removed" : "published") as FoodTrail["status"] }
        : t
    );
    setTrails(next);
    persist(STORAGE_KEYS.TRAILS, next);
    return { ok: true };
  };

  const toggleReelRemoved = (reelId: string): ActionResult => {
    if (!can(currentUser, "reel:moderate")) return { ok: false, message: "Admin access required." };
    const next = reels.map((r) =>
      r.id === reelId
        ? { ...r, status: (r.status === "published" ? "removed" : "published") as FoodReel["status"] }
        : r
    );
    setReels(next);
    persist(STORAGE_KEYS.REELS, next);
    return { ok: true };
  };

  const trackAnalytics = useCallback(
    (stallId: string, event: "menu_view" | "directions") => {
      setAnalytics((prev) => {
        const next = prev.map((a) => {
          if (a.stallId !== stallId) return a;
          return {
            ...a,
            menuViews: event === "menu_view" ? a.menuViews + 1 : a.menuViews,
            directionsRequested: event === "directions" ? a.directionsRequested + 1 : a.directionsRequested,
            lastUpdated: new Date().toISOString(),
          };
        });
        persist(STORAGE_KEYS.ANALYTICS, next);
        return next;
      });
    },
    [persist]
  );

  const exportAllJson = () =>
    JSON.stringify(
      {
        stalls,
        users: users.map(({ passwordHash: _pw, ...rest }) => rest),
        orders,
        trails,
        reels,
        fssaiRequests,
        bloggerApps,
        flaggedReviews,
        festivals,
        auditLogs,
        exportedAt: new Date().toISOString(),
      },
      null,
      2
    );

  const resetAllData = async () => {
    await AsyncStorage.multiRemove(Object.values(STORAGE_KEYS));
    setStalls(initialStalls);
    setUsers(initialDemoUsers);
    setCurrentUser(null);
    setBookmarks(["stall-01", "stall-03"]);
    setOrders(initialOrders);
    setAnalytics(makeInitialAnalytics());
    setUserLocation(initialLocationPresets[0]);
    setTrails(initialFoodTrails);
    setReels(initialFoodReels);
    setFssaiRequests(initialFssaiRequests);
    setBloggerApps(initialBloggerApplications);
    setFlaggedReviews(initialFlaggedReviews);
    setFestivals(initialFestivals);
    setAuditLogs(initialAuditLogs);
  };

  return (
    <StoreContext.Provider
      value={{
        hydrated,
        stalls,
        users,
        currentUser,
        bookmarks,
        orders,
        analytics,
        userLocation,
        locationPresets: initialLocationPresets,
        trails,
        reels,
        fssaiRequests,
        bloggerApps,
        flaggedReviews,
        festivals,
        auditLogs,
        login,
        register,
        resetPassword,
        logout,
        setLocation,
        toggleBookmark,
        placeOrder,
        cancelOwnOrder,
        addReview,
        updateReview,
        deleteReview,
        replyToReview,
        flagReview,
        toggleStallOpen,
        updateQueueStatus,
        updateStallProfile,
        addMenuItem,
        updateMenuItem,
        deleteMenuItem,
        toggleItemSoldOut,
        updateOrderStatus,
        submitFssaiRequest,
        publishTrail,
        saveTrail,
        publishReel,
        likeReel,
        applyAsBlogger,
        resolveFssaiRequest,
        resolveBloggerApp,
        resolveFlaggedReview,
        toggleStallFeatured,
        toggleStallSuspended,
        setUserStatus,
        toggleFestivalActive,
        addFestival,
        toggleTrailRemoved,
        toggleReelRemoved,
        trackAnalytics,
        exportAllJson,
        resetAllData,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
