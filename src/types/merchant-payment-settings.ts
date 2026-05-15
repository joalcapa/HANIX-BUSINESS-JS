export type MerchantPspMethod = {
  id: string;
  pspMethodId: string;
  paymentMethodName: string;
  countryId: string;
  countryIsoCode: string;
  currencyId: string;
  currencyIsoCode: string;
  isActive: boolean;
};

export type MerchantPspGroup = {
  pspId: string;
  pspName: string;
  methods: MerchantPspMethod[];
  credentials: Record<string, string> | null;
};
