import type {
  PaymentAttemptStatus,
  PaymentOrderStatus,
} from './payment-order.js';

export type CreatePaymentOrderInput = {
  merchant_reference: string;
  amount_in_cents: number;
  currency_id: string;
  country_id: string;
  description?: string;
  customer_email?: string;
  success_url?: string;
  cancel_url?: string;
  expires_at?: string;
  metadata?: Record<string, unknown>;
};

export type ListPaymentOrdersParams = {
  status?: PaymentOrderStatus;
  merchant_reference?: string;
  currency_id?: string;
  country_id?: string;
  created_from?: string;
  created_to?: string;
  expires_from?: string;
  expires_to?: string;
  page?: number;
  limit?: number;
  sort?: 'created_at_asc' | 'created_at_desc';
};

export type CreatePaymentAttemptInput = {
  merchant_psp_method_id: string;
};

export type ListPaymentOrderAttemptsParams = {
  status?: PaymentAttemptStatus;
  page?: number;
  limit?: number;
  sort?: 'created_at_asc' | 'created_at_desc';
};
