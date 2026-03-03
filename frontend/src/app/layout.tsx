import type { ReactNode } from 'react';
import Link from 'next/link';
import './globals.css';

export const metadata = {
  title: 'Ecommerce Catalog',
  description: 'Product catalog powered by Strapi and Next.js'
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900">
        <header className="border-b bg-white">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
            <Link href="/" className="text-xl font-semibold tracking-tight">
              Nepal / China Ecommerce
            </Link>
            <nav className="flex items-center gap-3 text-sm">
              <Link className="rounded-md px-2 py-1 hover:bg-slate-100" href="/">
                Home
              </Link>
              <Link
                className="rounded-md px-2 py-1 hover:bg-slate-100"
                href="/products"
              >
                Products
              </Link>
            </nav>
          </div>
        </header>
        <main className="mx-auto max-w-5xl px-4 py-6">{children}</main>
      </body>
    </html>
  );
}

