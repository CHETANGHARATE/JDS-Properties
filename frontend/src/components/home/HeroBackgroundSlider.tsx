"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export interface HeroSlide {
  src: string;
  alt: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    src: "/images/hero-property.jpg",
    alt: "JDS Properties luxury residential estate twilight view",
  },
  {
    src: "/images/hero/hero-penthouse.jpg",
    alt: "Modern high-rise residential apartments with glass balconies",
  },
  {
    src: "/images/hero/hero-villa.jpg",
    alt: "Contemporary luxury private villa with swimming pool",
  },
  {
    src: "/images/hero/hero-commercial.jpg",
    alt: "Illuminated commercial office building facade at dusk",
  },
  {
    src: "/images/hero/hero-land.jpg",
    alt: "Modern luxury duplex residence architecture against blue sky",
  },
];

const AUTO_SLIDE_MS = 2000;

export function HeroBackgroundSlider() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => setReducedMotion(mq.matches);
    syncMotion();
    mq.addEventListener("change", syncMotion);
    return () => mq.removeEventListener("change", syncMotion);
  }, []);

  // Preload the next slide image to eliminate transition flicker
  useEffect(() => {
    const nextIdx = (activeIndex + 1) % HERO_SLIDES.length;
    const preloader = new window.Image();
    preloader.src = HERO_SLIDES[nextIdx].src;
  }, [activeIndex]);

  // Automatic 2-second crossfade timer (paused when reduced-motion is active)
  useEffect(() => {
    if (reducedMotion) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, AUTO_SLIDE_MS);
    return () => window.clearInterval(timer);
  }, [reducedMotion, activeIndex]);

  const goPrev = () => {
    setActiveIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
  };

  return (
    <>
      <div className="absolute inset-0 overflow-hidden bg-navy-secondary" aria-hidden="true">
        {HERO_SLIDES.map((slide, idx) => {
          const isActive = idx === activeIndex;
          return (
            <div
              key={slide.src}
              className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                isActive ? "opacity-100 z-[1]" : "opacity-0 z-0"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={slide.src}
                alt=""
                loading={idx === 0 ? "eager" : "lazy"}
                decoding="async"
                fetchPriority={idx === 0 ? "high" : "auto"}
                className={`w-full h-full object-cover object-center ${
                  !reducedMotion && isActive ? "jds-ken-burns" : ""
                }`}
              />
            </div>
          );
        })}

        {/* Subtle Navy Gradient Overlay (~40-50% across center/right, ~65% behind left headline for crisp text readability) */}
        <div className="absolute inset-0 z-[2] bg-gradient-to-r from-navy-secondary/65 via-navy-secondary/45 to-navy-primary/30" />
        <div className="absolute inset-0 z-[2] bg-gradient-to-t from-navy-secondary/40 via-transparent to-navy-secondary/20" />
      </div>

      {/* Subtle Slider Controls & Pagination Indicators */}
      <div className="absolute bottom-3.5 right-4 sm:right-6 lg:right-8 z-20 flex items-center gap-2">
        <button
          type="button"
          onClick={goPrev}
          aria-label="Previous hero slide"
          className="w-7 h-7 rounded-full bg-navy-secondary/70 border border-white/25 text-white hover:border-luxury-gold hover:text-luxury-gold inline-flex items-center justify-center transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>

        <div
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-navy-secondary/65 border border-white/15 backdrop-blur-xs"
          role="tablist"
          aria-label="Hero slide indicators"
        >
          {HERO_SLIDES.map((slide, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={slide.src}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`Slide ${idx + 1} of ${HERO_SLIDES.length}`}
                onClick={() => setActiveIndex(idx)}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                  isActive
                    ? "w-6 bg-luxury-gold"
                    : "w-1.5 bg-white/50 hover:bg-white/80"
                }`}
              />
            );
          })}
        </div>

        <button
          type="button"
          onClick={goNext}
          aria-label="Next hero slide"
          className="w-7 h-7 rounded-full bg-navy-secondary/70 border border-white/25 text-white hover:border-luxury-gold hover:text-luxury-gold inline-flex items-center justify-center transition-colors cursor-pointer"
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </>
  );
}
