"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Handshake,
  Home,
  KeyRound,
  MapPin,
  Trees,
} from "lucide-react";

export type ServiceIconVariant = "buy" | "sell" | "rent" | "land" | "farmhouse" | "visit";

export interface ServiceItemData {
  id: ServiceIconVariant;
  title: string;
  desc: string;
  href: string;
}

interface AnimatedServicesGridProps {
  items: ServiceItemData[];
}

const ANIMATION_CLASS_BY_VARIANT: Record<ServiceIconVariant, string> = {
  buy: "jds-service-float",
  sell: "jds-service-pulse",
  rent: "jds-service-turn",
  land: "jds-service-drop",
  farmhouse: "jds-service-sway",
  visit: "jds-service-check",
};

function renderServiceIcon(variant: ServiceIconVariant, activeClass: string) {
  const baseClass = `w-5 h-5 text-navy-primary group-hover:text-luxury-gold transition-all duration-500 ${activeClass}`;
  switch (variant) {
    case "buy":
      return <Home className={baseClass} />;
    case "sell":
      return <Handshake className={baseClass} />;
    case "rent":
      return <KeyRound className={baseClass} />;
    case "land":
      return <MapPin className={baseClass} />;
    case "farmhouse":
      return <Trees className={baseClass} />;
    case "visit":
      return <CheckCircle2 className={baseClass} />;
  }
}

export function AnimatedServicesGrid({ items }: AnimatedServicesGridProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches || typeof IntersectionObserver === "undefined") {
      const raf = window.requestAnimationFrame(() => setInView(true));
      return () => window.cancelAnimationFrame(raf);
    }

    const node = containerRef.current;
    if (!node) return;

    const checkInOrAboveView = () => {
      if (node.getBoundingClientRect().top <= window.innerHeight * 1.05) {
        setInView(true);
        return true;
      }
      return false;
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting) || checkInOrAboveView()) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.01, rootMargin: "0px 0px 80px 0px" }
    );

    observer.observe(node);
    window.addEventListener("scroll", checkInOrAboveView, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", checkInOrAboveView);
    };
  }, []);

  return (
    <div ref={containerRef} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {items.map((srv, idx) => {
        const animClass = inView ? ANIMATION_CLASS_BY_VARIANT[srv.id] : "";
        return (
          <Link
            key={srv.title}
            href={srv.href}
            style={inView ? { transitionDelay: `${idx * 70}ms` } : undefined}
            className={`group p-6 rounded-lg bg-white border border-border-subtle hover:border-luxury-gold hover:shadow-md hover:-translate-y-1 transition-all duration-500 space-y-3 ${
              inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="w-11 h-11 rounded-lg bg-navy-primary/5 group-hover:bg-navy-primary border border-border-subtle group-hover:border-luxury-gold flex items-center justify-center transition-all duration-300 shadow-2xs">
                {renderServiceIcon(srv.id, animClass)}
              </div>
              <ArrowRight
                className="w-4 h-4 text-ink-muted/40 group-hover:text-luxury-gold group-hover:translate-x-1 transition-all duration-300"
                aria-hidden="true"
              />
            </div>
            <h3 className="font-serif text-xl font-bold text-navy-primary group-hover:text-navy-hover transition-colors">
              {srv.title}
            </h3>
            <p className="text-sm text-ink-muted leading-relaxed">{srv.desc}</p>
          </Link>
        );
      })}
    </div>
  );
}
