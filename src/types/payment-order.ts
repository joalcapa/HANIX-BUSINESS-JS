export type PaymentOrderStatus =
  | 'pending'
  | 'processing'
  | 'paid'
  | 'expired'
  | 'cancelled';

export type PaymentAttemptStatus =
  | 'initiated'
  | 'processing'
  | 'succeeded'
  | 'failed'
  | 'expired'
  | 'abandoned';

export type PaymentOrder = {
  id: string;
  merchant_id: string;
  merchant_reference: string;
  public_token: string;
  status: PaymentOrderStatus;
  amount_in_cents: string;
  currency_id: string;
  country_id: string;
  description: string | null;
  customer_email: string | null;
  success_url: string | null;
  cancel_url: string | null;
  expires_at: string | null;
  paid_attempt_id: string | null;
  paid_at: string | null;
  cancelled_at: string | null;
  metadata: Record<string, unknown> | null;
  payment_url: string;
  created_at: string;
  updated_at: string;
};

export type PaymentAttempt = {
  id: string;
  payment_order_id: string;
  merchant_psp_method_id: string;
  status: PaymentAttemptStatus;
  amount_in_cents: string;
  psp_reference: string;
  psp_transaction_id: string | null;
  psp_status: string | null;
  failure_code: string | null;
  failure_message: string | null;
  initiated_at: string;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
};

export type Paginated<T> = {
  items: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
  };
};
