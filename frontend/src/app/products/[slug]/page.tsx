import Image from 'next/image';
import Link from 'next/link';
import { getProductBySlug } from '@/lib/strapi';

type ProductPageProps = {
  params: Promise<{ slug: string }>;
};

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-slate-600">Product not found.</p>
        <Link href="/" className="text-sm font-semibold underline">
          Back to catalog
        </Link>
      </div>
    );
  }

  const mainImage = product.images[0];

  return (
    <div className="space-y-6">
      <div>
        <Link href="/" className="text-sm text-slate-600 underline">
          ← Back
        </Link>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="overflow-hidden rounded-lg border bg-white">
          {mainImage ? (
            <div className="relative aspect-square w-full">
              <Image
                src={mainImage.url}
                alt={mainImage.alternativeText || product.name}
                fill
                className="object-cover"
                priority
              />
            </div>
          ) : (
            <div className="flex aspect-square items-center justify-center text-sm text-slate-500">
              No image
            </div>
          )}
        </div>

        <div className="space-y-3">
          <h2 className="text-2xl font-semibold tracking-tight">
            {product.name}
          </h2>

          {product.category && (
            <div className="inline-flex items-center rounded-full border bg-white px-3 py-1 text-xs text-slate-700">
              {product.category.name}
            </div>
          )}

          <p className="text-xl font-bold text-emerald-700">
            Rs. {product.price.toLocaleString('en-IN')}
          </p>

          <div className="rounded-lg border bg-white p-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-slate-600">Stock</span>
              <span className="font-semibold">
                {product.stockQuantity > 0 ? product.stockQuantity : 'Out of stock'}
              </span>
            </div>
            {typeof product.weight === 'number' && (
              <div className="mt-2 flex items-center justify-between">
                <span className="text-slate-600">Weight</span>
                <span className="font-semibold">{product.weight} kg</span>
              </div>
            )}
          </div>

          <div className="rounded-lg border bg-white p-4">
            <h3 className="mb-2 text-sm font-semibold">Description</h3>
            <div className="prose prose-sm max-w-none text-slate-700">
              {/* Strapi Rich Text is HTML by default; render as plain text MVP */}
              <p className="whitespace-pre-wrap">{product.description}</p>
            </div>
          </div>
        </div>
      </div>

      {product.images.length > 1 && (
        <section className="space-y-3">
          <h3 className="text-sm font-semibold">More images</h3>
          <div className="grid gap-3 sm:grid-cols-3">
            {product.images.slice(1).map((img) => (
              <div
                key={img.id}
                className="relative aspect-square overflow-hidden rounded-lg border bg-white"
              >
                <Image
                  src={img.url}
                  alt={img.alternativeText || product.name}
                  fill
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

