"use client";

import { useCartStore } from "@/store/cartStore";
import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { PaymentMethod } from "@/lib/strapi";

interface CheckoutClientProps {
    paymentMethods: PaymentMethod[];
}

export default function CheckoutClient({ paymentMethods }: CheckoutClientProps) {
    const { data: session } = useSession();
    const cartItems = useCartStore((state) => state.items);
    const cartTotal = useCartStore((state) => state.getTotalPrice());
    const clearCart = useCartStore((state) => state.clearCart);

    const [mounted, setMounted] = useState(false);
    const [form, setForm] = useState({ fullname: "", email: session?.user?.email || "", phone: "", address: "" });
    const [selectedPayment, setSelectedPayment] = useState(paymentMethods[0]?.paymentName || "");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [successOrder, setSuccessOrder] = useState<{ waUrl: string, orderId: string } | null>(null);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) return null;

    if (cartItems.length === 0) {
        return (
            <div className="container auth-container" style={{ marginTop: '100px' }}>
                <h2>Your Cart is Empty</h2>
                <p style={{ color: 'var(--text-secondary)', marginTop: '16px' }}>Please add products to your cart before checking out.</p>
                <Link href="/products" className="btn-primary" style={{ marginTop: '24px' }}>Return to Shop</Link>
            </div>
        );
    }

    const handleCheckout = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            const response = await fetch("/api/order", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    fullname: form.fullname,
                    email: form.email,
                    phone: form.phone,
                    address: form.address,
                    paymentMethod: selectedPayment,
                    items: cartItems,
                    total: cartTotal
                }),
            });

            const payload = await response.json().catch(() => null);

            if (!response.ok || !payload?.success) {
                const msg =
                    payload?.error ||
                    "Order submission failed. Please try again or contact us on WhatsApp.";
                throw new Error(msg);
            }

            // Clear the local state cart only after backend order is confirmed
            clearCart();

            // Use real order number and WhatsApp URL from backend so admin/customer see same reference
            setSuccessOrder({
                waUrl: payload.waUrl,
                orderId: payload.orderNumber || `CP-${Math.floor(Math.random() * 90000) + 10000}`
            });
        } catch (err) {
            const msg =
                err instanceof Error
                    ? err.message
                    : "Failed to process your order. Please try again.";
            setError(msg);
        } finally {
            setLoading(false);
        }
    };

    if (successOrder) {
        return (
            <div className="container" style={{ padding: '80px 0', minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div className="card" style={{ padding: '40px', maxWidth: '500px', textAlign: 'center', background: '#f8fafc', border: '2px solid #22c55e' }}>
                    <div style={{ fontSize: '4rem', marginBottom: '16px' }}>🎉</div>
                    <h2 style={{ fontSize: '1.8rem', color: '#16a34a', marginBottom: '12px' }}>Thank you for your order!</h2>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem', marginBottom: '24px', lineHeight: 1.5 }}>
                        Order <strong style={{ color: 'var(--brand-primary)' }}>#{successOrder.orderId}</strong> has been received.<br /><br />
                        Our team will contact you shortly to confirm the delivery details.
                    </p>

                    <div style={{ padding: '20px', background: '#fff', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '24px' }}>
                        <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '12px' }}>
                            Want to speed up processing? Send us your order confirmation manually via WhatsApp:
                        </p>
                        <a
                            href={successOrder.waUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-primary"
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: '#25D366', color: '#fff', border: 'none', padding: '12px 24px' }}
                        >
                            <span style={{ fontSize: '1.2rem' }}>💬</span> Message on WhatsApp
                        </a>
                    </div>

                    <Link href="/" style={{ color: 'var(--brand-primary)', fontWeight: 600, textDecoration: 'underline' }}>
                        Return to Homepage
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="container" style={{ padding: '60px 0' }}>
            <h1 style={{ textAlign: 'center', marginBottom: '40px' }}>Secure Checkout</h1>

            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr) 400px', gap: '40px', alignItems: 'start' }}>
                {/* Left: Form */}
                <div className="card" style={{ padding: '32px' }}>
                    <h2 style={{ fontSize: '1.4rem', marginBottom: '8px' }}>Delivery Details</h2>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '24px' }}>
                        {session ? `Checking out as ${session.user?.email}` : "Checking out as Guest. We recommend logging in for order tracking."}
                    </p>

                    <form onSubmit={handleCheckout} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <label style={{ fontWeight: 600, fontSize: '0.95rem' }}>Full Name *</label>
                            <input
                                type="text"
                                required
                                minLength={3}
                                style={{ padding: '12px', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)' }}
                                placeholder="Enter your full name"
                                value={form.fullname}
                                onChange={e => setForm({ ...form, fullname: e.target.value })}
                            />
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <label style={{ fontWeight: 600, fontSize: '0.95rem' }}>Email Address *</label>
                            <input
                                type="email"
                                required
                                style={{ padding: '12px', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)' }}
                                placeholder="you@example.com"
                                value={form.email}
                                onChange={e => setForm({ ...form, email: e.target.value })}
                            />
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <label style={{ fontWeight: 600, fontSize: '0.95rem' }}>Phone Number (Nepal) *</label>
                            <input
                                type="tel"
                                required
                                pattern="[0-9]{10}"
                                title="Please enter a valid 10-digit Nepal phone number"
                                style={{ padding: '12px', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)' }}
                                placeholder="e.g. 98XXXXXXXX"
                                value={form.phone}
                                onChange={e => setForm({ ...form, phone: e.target.value })}
                            />
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <label style={{ fontWeight: 600, fontSize: '0.95rem' }}>Full Delivery Address *</label>
                            <textarea
                                required
                                style={{ padding: '12px', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', minHeight: '100px' }}
                                placeholder="Street name, landmark, city"
                                value={form.address}
                                onChange={e => setForm({ ...form, address: e.target.value })}
                            />
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '10px' }}>
                            <label style={{ fontWeight: 600, fontSize: '0.95rem' }}>Payment Method *</label>
                            <select
                                value={selectedPayment}
                                onChange={(e) => setSelectedPayment(e.target.value)}
                                style={{
                                    padding: '14px',
                                    border: '1px solid var(--border-color)',
                                    borderRadius: 'var(--radius-md)',
                                    fontSize: '1rem',
                                    background: '#f8fafc',
                                    cursor: 'pointer'
                                }}
                            >
                                {paymentMethods.map(pm => (
                                    <option key={pm.id} value={pm.paymentName}>
                                        {pm.paymentName}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Display QR Code if selected payment method has one */}
                        {paymentMethods.find(pm => pm.paymentName === selectedPayment)?.qrCodeUrl && (
                            <div style={{ marginTop: '16px', padding: '20px', background: '#fff', border: '1px dashed #22c55e', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
                                <p style={{ fontWeight: 600, marginBottom: '12px', color: '#16a34a' }}>Scan to Pay via {selectedPayment}</p>
                                <Image
                                    src={paymentMethods.find(pm => pm.paymentName === selectedPayment)!.qrCodeUrl!}
                                    alt={`QR Code for ${selectedPayment}`}
                                    width={200}
                                    height={200}
                                    style={{ margin: '0 auto', borderRadius: '8px' }}
                                />
                                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '12px' }}>Please complete the payment before placing the order.</p>
                            </div>
                        )}

                        {error && <div style={{ color: '#ef4444', fontSize: '0.9rem' }}>{error}</div>}

                        <button type="submit" disabled={loading} className="btn-primary" style={{ marginTop: '16px', padding: '16px', fontSize: '1.1rem' }}>
                            {loading ? "Processing..." : "Place Order Now"}
                        </button>
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: '8px' }}>
                            Your data is secure. We will call you to confirm before shipping.
                        </p>
                    </form>
                </div>

                {/* Right: Order Summary */}
                <div className="card" style={{ padding: '32px', background: 'var(--bg-primary)', border: 'none' }}>
                    <h2 style={{ fontSize: '1.4rem', marginBottom: '24px' }}>Order Summary</h2>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '24px', paddingBottom: '24px', borderBottom: '1px solid var(--border-color)' }}>
                        {cartItems.map((item: any) => (
                            <div key={item.id} style={{ display: 'flex', gap: '16px' }}>
                                {item.imageUrl && (
                                    <Image src={item.imageUrl} alt={item.name} width={60} height={60} style={{ borderRadius: 'var(--radius-md)', objectFit: 'contain', background: '#fff' }} />
                                )}
                                <div style={{ flex: 1 }}>
                                    <div style={{ fontWeight: 500, fontSize: '0.9rem', lineHeight: 1.2, marginBottom: '4px' }}>{item.name}</div>
                                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Qty: {item.quantity}</div>
                                </div>
                                <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>
                                    Rs. {(item.price * item.quantity).toLocaleString('en-IN')}
                                </div>
                            </div>
                        ))}
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.2rem', fontWeight: 700 }}>
                        <span>Total</span>
                        <span style={{ color: '#ef4444' }}>Rs. {cartTotal.toLocaleString('en-IN')}</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
