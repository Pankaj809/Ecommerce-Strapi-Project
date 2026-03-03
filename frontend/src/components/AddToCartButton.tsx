"use client";

import { useCartStore } from "@/store/cartStore";

type AddToCartProps = {
    product: {
        id: number;
        slug: string;
        name: string;
        price: number;
        stock: number;
        imageUrl?: string;
    };
};

export default function AddToCartButton({ product }: AddToCartProps) {
    const addItem = useCartStore((state) => state.addItem);

    const handleAdd = (e: React.MouseEvent) => {
        e.preventDefault(); // Prevent navigating if this occurs inside a Link tag
        addItem({
            ...product,
            quantity: 1,
        });
    };

    return (
        <button
            className="add-to-cart"
            onClick={handleAdd}
            disabled={product.stock <= 0}
            title={product.stock <= 0 ? "Out of Stock" : "Add to Cart"}
        >
            {product.stock <= 0 ? "Out of Stock" : "Add to Cart"}
        </button>
    );
}
