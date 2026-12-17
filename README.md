# FoodiesLand — React Native (Expo) Mobile Frontend

Complete mobile application for **FoodiesLand**, matching the web frontend's exact Light & Dark theme colors (`#F6FAF7`, `#FFFFFF`, `#ECF5EE`, `#16A34A`, etc.), food images (`foodies-promo.jpg` + curated street food photos), seed dataset (all 10 stalls, menus, dish-linked reviews, Food Trails, Reels, Orders, FSSAI requests, Festivals, and Audit Logs), AsyncStorage persistence, pagination, Consumer Dish Ratings & Feedback, and RBAC portals.

---

## 1. Prerequisites
- **Node.js** 18+ (recommended Node 20+)
- **npm** 9+
- For physical device testing: **Expo Go** app (Android Play Store / iOS App Store)
- For emulators: **Android Studio** (Android Emulator) or **Xcode** (iOS Simulator on macOS)

---

## 2. Install Dependencies
```bash
cd mobile_frontend
npm install
```

*(On Windows PowerShell if execution policy blocks `npm`, run `npm.cmd install`)*

---

## 3. Commands for All Operations

### Start Development Server (QR Code for Expo Go)
```bash
cd mobile_frontend
npx expo start
```

### Start With Cleared Metro Bundler Cache
```bash
npx expo start --clear
```

### Start Tunnel Mode (When device & PC are on different Wi-Fi networks)
```bash
npx expo start --tunnel
```

### Run on Android Emulator / Connected Device
```bash
npm run android
# or
npx expo start --android
```

### Run on iOS Simulator (macOS only)
```bash
npm run ios
# or
npx expo start --ios
```

### Run in Web Browser (Expo Web Preview)
```bash
npm run web
# or
npx expo start --web
```

### Run TypeScript Typecheck
```bash
npx tsc --noEmit
```

---

## 4. Demo Accounts & Role Workflows

Inside the app tap **Sign In** (top-right):

| Role | Email | Password | Portal Capabilities |
|---|---|---|---|
| **Consumer** | `xyz@gmail.com` | `12345` | Discover stalls, view dish ratings & feedback, bookmark stalls, pre-book pickup tokens, cancel pending orders, submit food ratings, apply as Blogger |
| **Stall Owner (Producer)** | `xyz@gmail.com` | `12345` | **Vendor Studio**: Toggle live Open/Closed & Queue wait time, Add/Edit/Delete dishes, Mark Sold Out, manage Pickup Orders (`Pending -> Confirmed -> Ready -> Collected`), reply to customer reviews, update GPS pin & submit FSSAI verification |
| **Food Blogger** | `xyz@gmail.com` | `12345` | **Blogger Studio**: Publish multi-stop Food Trails, publish Creator Food Reels, inspect creator reach metrics, write Verified Creator reviews |
| **Platform Admin** | `admin@foodiesland.in` | `12345` | **Admin Console**: Approve/Reject FSSAI requests, Approve/Reject Blogger applications, Moderate flagged reviews, Feature/Suspend stalls, Suspend/Activate users, Toggle Festivals, Export JSON snapshot & Reset data |

> Note: Select **Consumer**, **Stall Owner**, or **Food Blogger** in the Sign In modal when logging in with `xyz@gmail.com` / `12345`. Admin signs in directly via `admin@foodiesland.in` / `12345`.

---

## 5. Folder Structure
- `App.tsx` — Root SafeArea, Theme/Store providers, Consumer tab navigation, Studio workspaces, and shared modals
- `assets/images/foodies-promo.jpg` — Shared promotional food artwork used in Promo Splash, Auth, and Pre-Booking modals
- `src/theme/colors.ts` — Exact Light & Dark Mode color palette from `app/globals.css`
- `src/types/index.ts` — Shared TypeScript interfaces matching the web platform
- `src/data/seedData.ts` — Exact stalls, menus, dish reviews, trails, reels, orders, and governance queues
- `src/context/StoreContext.tsx` — AsyncStorage-persisted state engine with full RBAC enforcement
- `src/context/ThemeContext.tsx` — Light/Dark theme persistence
- `src/permissions/rbac.ts` — Role-Based Access Control policy matrix (`can()`)
- `src/components/` — `BrandLogo`, `PaginationControls`, `StallCard`, `DishCard`, `RatingSummaryCard`, `ReviewList`, `ReviewForm`, `PromoSplashModal`, `AuthModal`, `LocationModal`, `FeedbackModal`, `PreBookingModal`, `DirectionsModal`, `DishFormModal`
- `src/screens/` — `HomeScreen`, `DiscoverScreen`, `StallDetailScreen`, `SavedScreen`, `BookingsScreen`, `TrailsScreen`, `ProducerScreen`, `BloggerScreen`, `AdminScreen`
