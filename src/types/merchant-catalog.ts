export type CatalogProductStatus = 'draft' | 'active' | 'archived';

export type CatalogCurrency = {
  id: string;
  singular_name: string;
  plural_name: string;
  iso_code: string;
  created_at: string;
  updated_at: string;
};

export type CatalogCurrenciesResponse = {
  currencies: CatalogCurrency[];
};

export type CategoryImageUrls = {
  thumb: string;
  card: string;
  product: string;
  zoom: string;
};

export type CatalogCategory = {
  id: string;
  merchant_id: string;
  parent_id: string | null;
  name: string;
  slug: string;
  description: string | null;
  sort_order: number;
  is_active: boolean;
  cloudflare_image_id?: string | null;
  image_url?: string | null;
  image_urls?: CategoryImageUrls | null;
  created_at: string;
  updated_at: string;
  direct_stock_quantity?: number;
  total_stock_quantity?: number;
  direct_warehouse_stock_quantity?: number;
  total_warehouse_stock_quantity?: number;
};

export type CatalogCategoriesResponse = {
  categories: CatalogCategory[];
};

export type CatalogCategoryDirectUploadItem = {
  client_reference: string;
  category_id: string;
  cloudflare_image_id: string;
  upload_url: string;
  image_url: string;
  image_urls: CategoryImageUrls;
};

export type CatalogCategoryDirectUploadsResponse = {
  uploads: CatalogCategoryDirectUploadItem[];
};

export type CatalogCategoryImagesBulkResponse = {
  categories?: CatalogCategory[];
};

export type CatalogProductVariant = {
  id: string;
  product_id: string;
  merchant_id: string;
  sku: string;
  name: string | null;
  price_in_cents: string;
  compare_at_price_in_cents: string | null;
  currency_id: string;
  stock_quantity: number;
  pending_quantity?: number;
  sold_quantity?: number;
  warehouse_stock_quantity?: number;
  in_stock?: boolean;
  track_inventory: boolean;
  weight_grams: number | null;
  length_mm?: number | null;
  width_mm?: number | null;
  height_mm?: number | null;
  options: Record<string, unknown> | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type ProductImageUrls = {
  thumb: string;
  card: string;
  product: string;
  zoom: string;
};

export type CatalogProductImage = {
  id: string;
  product_id: string;
  variant_id: string | null;
  cloudflare_image_id: string;
  url: string;
  urls: ProductImageUrls;
  alt_text: string | null;
  sort_order: number;
  is_primary: boolean;
};

export type CatalogProduct = {
  id: string;
  merchant_id: string;
  category_id: string | null;
  name: string;
  slug: string;
  description: string | null;
  status: CatalogProductStatus;
  currency_id: string;
  metadata: Record<string, unknown> | null;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  stock_quantity?: number;
  pending_quantity?: number;
  sold_quantity?: number;
  in_stock?: boolean;
  variants?: CatalogProductVariant[];
  images?: CatalogProductImage[];
};

export type CatalogProductsListResponse = {
  items: CatalogProduct[];
  total: number;
  page: number;
  limit: number;
};

export type CatalogBulkDeleteResponse = {
  deleted_count: number;
};

export type CatalogVariantsBulkResponse = {
  variants: CatalogProductVariant[];
};

export type CatalogImagesBulkResponse = {
  images: CatalogProductImage[];
};

export type CatalogProductDirectUploadItem = {
  client_reference: string;
  product_id: string;
  cloudflare_image_id: string;
  upload_url: string;
  url: string;
  urls: ProductImageUrls;
};

export type CatalogProductDirectUploadsResponse = {
  uploads: CatalogProductDirectUploadItem[];
};

export type CatalogInventoryAdjustResponse = {
  adjusted_count: number;
};
