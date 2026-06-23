export type ShippingSettings = {
  default_weight_grams: number;
  volumetric_divisor: number;
};

export type UpdateShippingSettingsInput = {
  default_weight_grams: number;
  volumetric_divisor: number;
};

export type ShippingRate = {
  id: string;
  shipping_zone_id: string;
  name: string;
  rate_in_cents: string;
  min_order_in_cents: string | null;
  max_order_in_cents: string | null;
  min_weight_grams: number | null;
  max_weight_grams: number | null;
  is_active: boolean;
};

export type ShippingZone = {
  id: string;
  merchant_id: string;
  country_id: string;
  country_name: string;
  country_iso_code: string;
  name: string;
  is_active: boolean;
  rates: ShippingRate[];
};

export type ListShippingZonesResponse = {
  zones: ShippingZone[];
};

export type UpsertShippingZoneInput = {
  country_id: string;
  name: string;
  is_active?: boolean;
};

export type UpsertShippingRateInput = {
  name: string;
  rate_in_cents: string;
  min_order_in_cents?: string | null;
  max_order_in_cents?: string | null;
  min_weight_grams?: number | null;
  max_weight_grams?: number | null;
  is_active?: boolean;
};

export type PackageProfile = {
  id: string;
  merchant_id: string;
  name: string;
  max_weight_grams: number;
  length_mm: number | null;
  width_mm: number | null;
  height_mm: number | null;
  sort_order: number;
  is_active: boolean;
};

export type ListPackageProfilesResponse = {
  profiles: PackageProfile[];
};

export type UpsertPackageProfileInput = {
  name: string;
  max_weight_grams: number;
  length_mm?: number | null;
  width_mm?: number | null;
  height_mm?: number | null;
  sort_order?: number;
  is_active?: boolean;
};
