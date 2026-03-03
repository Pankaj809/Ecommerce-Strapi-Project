export type CartItem = {
    id: number;
    slug: string;
    name: string;
    price: number;
    quantity: number;
    imageUrl?: string;
    stock: number;
};

export type CartStore = {
    items: CartItem[];
    addItem: (item: Omit<CartItem, 'quantity'> & { quantity?: number }) => void;
    removeItem: (id: number) => void;
    updateQuantity: (id: number, quantity: number) => void;
    clearCart: () => void;
    getTotalItems: () => number;
    getTotalPrice: () => number;
};
