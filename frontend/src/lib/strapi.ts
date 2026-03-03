export interface StrapiMedia {
  id: number;
  url: string;
  alternativeText?: string | null;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  image?: StrapiMedia | null;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  description: string;
  price: number;
  comparePrice?: number | null;
  sku?: string | null;
  stockQuantity: number;
  isActive: boolean;
  isFeatured?: boolean;
  weight?: number | null;
  category?: Category | null;
  images: StrapiMedia[];
}

type StrapiCollectionResponse<T> = {
  data: Array<{
    id: number;
    attributes: any;
  }>;
  meta?: {
    pagination?: {
      page: number;
      pageSize: number;
      pageCount: number;
      total: number;
    };
  };
};

const STRAPI_API_URL =
  process.env.STRAPI_API_URL || 'http://localhost:1337';
const STRAPI_API_TOKEN = process.env.STRAPI_API_TOKEN;

async function fetchFromStrapi<T>(path: string, searchParams?: URLSearchParams) {
  const url = new URL(path, STRAPI_API_URL);
  if (searchParams) {
    url.search = searchParams.toString();
  }

  const res = await fetch(url.toString(), {
    headers: STRAPI_API_TOKEN
      ? { Authorization: `Bearer ${STRAPI_API_TOKEN}` }
      : undefined,
    // Cache on the server for 60s; adjust for your needs
    next: { revalidate: 60 }
  });

  if (!res.ok) {
    let body: string | undefined;
    try {
      body = await res.text();
    } catch {
      body = undefined;
    }
    throw new Error(
      `Strapi request failed: ${res.status} ${res.statusText}${
        body ? `\n${body}` : ''
      }`
    );
  }

  return (await res.json()) as T;
}

type ProductFieldStyle = 'caps' | 'lower';

async function fetchProductsCollection(
  style: ProductFieldStyle,
  buildParams: (style: ProductFieldStyle) => URLSearchParams
) {
  const params = buildParams(style);
  return await fetchFromStrapi<StrapiCollectionResponse<Product>>(
    '/api/products',
    params
  );
}

async function fetchProductsWithFallback(
  buildParams: (style: ProductFieldStyle) => URLSearchParams
) {
  try {
    return await fetchProductsCollection('caps', buildParams);
  } catch (e) {
    // Many "invalid filter/sort field" errors surface as 400.
    // Fallback to lower-case field names used in many Strapi examples.
    const msg = e instanceof Error ? e.message : String(e);
    if (!msg.includes(' 400 ')) throw e;
    return await fetchProductsCollection('lower', buildParams);
  }
}

function mapCategory(item: any): Category {
  const { id, attributes } = item;
  const image = mapMedia(attributes.image)[0] ?? null;
  return {
    id,
    name: attributes.name,
    slug: attributes.slug,
    description: attributes.description ?? null,
    image
  };
}

function mapMedia(media: any | null | undefined): StrapiMedia[] {
  if (!media || !media.data) return [];

  const items = Array.isArray(media.data) ? media.data : [media.data];

  return items.map((m: any) => {
    const { id, attributes } = m;
    const url: string = attributes.url.startsWith('http')
      ? attributes.url
      : `${STRAPI_API_URL}${attributes.url}`;

    return {
      id,
      url,
      alternativeText: attributes.alternativeText ?? null
    };
  });
}

function blocksToText(blocks: any): string {
  if (!Array.isArray(blocks)) return '';
  const parts: string[] = [];

  for (const block of blocks) {
    const children = Array.isArray(block?.children) ? block.children : [];
    const text = children
      .map((c: any) => (typeof c?.text === 'string' ? c.text : ''))
      .join('');
    const trimmed = text.trim();
    if (trimmed) parts.push(trimmed);
  }

  return parts.join('\n\n');
}

function mapProduct(item: any): Product {
  const { id, attributes } = item;
  const category = attributes.category?.data
    ? mapCategory(attributes.category.data)
    : null;

  const images = mapMedia(attributes.images);

  // Your Strapi "Product" schema uses Title/Slug/Price/is_active/inventory
  const name: string =
    attributes.Title ?? attributes.title ?? attributes.name ?? '';
  const slug: string = attributes.Slug ?? attributes.slug ?? '';
  const price: number =
    attributes.Price ?? attributes.price ?? 0;
  const comparePrice: number | null =
    attributes.compare_price != null ? Number(attributes.compare_price) : null;
  const stockQuantity: number =
    attributes.inventory ?? attributes.stockQuantity ?? 0;
  const isActive: boolean =
    attributes.is_active ?? attributes.isActive ?? true;
  const isFeatured: boolean | undefined =
    attributes.is_featured ?? attributes.isFeatured ?? undefined;

  return {
    id,
    name,
    slug,
    description:
      typeof attributes.description === 'string'
        ? attributes.description
        : blocksToText(attributes.description),
    price,
    comparePrice,
    sku: attributes.sku ?? null,
    stockQuantity,
    isActive,
    isFeatured,
    weight: attributes.weight ?? null,
    category,
    images
  };
}

