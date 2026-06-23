export type QuoteCartLineInput = {
  variant_id: string;
  quantity: number;
};

export type QuoteBusinessCartInput = {
  items: QuoteCartLineInput[];
  country_id?: string;
  shipping_in_cents?: string;
  tax_in_cents?: string;
  discount_in_cents?: string;
};

export type QuoteCartItem = {
  variant_id: string;
  product_id: string;
  product_name: string;
  variant_name: string | null;
  sku: string;
  quantity: number;
  unit_price_in_cents: string;
  line_total_in_cents: string;
};

export type QuoteBusinessCartResponse = {
  currency_id: string;
  subtotal_in_cents: string;
  discount_in_cents: string;
  shipping_in_cents: string;
  tax_in_cents: string;
  total_in_cents: string;
  estimated_delivery_time: string | null;
  cart_checkout_mode: string;
  checkout_whatsapp_number: string | null;
  shipping_rate_id: string | null;
  shipping_rate_name: string | null;
  billable_weight_grams: number | null;
  package_profile_id: string | null;
  package_profile_name: string | null;
  free_shipping_remaining_in_cents: string | null;
  shipping_unavailable_reason: string | null;
  items: QuoteCartItem[];
};

export type CreateBusinessSalesOrderInput = {
  id: string;
  items: QuoteCartLineInput[];
  customer_email: string;
  shipping_address: Record<string, unknown>;
  billing_address?: Record<string, unknown> | null;
  metadata?: Record<string, unknown>;
};

export type SalesOrderAddress = {
  country_id: string;
  country_name?: string;
  country_iso_code?: string;
  line1: string;
  line2?: string | null;
  city: string;
  state?: string | null;
  postal_code: string;
  phone?: string | null;
};

export type SalesOrderItem = {
  id: string;
  variant_id: string | null;
  product_name: string;
  variant_name: string | null;
  sku: string;
  quantity: number;
  unit_price_in_cents: string;
  line_total_in_cents: string;
};

export type SalesOrderPaymentOrderSummary = {
  id: string;
  status: string;
  expires_at: string | null;
  is_expired: boolean;
};

export type BusinessSalesOrder = {
  id: string;
  merchant_id: string;
  payment_order_id: string | null;
  order_number: string;
  status: string;
  currency_id: string;
  subtotal_in_cents: string;
  discount_in_cents: string;
  shipping_in_cents: string;
  tax_in_cents: string;
  total_in_cents: string;
  customer_email: string;
  shipping_address: SalesOrderAddress;
  billing_address: SalesOrderAddress | null;
  paid_at: string | null;
  cancelled_at: string | null;
  estimated_delivery_time: string | null;
  tracking_number: string | null;
  tracking_url: string | null;
  shipped_photo_url: string | null;
  shipped_photo_cloudflare_image_id: string | null;
  preparing_at: string | null;
  shipped_at: string | null;
  fulfilled_at: string | null;
  refunded_at: string | null;
  created_at: string;
  updated_at: string;
  items: SalesOrderItem[];
  payment_order: SalesOrderPaymentOrderSummary | null;
};

export type ListBusinessSalesOrdersParams = {
  status?: string;
  search?: string;
  created_from?: string;
  created_to?: string;
  paid_from?: string;
  paid_to?: string;
  cancelled_from?: string;
  cancelled_to?: string;
  updated_from?: string;
  updated_to?: string;
  page?: number | string;
  limit?: number | string;
};

export type ListBusinessSalesOrdersResponse = {
  items: BusinessSalesOrder[];
  page: number;
  limit: number;
  total: number;
  total_pages: number;
};

export type PayBusinessSalesOrderInput = {
  success_url?: string;
  cancel_url?: string;
};

export type PayBusinessSalesOrderResponse = {
  sales_order_id: string;
  order_number: string;
  payment_order_id: string;
  payment_url: string;
};

export type SalesOrderTrackingStep = {
  key: string;
  label: string;
  completed: boolean;
  completed_at: string | null;
};

export type BusinessSalesOrderTracking = {
  sales_order_id: string;
  order_number: string;
  status: string;
  tracking_number: string | null;
  tracking_url: string | null;
  shipped_photo_url: string | null;
  estimated_delivery_time: string | null;
  steps: SalesOrderTrackingStep[];
};

export type ChangeBusinessSalesOrderFulfillmentInput = {
  status: string;
  tracking_number?: string;
  tracking_url?: string;
  shipped_photo_url?: string;
  shipped_photo_cloudflare_image_id?: string;
};

export type BusinessCountry = {
  id: string;
  name: string;
  iso_code: string;
  is_active: boolean;
};

export type ListBusinessCountriesResponse = {
  countries: BusinessCountry[];
};

export type BusinessCurrency = {
  id: string;
  name: string;
  iso_code: string;
  symbol: string;
  decimal_places: number;
};

export type ListBusinessCurrenciesResponse = {
  currencies: BusinessCurrency[];
};

export type BusinessStoreSettings = {
  cart_checkout_mode: string;
  checkout_whatsapp_number: string | null;
  payment_link_expiration_hours: number | null;
  logo_url: string | null;
  favicon_url: string | null;
  [key: string]: unknown;
};

export type BusinessWebhookSettings = {
  webhook_url: string | null;
};

export type UpdateBusinessWebhookSettingsInput = {
  webhook_url: string | null;
};
