import type { CatalogProductStatus } from './merchant-catalog.js';

export type UpsertCatalogCategoryInput = {
  id: string;
  parentId?: string | null;
  name: string;
  slug?: string;
  description?: string | null;
  sortOrder?: number;
  isActive?: boolean;
};

export type CatalogCategoryDirectUploadRequestItem = {
  clientReference: string;
  categoryId: string;
};

export type RegisterCatalogCategoryImageInput = {
  categoryId: string;
  cloudflareImageId: string;
};

export type CreateCatalogProductVariantInput = {
  id: string;
  sku: string;
  name?: string;
  priceInCents: number | string;
  compareAtPriceInCents?: number | string | null;
  currencyId?: string;
  stockQuantity?: number;
  trackInventory?: boolean;
  weightGrams?: number | null;
  lengthMm?: number | null;
  widthMm?: number | null;
  heightMm?: number | null;
  options?: Record<string, unknown>;
  isActive?: boolean;
};

export type CreateCatalogProductInput = {
  id: string;
  name: string;
  currencyId: string;
  categoryId?: string | null;
  slug?: string;
  description?: string;
  status?: CatalogProductStatus | string;
  metadata?: Record<string, unknown>;
  variants?: CreateCatalogProductVariantInput[];
};

export type ListCatalogProductsParams = {
  status?: CatalogProductStatus | string;
  categoryId?: string;
  /** Búsqueda por nombre, slug o SKU. */
  q?: string;
  search?: string;
  page?: number;
  limit?: number;
  inStock?: boolean;
};

export type UpdateCatalogProductInput = {
  name?: string;
  slug?: string;
  description?: string | null;
  categoryId?: string | null;
  status?: CatalogProductStatus | string;
  metadata?: Record<string, unknown> | null;
};

export type UpdateCatalogProductVariantInput = {
  sku?: string;
  name?: string;
  priceInCents?: number | string;
  compareAtPriceInCents?: number | string | null;
  currencyId?: string;
  stockQuantity?: number;
  trackInventory?: boolean;
  weightGrams?: number | null;
  lengthMm?: number | null;
  widthMm?: number | null;
  heightMm?: number | null;
  options?: Record<string, unknown> | null;
  isActive?: boolean;
};

export type UpsertCatalogVariantInput = {
  id: string;
  productId: string;
  sku: string;
  name?: string;
  priceInCents: number | string;
  compareAtPriceInCents?: number | string | null;
  currencyId?: string;
  stockQuantity?: number;
  trackInventory?: boolean;
  weightGrams?: number | null;
  lengthMm?: number | null;
  widthMm?: number | null;
  heightMm?: number | null;
  options?: Record<string, unknown>;
  isActive?: boolean;
};

export type CatalogProductDirectUploadRequestItem = {
  clientReference: string;
  productId: string;
};

export type RegisterCatalogProductImageInput = {
  id: string;
  productId: string;
  variantId?: string | null;
  cloudflareImageId: string;
  altText?: string;
  sortOrder?: number;
  isPrimary?: boolean;
};

export type CatalogInventoryAdjustmentInput = {
  variantId: string;
  quantityDelta: number;
  reason?: string;
  referenceType?: string;
  referenceId?: string;
};
