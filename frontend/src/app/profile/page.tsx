"use client";

import { useSession, signOut } from "next-auth/react";
import Link from "next/link";
import Image from "next/image";

export default function ProfilePage() {
    const { data: session, status } = useSession();

    if (status === "loading") {
        return <div className="container" style={{ padding: '100px 0', textAlign: 'center' }}>Loading profile...</div>;
    }

    if (!session) {
        return (
            <div className="container auth-container" style={{ marginTop: '100px' }}>
                <h2>Access Denied</h2>
                <p style={{ color: 'var(--text-secondary)', marginTop: '16px' }}>Please login to view your profile.</p>
                <Link href="/" className="btn-primary" style={{ marginTop: '24px' }}>Return to Shop</Link>
            </div>
        );
    }

    return (
        <div className="container" style={{ padding: '60px 0', maxWidth: '600px' }}>
            <div className="card" style={{ padding: '40px', textAlign: 'center' }}>
                {session.user?.image && (
                    <Image
                        src={session.user.image}
                        alt="Profile Avatar"
                        width={100}
                        height={100}
                        style={{ borderRadius: '50%', margin: '0 auto 24px' }}
                    />
                )}
                <h1 style={{ fontSize: '1.8rem', marginBottom: '8px' }}>Welcome, {session.user?.name}</h1>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '32px' }}>{session.user?.email}</p>

                <div style={{ display: 'flex', gap: '16px', justifyContent: 'center' }}>
                    <Link href="/products" className="btn-primary">Browse Products</Link>
                    <button onClick={() => signOut({ callbackUrl: '/' })} className="btn-secondary">Logout</button>
                </div>
            </div>
        </div>
    );
}
