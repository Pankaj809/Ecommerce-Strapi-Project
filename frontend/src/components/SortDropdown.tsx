"use client";

import { useRouter, useSearchParams } from "next/navigation";

export default function SortDropdown({ initialSort }: { initialSort: string }) {
    const router = useRouter();
    const searchParams = useSearchParams();

    const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const val = e.target.value;
        const params = new URLSearchParams(searchParams.toString());

        if (val === 'newest') {
            params.delete('sort');
        } else {
            params.set('sort', val);
        }

        // reset to page 1 on sort change
        params.delete('page');

        router.push(`/products?${params.toString()}`);
    };

    return (
        <select
            className="btn-secondary"
            style={{
                padding: '12px 20px',
                borderRadius: 'var(--radius-full)',
                cursor: 'pointer',
                background: 'rgba(255,255,255,0.1)',
                color: '#fff',
                border: '1px solid rgba(255,255,255,0.2)',
                fontWeight: 600,
                outline: 'none'
            }}
            value={initialSort}
            onChange={handleSortChange}
        >
            <option value="newest" style={{ color: '#000' }}>Sort by: Best Match</option>
            <option value="price_asc" style={{ color: '#000' }}>Sort by: Price (Low to High)</option>
            <option value="price_desc" style={{ color: '#000' }}>Sort by: Price (High to Low)</option>
        </select>
    );
}
