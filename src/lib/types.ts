export type Lang = "en" | "hi";
export type ThemeMode = "light" | "dark";
export type UserRole = "customer" | "subadmin" | "owner";
export type MealSlotId = "dinner" | "lunch" | "breakfast";

export interface MealSlotConfig {
  id: MealSlotId;
  nameEn: string;
  nameHi: string;
  active: boolean;
  deliveryWindow: string;
  pickupWindow: string;
  skipCutoffTime: string; // HH:mm 24h e.g. "16:00"
  startCutoffTime: string; // HH:mm 24h e.g. "15:00"
}

export interface PackagingOption {
  id: string;
  nameEn: string;
  nameHi: string;
  depositAmount: number;
  forSubscriptionsOnly: boolean;
  active: boolean;
}

export interface AppSettings {
  businessNameEn: string;
  businessNameHi: string;
  ownerName: string;
  ownerNameHi: string;
  addressEn: string;
  addressHi: string;
  supportPhone: string;
  supportWhatsapp: string;
  supportVisible: boolean;
  contactBeforeOrderingEnabled?: boolean;
  upiId: string;
  upiPayeeName: string;
  upiQrImage: string | null;
  defaultTheme: ThemeMode;
  darkModeEnabled: boolean;
  mealSlots: MealSlotConfig[];
  sundayMode: "regular" | "off" | "special";
  cancelWindowMinutes: number;
  flatDeliveryFee: number;
  freeDeliveryMinOrder: number;
  deliveryRadiusKm: number;
  packagingOptions: PackagingOption[];
  googleMapsApiKey: string;
  smsApiKey: string;
  storeCoords: { lat: number; lng: number };
}

export interface Category {
  id: string;
  nameEn: string;
  nameHi: string;
  sortOrder: number;
  active: boolean;
}

export type DishBadge =
  | "todays_special"
  | "popular"
  | "recommended_addon"
  | "festival_special"
  | "sunday_special";

export interface MenuItem {
  id: string;
  categoryId: string;
  nameEn: string;
  nameHi: string;
  descriptionEn: string;
  descriptionHi: string;
  price: number;
  image: string;
  badges: DishBadge[];
  available: boolean;
  isAddon: boolean;
  mealSlot: MealSlotId | "all";
}

export interface SubscriptionPlan {
  id: string;
  nameEn: string;
  nameHi: string;
  tier: "daily" | "weekly" | "monthly" | "yearly";
  mealSlots: MealSlotId[];
  durationDays: number;
  includedMeals: number;
  maxValidityDays: number;
  price: number;
  twoMealSkipRule: "one_day" | "two_credits";
  featuresEn: string[];
  featuresHi: string[];
  popular: boolean;
  active: boolean;
  sundaySpecialIncluded: boolean;
}

export interface Address {
  id: string;
  label: string;
  fullAddress: string;
  landmark: string;
  lat: number;
  lng: number;
  isDefault: boolean;
}

export interface User {
  id: string;
  mobile: string;
  name: string;
  email?: string;
  role: UserRole;
  username?: string;
  password?: string;
  addresses: Address[];
  dabbasInHand: number;
  createdAt: string;
}

export interface SkippedMealRecord {
  date: string; // YYYY-MM-DD
  mealSlot: MealSlotId;
  reason?: string;
  skippedAt: string;
}

export interface CustomerSubscription {
  id: string;
  userId: string;
  customerName: string;
  customerMobile: string;
  planId: string;
  planNameEn: string;
  planNameHi: string;
  mealSlots: MealSlotId[];
  totalMeals: number;
  remainingMeals: number;
  usedMeals: number;
  startDate: string; // YYYY-MM-DD
  currentEndDate: string; // YYYY-MM-DD
  maxValidUntil: string; // YYYY-MM-DD
  skippedDates: SkippedMealRecord[];
  holidayExtendedDays: number;
  manualExtendedDays: number;
  fulfilment: "delivery" | "pickup";
  packagingId: string;
  address: Address | null;
  status: "pending_upi" | "active" | "paused" | "expired" | "rejected";
  upiUtr: string;
  paymentScreenshot: string;
  amountPaid: number;
  couponCode: string | null;
  createdAt: string;
}

export interface OrderItem {
  menuItemId: string;
  nameEn: string;
  nameHi: string;
  price: number;
  quantity: number;
  image: string;
}

export type OrderStatus =
  | "pending_upi"
  | "confirmed"
  | "preparing"
  | "out_for_delivery"
  | "delivered"
  | "cancelled"
  | "rejected";

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  customerMobile: string;
  type: "onetime" | "addon";
  linkedSubscriptionId: string | null;
  scheduledDate: string; // YYYY-MM-DD
  items: OrderItem[];
  subtotal: number;
  discount: number;
  deliveryFee: number;
  dabbaDeposit: number;
  total: number;
  couponCode: string | null;
  fulfilment: "delivery" | "pickup";
  packagingId: string;
  address: Address | null;
  paymentStatus: "pending_upi" | "approved" | "rejected";
  upiUtr: string;
  paymentScreenshot: string;
  status: OrderStatus;
  cancelReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Coupon {
  id: string;
  code: string;
  titleEn: string;
  titleHi: string;
  discountType: "percent" | "flat";
  value: number;
  minOrder: number;
  startDate: string;
  endDate: string;
  usageLimit: number;
  usedCount: number;
  tag: "regular" | "sunday_special" | "festival_special";
  active: boolean;
}

export interface KitchenHoliday {
  id: string;
  date: string; // YYYY-MM-DD
  reasonEn: string;
  reasonHi: string;
  createdAt: string;
  extendedCount: number;
}

export interface Review {
  id: string;
  userId: string;
  customerName: string;
  rating: number;
  comment: string;
  orderOrSubLabel: string;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  userId: string; // "all" | userId
  titleEn: string;
  titleHi: string;
  messageEn: string;
  messageHi: string;
  type: "order" | "upi" | "subscription" | "holiday" | "info";
  read: boolean;
  createdAt: string;
}

export interface SmsLog {
  id: string;
  mobile: string;
  message: string;
  purpose: "otp" | "order_status" | "upi" | "holiday";
  status: "demo_queued" | "sent";
  createdAt: string;
}

export interface DabbaLog {
  id: string;
  userId: string;
  customerName: string;
  customerMobile: string;
  action: "issued" | "collected";
  count: number;
  byStaff: string;
  note: string;
  createdAt: string;
}

export interface WeeklyDayMenu {
  day: "monday" | "tuesday" | "wednesday" | "thursday" | "friday" | "saturday" | "sunday";
  dayEn: string;
  dayHi: string;
  dishesEn: string;
  dishesHi: string;
  notesEn: string;
  notesHi: string;
  images: string[];
}

export interface CustomerDishRequest {
  id: string;
  customerName: string;
  customerMobile: string;
  preferredDay: string;
  dishRequest: string;
  status: "new" | "planned" | "completed";
  createdAt: string;
}

export interface Database {
  settings: AppSettings;
  categories: Category[];
  menuItems: MenuItem[];
  plans: SubscriptionPlan[];
  weeklyMenu: WeeklyDayMenu[];
  dishRequests: CustomerDishRequest[];
  users: User[];
  subscriptions: CustomerSubscription[];
  orders: Order[];
  coupons: Coupon[];
  holidays: KitchenHoliday[];
  reviews: Review[];
  notifications: AppNotification[];
  smsLogs: SmsLog[];
  dabbaLogs: DabbaLog[];
  lastUpdated: string;
}
