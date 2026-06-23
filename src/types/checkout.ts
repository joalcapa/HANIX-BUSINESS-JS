export type WompiWidgetCheckoutPayload = {
  provider: 'wompi';
  mode: 'widget';
  public_key: string;
  reference: string;
  amount_in_cents: string;
  currency: string;
  integrity_signature: string;
  redirect_url?: string;
};

export type WompiPaymentLinkCheckoutPayload = {
  provider: 'wompi';
  mode: 'payment_link';
  payment_link_id: string;
  checkout_url: string;
  reference: string;
  amount_in_cents: string;
  currency: string;
};

export type PaymentCheckoutPayload =
  | WompiWidgetCheckoutPayload
  | WompiPaymentLinkCheckoutPayload;

export type PaymentAttemptWithCheckout = {
  attempt: import('./payment-order.js').PaymentAttempt;
  checkout: PaymentCheckoutPayload;
};

export type BusinessCheckoutPspMethodField = {
  field_key: string;
  label: string;
  kind: string;
  is_required: boolean;
  description: string | null;
  display_order: number;
  options: unknown[] | null;
  validation: unknown | null;
  default_value: string | null;
};

export type BusinessCheckoutPspMethod = {
  id: string;
  psp_method_id: string;
  payment_method_name: string;
  country_iso: string;
  currency_iso: string;
  required_fields: BusinessCheckoutPspMethodField[];
};

export type BusinessCheckoutPspMethodGroup = {
  psp_id: string;
  psp_name: string;
  methods: BusinessCheckoutPspMethod[];
};

export type ListBusinessCheckoutPspMethodsResponse = {
  payment_methods: BusinessCheckoutPspMethodGroup[];
  psp_checkout_context: Record<string, unknown>;
  wompi_legal_documents: Record<string, unknown> | null;
};

/** Vista enriquecida de orden de pago para UI de checkout. */
export type BusinessPaymentOrderCheckout = Record<string, unknown>;
