"use client";

import { useState, useEffect } from "react";
import Image from "next/image";

type BannerProps = {
    id: number;
    title?: string;
    image?: { url: string; alternativeText?: string | null } | null;
    link?: string | null;
};

export default function BannerCarousel({ banners }: { banners: BannerProps[] }) {
    const [currentIndex, setCurrentIndex] = useState(0);

    useEffect(() => {
        if (!banners || banners.length <= 1) return;

        const interval = setInterval(() => {
            setCurrentIndex((prev) => (prev + 1) % banners.length);
        }, 5000); // Change banner every 5 seconds

        return () => clearInterval(interval);
    }, [banners]);

    if (!banners || banners.length === 0) {
        return (
            <div className="hero-carousel" style={{ position: 'relative', width: '100%', height: '400px' }}>
                <Image
                    src="https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=2148"
                    alt="Default Banner"
                    fill
                    priority
                    style={{ objectFit: 'cover' }}
                />
            </div>
        );
    }

    return (
        <div className="hero-carousel" style={{ position: 'relative', width: '100%', height: '400px', overflow: 'hidden', borderRadius: 'var(--radius-xl)' }}>
            {banners.map((b, index) => {
                const isActive = index === currentIndex;
                return (
                    <div
                        key={b.id}
                        style={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            width: '100%',
                            height: '100%',
                            opacity: isActive ? 1 : 0,
                            transition: 'opacity 0.8s ease-in-out',
                            zIndex: isActive ? 10 : 1
                        }}
                    >
                        {b.image && (
                            <Image
                                src={b.image.url}
                                alt={b.image.alternativeText || b.title || `Banner ${index + 1}`}
                                fill
                                priority={index === 0}
                                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 100vw, 100vw"
                                style={{ objectFit: 'cover', objectPosition: 'center' }}
                            />
                        )}

                        {/* Optional Banner Text Overlay */}
                        {b.link && isActive && (
                            <div style={{ position: 'absolute', bottom: '40px', left: '40px', background: 'rgba(0,0,0,0.5)', padding: '20px', borderRadius: '8px', color: '#fff' }}>
                                <a href={b.link} className="btn-primary" style={{ display: 'inline-block' }}>Shop Now</a>
                            </div>
                        )}
                    </div>
                );
            })}

            {/* Slide Indicators */}
            {banners.length > 1 && (
                <div style={{ position: 'absolute', bottom: '20px', left: '50%', transform: 'translateX(-50%)', zIndex: 20, display: 'flex', gap: '8px' }}>
                    {banners.map((_, index) => (
                        <button
                            key={index}
                            onClick={() => setCurrentIndex(index)}
                            style={{
                                width: '12px',
                                height: '12px',
                                borderRadius: '50%',
                                background: index === currentIndex ? '#fff' : 'rgba(255,255,255,0.5)',
                                border: 'none',
                                cursor: 'pointer',
                                transition: 'background 0.3s ease'
                            }}
                            aria-label={`Go to slide ${index + 1}`}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}
