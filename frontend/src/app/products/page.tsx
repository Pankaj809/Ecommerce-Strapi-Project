import Link from 'next/link';
import Image from 'next/image';
import {
  getActiveCategories,
  getActiveProductsPage,
  type GetProductsPageOptions
} from '@/lib/strapi';

type ProductsPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

function asString(v: string | string[] | undefined) {
  return typeof v === 'string' ? v : undefined;
}

function asPositiveInt(v: string | undefined) {
  if (!v) return undefined;
  const n = Number.parseInt(v, 10);
  return Number.isFinite(n) && n > 0 ? n : undefined;
}

function buildUrl(params: Record<string, string | undefined>) {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v) sp.set(k, v);
  }
  const qs = sp.toString();
  return qs ? `/products?${qs}` : '/products';
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const sp = (await searchParams) ?? {};

  const category = asString(sp.category);
  const q = asString(sp.q);
  const sort = asString(sp.sort) as GetProductsPageOptions['sort'];
  const page = asPositiveInt(asString(sp.page));

  const [categories, result] = await Promise.all([
    getActiveCategories(),
    getActiveProductsPage({ categorySlug: category, query: q, sort, page })
  ]);

  const { products, pagination } = result;
  const currentPage = pagination?.page ?? 1;
  const pageCount = pagination?.pageCount ?? 1;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">Products</h2>
          <p className="text-sm text-slate-600">
            Browse products from Strapi (search, category, sort, pagination).
          </p>
        </div>

        <form action="/products" className="flex w-full gap-2 sm:w-auto">
          {category && <input type="hidden" name="category" value={category} />}
          {sort && <input type="hidden" name="sort" value={sort} />}
          <input
            name="q"
            defaultValue={q}
            placeholder="Search products…"
            className="w-full rounded-md border bg-white px-3 py-2 text-sm outline-none focus:border-slate-900 sm:w-72"
          />
          <button className="rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white">
            Search
          </button>
        </form>
      </div>

      <section className="space-y-2">
        <div className="flex flex-wrap gap-2">
          <Link
            href={buildUrl({ q, sort })}
            className={`inline-flex items-center rounded-full border px-3 py-1 text-sm ${
              !category ? 'bg-slate-900 text-white' : 'bg-white'
            }`}
          >
            All categories
          </Link>
          {categories.map((c) => (
            <Link
              key={c.id}
              href={buildUrl({ category: c.slug, q, sort })}
              className={`inline-flex items-center rounded-full border px-3 py-1 text-sm ${
                category === c.slug ? 'bg-slate-900 text-white' : 'bg-white'
              }`}
            >
              {c.name}
            </Link>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-slate-600">Sort:</span>
          {(
            [
              ['newest', 'Newest'],
              ['price_asc', 'Price ↑'],
              ['price_desc', 'Price ↓'],
              ['name_asc', 'Name A–Z']
            ] as const
          ).map(([value, label]) => (
            <Link
              key={value}
              href={buildUrl({ category, q, sort: value })}
              className={`rounded-full border px-3 py-1 text-sm ${
                (sort ?? 'newest') === value
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-white'
              }`}
            >
              {label}
            </Link>
          ))}
        </div>
      </section>

      {products.length === 0 ? (
        <div className="rounded-lg border bg-white p-6 text-sm text-slate-700">
          No products found.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => {
            const mainImage = product.images[0];
            return (
              <Link
                key={product.id}
                href={`/products/${encodeURIComponent(product.slug)}`}
                className="flex flex-col overflow-hidden rounded-lg border bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                {mainImage ? (
                  <div className="relative h-48 w-full">
                    <Image
                      src={mainImage.url}
                      alt={mainImage.alternativeText || product.name}
                      fill
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <div className="flex h-48 items-center justify-center text-sm text-slate-500">
                    No image
                  </div>
                )}

                <div className="flex flex-1 flex-col gap-2 p-3">
                  <h3 className="line-clamp-2 text-sm font-semibold">
                    {product.name}
                  </h3>
                  {product.category && (
                    <span className="text-xs text-slate-500">
                      {product.category.name}
                    </span>
                  )}
                  <p className="mt-auto text-sm font-bold text-emerald-600">
                    Rs. {product.price.toLocaleString('en-IN')}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      <nav className="flex items-center justify-between gap-3">
        <Link
          aria-disabled={currentPage <= 1}
          className={`rounded-md border px-3 py-2 text-sm ${
            currentPage <= 1
              ? 'pointer-events-none bg-slate-100 text-slate-400'
              : 'bg-white'
          }`}
          href={buildUrl({
            category,
            q,
            sort,
            page: currentPage > 1 ? String(currentPage - 1) : undefined
          })}
        >
          ← Prev
        </Link>

        <span className="text-sm text-slate-600">
          Page {currentPage} of {pageCount}
        </span>

        <Link
          aria-disabled={currentPage >= pageCount}
          className={`rounded-md border px-3 py-2 text-sm ${
            currentPage >= pageCount
              ? 'pointer-events-none bg-slate-100 text-slate-400'
              : 'bg-white'
          }`}
          href={buildUrl({
            category,
            q,
            sort,
            page: currentPage < pageCount ? String(currentPage + 1) : undefined
          })}
        >
          Next →
        </Link>
      </nav>
    </div>
  );
}

