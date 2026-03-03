"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import { useSession, signIn, signOut } from "next-auth/react";
import { useCartStore } from "@/store/cartStore";

type Category = {
    id: number;
    slug: string;
    name: string;
};

export default function Navbar({ categories }: { categories: Category[] }) {
    const { data: session } = useSession();
    const [isCartOpen, setIsCartOpen] = useState(false);
    const cartItemsCount = useCartStore((state) => state.getTotalItems());
    const cartItems = useCartStore((state) => state.items);
    const cartTotal = useCartStore((state) => state.getTotalPrice());
    // Avoid hydration mismatch for persistent cart
    const [mounted, setMounted] = useState(false);
    useEffect(() => setMounted(true), []);

    // Create a robust, genuine two-row navbar without hamburger clutter
    return (
        <>
            <nav className="app-nav">
                <div className="container">
                    <div className="nav-top">

                        <Link href="/" className="nav-logo-link">
                            <Image
                                src="/images/CodePariwar.png"
                                alt="Code Pariwar Logo"
                                width={100}
                                height={26}
                                style={{ objectFit: "contain", filter: "brightness(0) invert(1)" }}
                                className="nav-logo-img"
                                priority
                            />
                        </Link>

                        <div className="nav-categories" style={{ overflow: 'visible', margin: '0 24px' }}>
                            <Link href="/" className="nav-category-link" style={{ color: 'white', fontWeight: 'bold' }}>Home</Link>

                            <div className="nav-category-item">
                                <span className="nav-category-link" style={{ cursor: 'pointer', color: 'white', fontWeight: 'bold' }}>Category ▾</span>
                                <div className="mega-dropdown" style={{ left: '50%', transform: 'translate(-50%, 10px)', textAlign: 'center' }}>
                                    <div className="mega-dropdown-group">
                                        <Link href="/products" className="mega-dropdown-title" style={{ margin: '0 auto 8px auto' }}>All Products</Link>
                                    </div>
                                    {categories.length > 0 && (
                                        <div className="mega-dropdown-group">
                                            {categories.map((c) => (
                                                <Link key={c.id} href={`/products?category=${c.slug}`} className="mega-dropdown-link" style={{ display: 'block' }}>
                                                    {c.name}
                                                </Link>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Desktop Search Bar (Hidden on Mobile) */}
                        <div className="search-form-container desktop-only">
                            <form action="/products" className="search-container">
                                <input name="q" placeholder="Search..." className="nav-search-input" required />
                                <button type="submit" className="nav-search-btn">🔍</button>
                            </form>
                        </div>

                        <div className="nav-actions">
                            {/* Mobile-Only Search Icon */}
                            <Link href="/products" className="icon-button mobile-only" aria-label="Search">
                                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#fff' }}>
                                    <circle cx="11" cy="11" r="8"></circle>
                                    <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                                </svg>
                                <span style={{ fontSize: '0.8rem' }}>Search</span>
                            </Link>

                            {session ? (
                                <div style={{ position: "relative", cursor: "pointer" }} className="icon-button" onClick={() => signOut()}>
                                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#93c5fd' }}>
                                        <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"></path>
                                        <circle cx="12" cy="7" r="4"></circle>
                                    </svg>
                                    <span>Logout</span>
                                </div>
                            ) : (
                                <button className="icon-button" onClick={() => signIn("google", { callbackUrl: '/profile' })}>
                                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#93c5fd' }}>
                                        <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"></path>
                                        <circle cx="12" cy="7" r="4"></circle>
                                    </svg>
                                    <span>Login</span>
                                </button>
                            )}

                            <button className="icon-button" onClick={() => setIsCartOpen(true)}>
                                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#facc15' }}>
                                    <circle cx="9" cy="21" r="1"></circle>
                                    <circle cx="20" cy="21" r="1"></circle>
                                    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
                                </svg>
                                <span>Cart</span>
                                {mounted && cartItemsCount > 0 && (
                                    <span className="cart-badge">{cartItemsCount}</span>
                                )}
                            </button>
                        </div>

                    </div>
                </div>
            </nav>

            {/* Slide-out Cart Drawer */}
            {isCartOpen && mounted && (
                <div className="cart-drawer-overlay" onClick={() => setIsCartOpen(false)}>
                    <div className="cart-drawer" onClick={(e) => e.stopPropagation()}>
                        <div className="cart-header">
                            <h2>Your Cart</h2>
                            <button className="cart-close" onClick={() => setIsCartOpen(false)}>&times;</button>
                        </div>

                        <div className="cart-items">
                            {cartItems.length === 0 ? (
                                <div style={{ textAlign: "center", color: "var(--text-secondary)", marginTop: "40px" }}>
                                    Your cart is empty.
                                </div>
                            ) : (
                                cartItems.map((item) => (
                                    <div key={item.id} className="cart-item">
                                        {item.imageUrl ? (
                                            <div style={{ position: 'relative', width: '80px', height: '80px', flexShrink: 0 }}>
                                                <Image
                                                    src={item.imageUrl}
                                                    alt={item.name}
                                                    fill
                                                    sizes="80px"
                                                    style={{ objectFit: 'contain', borderRadius: '8px' }}
                                                />
                                            </div>
                                        ) : (
                                            <div className="cart-item-img" />
                                        )}
                                        <div className="cart-item-info">
                                            <h4>{item.name}</h4>
                                            <div className="cart-item-price">Rs. {item.price.toLocaleString("en-IN")}</div>

                                            <div className="cart-qty-controls">
                                                <button className="cart-qty-btn" onClick={() => useCartStore.getState().updateQuantity(item.id, item.quantity - 1)}>-</button>
                                                <span style={{ fontSize: "0.9rem", fontWeight: 600 }}>{item.quantity}</span>
                                                <button className="cart-qty-btn" onClick={() => useCartStore.getState().updateQuantity(item.id, item.quantity + 1)}>+</button>
                                            </div>
                                            <button className="cart-remove" onClick={() => useCartStore.getState().removeItem(item.id)}>Remove</button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>

                        {cartItems.length > 0 && (
                            <div className="cart-footer">
                                <div className="cart-total">
                                    <span>Total</span>
                                    <span style={{ color: "#ef4444" }}>Rs. {cartTotal.toLocaleString("en-IN")}</span>
                                </div>
                                <Link href="/checkout" className="cart-checkout-btn" onClick={() => setIsCartOpen(false)}>
                                    Proceed to Checkout
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </>
    );
}
