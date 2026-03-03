import Image from 'next/image';
import Link from 'next/link';
import { getActiveCategories, getActiveProducts } from '@/lib/strapi';

type HomePageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

export default async function HomePage({ searchParams }: HomePageProps) {
  const sp = (await searchParams) ?? {};
  const selectedCategory =
    typeof sp.category === 'string' ? sp.category : undefined;

  const [categories, products] = await Promise.all([
    getActiveCategories(),
    getActiveProducts({ categorySlug: selectedCategory })
  ]);

  return (
    <div className="space-y-8">
      <section className="rounded-xl border bg-white p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">
              Catalog powered by Strapi
            </h2>
            <p className="text-sm text-slate-600">
              Fast MVP: categories + products only (no payments, no order tracking).
            </p>
          </div>
          <Link
            href="/products"
            className="inline-flex items-center justify-center rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white"
          >
            Browse all products
          </Link>
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-semibold">Categories</h2>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/"
            className={`inline-flex items-center rounded-full border px-3 py-1 text-sm ${
              !selectedCategory ? 'bg-slate-900 text-white' : 'bg-white'
            }`}
          >
            All
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/?category=${encodeURIComponent(cat.slug)}`}
              className={`inline-flex items-center rounded-full border px-3 py-1 text-sm ${
                selectedCategory === cat.slug
                  ? 'bg-slate-900 text-white'
                  : 'bg-white'
              }`}
            >
              {cat.name}
            </Link>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Latest products</h2>
          <Link href="/products" className="text-sm font-semibold underline">
            View all
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.slice(0, 6).map((product) => {
            const mainImage = product.images[0];
            return (
              <Link
                key={product.id}
                href={`/products/${encodeURIComponent(product.slug)}`}
                className="flex flex-col overflow-hidden rounded-lg border bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                {mainImage && (
                  <div className="relative h-48 w-full">
                    <Image
                      src={mainImage.url}
                      alt={mainImage.alternativeText || product.name}
                      fill
                      className="object-cover"
                    />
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
      </section>
    </div>
  );
}

