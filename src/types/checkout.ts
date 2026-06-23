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
