export type InquiryType = "quote" | "custom" | "showroom" | "trade";
export type InquiryStatus = "new" | "reviewed" | "quoted" | "archived";

export interface Category {
  id: number;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  image_url: string;
  sort_order: number;
  product_count?: number;
}

export interface Product {
  id: number;
  sku: string;
  slug: string;
  category_id: number;
  category_name?: string;
  category_slug?: string;
  name: string;
  subtitle: string;
  description: string;
  timber_species: string;
  finish_options: string[];
  dimensions_cm: string;
  price_inr: number;
  compare_at_inr: number | null;
  lead_time_weeks: number;
  in_stock: boolean;
  is_featured: boolean;
  is_customizable: boolean;
  image_url: string;
  gallery_urls: string[];
  care_notes: string;
  created_at: string;
  updated_at: string;
}

export interface Inquiry {
  id: number;
  reference_code: string;
  inquiry_type: InquiryType;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  city: string;
  product_id: number | null;
  product_name: string | null;
  preferred_timber: string | null;
  preferred_finish: string | null;
  dimensions_note: string | null;
  budget_band: string | null;
  quantity: number;
  message: string;
  status: InquiryStatus;
  created_at: string;
}

export interface QuoteShortlistItem {
  productId: number;
  sku: string;
  slug: string;
  name: string;
  priceInr: number;
  timber: string;
  finish: string;
  quantity: number;
  imageUrl: string;
}

export type PaymentMethod = "upi" | "card" | "cod_advance";
export type PaymentStatus = "pending" | "advance_paid" | "paid" | "failed";
export type OrderStatus =
  | "awaiting_payment"
  | "confirmed"
  | "in_workshop"
  | "dispatched"
  | "delivered"
  | "cancelled";

export interface OrderItem {
  productId: number;
  sku: string;
  slug: string;
  name: string;
  timber: string;
  finish: string;
  quantity: number;
  unitPriceInr: number;
  lineTotalInr: number;
  imageUrl: string;
}

export interface OrderRecord {
  id: number;
  order_number: string;
  user_id: number | null;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_address: string;
  city: string;
  pincode: string;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  order_status: OrderStatus;
  subtotal_inr: number;
  gst_inr: number;
  total_inr: number;
  advance_required_inr: number;
  advance_paid_inr: number;
  balance_due_inr: number;
  idempotency_key: string;
  items: OrderItem[];
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface PaymentTransactionRecord {
  id: number;
  order_id: number;
  gateway: string;
  gateway_order_id: string;
  gateway_payment_id: string | null;
  idempotency_key: string;
  method: "upi" | "card";
  amount_inr: number;
  is_advance: boolean;
  status: "created" | "captured" | "failed";
  failure_reason: string | null;
  webhook_verified: boolean;
  created_at: string;
}

export type BranchVerificationStatus = "pending" | "approved" | "rejected";

export interface BranchRecord {
  id: number;
  slug: string;
  branch_type: "primary" | "secondary";
  name: string;
  address: string;
  city: string;
  landmark: string;
  phone: string;
  whatsapp_digits: string;
  business_hours: string;
  map_url: string;
  latitude: string;
  longitude: string;
  manager_name: string;
  manager_phone: string;
  verification_status: BranchVerificationStatus;
  verification_notes: string;
  verified_by_user_id: number | null;
  verified_at: string | null;
  updated_at: string;
}

export interface BusinessSettingsRecord {
  founder_name: string;
  manager_name: string;
  gstin: string;
  support_email: string;
  payment_policy: string;
  warranty_policy: string;
}

export interface AuditLogRecord {
  id: number;
  actor_user_id: number | null;
  actor_name: string;
  actor_role: string;
  entity_type: string;
  entity_id: string;
  action: string;
  previous_value: string | null;
  new_value: string | null;
  reason: string | null;
  created_at: string;
}

export type AppointmentServiceType =
  | "showroom_visit"
  | "home_measurement"
  | "video_consultation";

export type AppointmentStatus = "pending" | "confirmed" | "completed" | "cancelled";

export interface AppointmentRecord {
  id: number;
  reference_code: string;
  branch_slug: string;
  service_type: AppointmentServiceType;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  locality: string;
  preferred_date: string;
  preferred_slot: string;
  notes: string;
  status: AppointmentStatus;
  assigned_staff: string;
  created_at: string;
  updated_at: string;
}

export interface TestimonialRecord {
  id: number;
  customer_name: string;
  locality: string;
  project_type: string;
  rating: number;
  quote: string;
  branch_slug: string;
  is_featured: boolean;
  created_at: string;
}

export interface OrderEventRecord {
  id: number;
  order_id: number;
  status: string;
  title: string;
  notes: string;
  actor_name: string;
  created_at: string;
}
