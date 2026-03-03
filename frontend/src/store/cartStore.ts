import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { CartStore } from './types';

export const useCartStore = create<CartStore>()(
    persist(
        (set, get) => ({
            items: [],
            addItem: (newItem) => {
                set((state) => {
                    const existingItem = state.items.find((i) => i.id === newItem.id);
                    const quantityToAdd = newItem.quantity || 1;

                    if (existingItem) {
                        // Respect stock limits
                        const newQuantity = Math.min(existingItem.quantity + quantityToAdd, existingItem.stock);
                        return {
                            items: state.items.map((i) =>
                                i.id === newItem.id ? { ...i, quantity: newQuantity } : i
                            )
                        };
                    }

                    return { items: [...state.items, { ...newItem, quantity: quantityToAdd }] };
                });
            },
            removeItem: (id) => {
                set((state) => ({
                    items: state.items.filter((i) => i.id !== id)
                }));
            },
            updateQuantity: (id, quantity) => {
                set((state) => ({
                    items: state.items.map((i) => {
                        if (i.id === id) {
                            const newQty = Math.max(1, Math.min(quantity, i.stock));
                            return { ...i, quantity: newQty };
                        }
                        return i;
                    })
                }));
            },
            clearCart: () => set({ items: [] }),
            getTotalItems: () => {
                return get().items.reduce((total, item) => total + item.quantity, 0);
            },
            getTotalPrice: () => {
                return get().items.reduce((total, item) => total + (item.price * item.quantity), 0);
            }
        }),
        {
            name: 'codepariwar-cart-storage',
        }
    )
);