export async function getActiveCategories(): Promise<Category[]> {
  const params = new URLSearchParams();
  params.append('sort[0]', 'name:asc');
  params.append('populate[image]', '*');

  const json = await fetchFromStrapi<StrapiCollectionResponse<Category>>(
    '/api/categories',
    params
  );

  return json.data.map(mapCategory);
}

export type GetProductsOptions = {
  categorySlug?: string;
  query?: string;
  activeOnly?: boolean;
  featuredOnly?: boolean;
};

export async function getActiveProducts(
  options: GetProductsOptions = {}
): Promise<Product[]> {
  const json = await fetchProductsWithFallback((style) => {
    const params = new URLSearchParams();
    params.append('populate[images]', '*');
    params.append('populate[category]', '*');
    params.append('sort[0]', 'createdAt:desc');

    if (options.activeOnly ?? true) {
      // include products where is_active is true OR missing (null)
      params.append('filters[$or][0][is_active][$eq]', 'true');
      params.append('filters[$or][1][is_active][$null]', 'true');
    }

    if (options.featuredOnly) {
      params.append('filters[is_featured][$eq]', 'true');
    }

    if (options.categorySlug) {
      params.append('filters[category][slug][$eq]', options.categorySlug);
    }

    if (options.query) {
      const titleField = style === 'caps' ? 'Title' : 'title';
      params.append(`filters[${titleField}][$containsi]`, options.query);
    }

    return params;
  });

  return json.data.map(mapProduct);
}

export type GetProductsPageOptions = GetProductsOptions & {
  page?: number;
  pageSize?: number;
  sort?: 'newest' | 'price_asc' | 'price_desc' | 'name_asc';
};

export async function getActiveProductsPage(options: GetProductsPageOptions = {}) {
  const json = await fetchProductsWithFallback((style) => {
    const params = new URLSearchParams();
    params.append('populate[images]', '*');
    params.append('populate[category]', '*');

    const page = options.page && options.page > 0 ? options.page : 1;
    const pageSize =
      options.pageSize && options.pageSize > 0 ? options.pageSize : 12;

    params.append('pagination[page]', String(page));
    params.append('pagination[pageSize]', String(pageSize));

    const titleField = style === 'caps' ? 'Title' : 'title';
    const priceField = style === 'caps' ? 'Price' : 'price';

    const sort = options.sort ?? 'newest';
    if (sort === 'newest') params.append('sort[0]', 'createdAt:desc');
    if (sort === 'price_asc') params.append('sort[0]', `${priceField}:asc`);
    if (sort === 'price_desc') params.append('sort[0]', `${priceField}:desc`);
    if (sort === 'name_asc') params.append('sort[0]', `${titleField}:asc`);

    if (options.activeOnly ?? true) {
      params.append('filters[$or][0][is_active][$eq]', 'true');
      params.append('filters[$or][1][is_active][$null]', 'true');
    }

    if (options.featuredOnly) {
      params.append('filters[is_featured][$eq]', 'true');
    }

    if (options.categorySlug) {
      params.append('filters[category][slug][$eq]', options.categorySlug);
    }

    if (options.query) {
      params.append(`filters[${titleField}][$containsi]`, options.query);
    }

    return params;
  });

  return {
    products: json.data.map(mapProduct),
    pagination: json.meta?.pagination
  };
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const json = await fetchProductsWithFallback((style) => {
    const params = new URLSearchParams();
    const slugField = style === 'caps' ? 'Slug' : 'slug';
    params.append(`filters[${slugField}][$eq]`, slug);
    params.append('populate[images]', '*');
    params.append('populate[category]', '*');
    params.append('filters[$or][0][is_active][$eq]', 'true');
    params.append('filters[$or][1][is_active][$null]', 'true');
    return params;
  });

  if (!json.data.length) return null;
  return mapProduct(json.data[0]);
}

