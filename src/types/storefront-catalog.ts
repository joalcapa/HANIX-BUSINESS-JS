export type SearchBusinessCatalogProductsParams = Record<
  string,
  string | number | boolean | undefined
>;

export type PublicCatalogProduct = Record<string, unknown>;

export type SearchBusinessCatalogProductsResponse = {
  items: PublicCatalogProduct[];
  page: number;
  limit: number;
  total: number;
  total_pages: number;
  applied_filters?: Record<string, unknown>;
};

export type BusinessCatalogProductSearchFacetsResponse = Record<string, unknown>;

export type ListBusinessCatalogCategoriesParams = {
  page?: string | number;
  limit?: string | number;
  search?: string;
  parentId?: string;
  rootOnly?: string | boolean;
};

export type PublicCatalogCategory = Record<string, unknown>;

export type ListBusinessCatalogCategoriesResponse = {
  categories: PublicCatalogCategory[];
  page: number;
  limit: number;
  total: number;
  total_pages: number;
};
