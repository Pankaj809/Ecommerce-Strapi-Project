"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

type Category = {
    id: number;
    slug: string;
    name: string;
};

export default function CategoryPills({ categories }: { categories: Category[] }) {
    const searchParams = useSearchParams();
    const currentCategory = searchParams.get("category");
    const currentQuery = searchParams.get("q");

    const buildCategoryUrl = (slug?: string) => {
        const params = new URLSearchParams(searchParams.toString());
        if (slug) {
            params.set('category', slug);
        } else {
            params.delete('category');
        }
        params.delete('page'); // reset page on category change

        return `/products?${params.toString()}`;
    };

    return (
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '32px' }}>
            <Link
                href={buildCategoryUrl()}
                className={`category-pill ${!currentCategory ? 'active' : ''}`}
                style={{
                    padding: '10px 24px',
                    borderRadius: 'var(--radius-full)',
                    background: !currentCategory ? 'var(--brand-primary)' : 'var(--bg-white)',
                    color: !currentCategory ? '#fff' : 'var(--text-primary)',
                    border: '1px solid',
                    borderColor: !currentCategory ? 'var(--brand-primary)' : 'var(--border-color)',
                    fontWeight: 600,
                    transition: 'all 0.3s ease',
                    boxShadow: !currentCategory ? '0 4px 12px rgba(30, 58, 138, 0.2)' : 'none'
                }}
            >
                All Products
            </Link>

            {categories.map((c) => {
                const isActive = currentCategory === c.slug;
                return (
                    <Link
                        key={c.id}
                        href={buildCategoryUrl(c.slug)}
                        className={`category-pill ${isActive ? 'active' : ''}`}
                        style={{
                            padding: '10px 24px',
                            borderRadius: 'var(--radius-full)',
                            background: isActive ? 'var(--brand-primary)' : 'var(--bg-white)',
                            color: isActive ? '#fff' : 'var(--text-primary)',
                            border: '1px solid',
                            borderColor: isActive ? 'var(--brand-primary)' : 'var(--border-color)',
                            fontWeight: 600,
                            transition: 'all 0.3s ease',
                            boxShadow: isActive ? '0 4px 12px rgba(30, 58, 138, 0.2)' : 'none'
                        }}
                    >
                        {c.name}
                    </Link>
                );
            })}
        </div>
    );
}
