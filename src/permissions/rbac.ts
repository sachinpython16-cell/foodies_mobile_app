import { User, UserRole, Stall, Order, Review, FoodTrail, FoodReel } from "../types";

export type PermissionAction =
  | "stall:create"
  | "stall:edit"
  | "stall:toggle_open"
  | "stall:update_queue"
  | "stall:update_gps"
  | "stall:verify_fssai"
  | "stall:suspend"
  | "stall:feature"
  | "menu:manage"
  | "menu:toggle_sold_out"
  | "order:place"
  | "order:view_own"
  | "order:view_stall"
  | "order:manage_stall"
  | "order:cancel_own"
  | "bookmark:toggle"
  | "review:write"
  | "review:reply"
  | "review:flag"
  | "review:moderate"
  | "reel:publish"
  | "reel:moderate"
  | "trail:publish"
  | "trail:moderate"
  | "blogger:apply"
  | "blogger:approve"
  | "analytics:stall"
  | "analytics:creator"
  | "analytics:platform"
  | "admin:panel"
  | "producer:panel"
  | "blogger:panel";

export interface PermissionResource {
  stallId?: string;
  stall?: Stall;
  order?: Order;
  review?: Review;
  trail?: FoodTrail;
  reel?: FoodReel;
}

export function can(
  user: User | null | undefined,
  action: PermissionAction,
  resource?: PermissionResource
): boolean {
  if (!user) return false;
  if (user.status === "banned" || user.status === "suspended") return false;

  const role: UserRole = user.role;
  const targetStallId = resource?.stallId ?? resource?.stall?.id;

  switch (action) {
    case "producer:panel":
      return role === "producer" || role === "admin";
    case "blogger:panel":
      return role === "blogger" || role === "admin";
    case "admin:panel":
      return role === "admin";

    case "stall:create":
      return role === "producer" || role === "admin";
    case "stall:edit":
    case "stall:update_gps":
    case "stall:toggle_open":
      return (
        role === "admin" ||
        (role === "producer" && (!targetStallId || user.stallId === targetStallId))
      );
    case "stall:update_queue":
      return role === "producer" && (!targetStallId || user.stallId === targetStallId);
    case "stall:verify_fssai":
    case "stall:suspend":
    case "stall:feature":
      return role === "admin";

    case "menu:manage":
      return (
        role === "admin" ||
        (role === "producer" && (!targetStallId || user.stallId === targetStallId))
      );
    case "menu:toggle_sold_out":
      return role === "producer" && (!targetStallId || user.stallId === targetStallId);

    case "order:place":
      return role === "consumer" || role === "blogger";
    case "order:view_own":
      return role === "consumer" || role === "blogger" || role === "admin";
    case "order:view_stall":
    case "order:manage_stall":
      return (
        role === "admin" ||
        (role === "producer" && (!targetStallId || user.stallId === targetStallId))
      );
    case "order:cancel_own": {
      if (role === "admin") return true;
      if (role !== "consumer" && role !== "blogger") return false;
      if (!resource?.order) return true;
      const isOwner = !resource.order.userId || resource.order.userId === user.id;
      return isOwner && resource.order.status === "pending";
    }

    case "bookmark:toggle":
      return role === "consumer" || role === "producer" || role === "blogger" || role === "admin";
    case "review:write":
      return role === "consumer" || role === "blogger";
    case "review:reply":
      return (
        role === "admin" ||
        (role === "producer" && (!targetStallId || user.stallId === targetStallId))
      );
    case "review:flag":
      return role === "consumer" || role === "producer" || role === "blogger" || role === "admin";
    case "review:moderate":
      return role === "admin";

    case "reel:publish":
      return (
        role === "blogger" ||
        role === "admin" ||
        (role === "producer" && (!targetStallId || user.stallId === targetStallId))
      );
    case "reel:moderate":
      return role === "admin";
    case "trail:publish":
      return role === "blogger" || role === "admin";
    case "trail:moderate":
      return role === "admin";
    case "blogger:apply":
      return role === "consumer";
    case "blogger:approve":
      return role === "admin";

    case "analytics:stall":
      return (
        role === "admin" ||
        (role === "producer" && (!targetStallId || user.stallId === targetStallId))
      );
    case "analytics:creator":
      return role === "blogger" || role === "admin";
    case "analytics:platform":
      return role === "admin";

    default:
      return false;
  }
}

export const ROLE_META: Record<
  UserRole,
  { label: string; shortLabel: string; description: string }
> = {
  consumer: {
    label: "Food Explorer (Consumer)",
    shortLabel: "Consumer",
    description: "Discover nearby stalls, bookmark favorites, review dishes, and pre-book festival pickups.",
  },
  producer: {
    label: "Stall Owner (Producer)",
    shortLabel: "Producer",
    description: "Manage your own stall live open/queue status, GPS pin, menu, and advance pickup orders.",
  },
  blogger: {
    label: "Verified Food Blogger",
    shortLabel: "Blogger",
    description: "Publish food reels, curate multi-stop Food Trails, and post Verified Creator reviews.",
  },
  admin: {
    label: "Platform Admin",
    shortLabel: "Admin",
    description: "Verify FSSAI licenses, approve bloggers, moderate reviews, manage festivals, and inspect audit logs.",
  },
};
