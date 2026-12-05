import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function GlobalNotFoundPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-surface-grey px-4 py-16">
      <div className="max-w-md w-full bg-white rounded-lg border border-border-subtle border-t-4 border-t-luxury-gold shadow-sm p-8 text-center space-y-5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/jds-logo.png"
          alt="JDS Properties"
          width={64}
          height={64}
          className="w-16 h-16 object-contain mx-auto"
        />
        <div className="text-4xl font-serif font-bold text-luxury-gold">404</div>
        <h1 className="font-serif text-2xl font-bold text-navy-primary">
          JDS Properties — Page Not Found
        </h1>
        <p className="text-sm text-ink-muted">
          The page or property listing you requested could not be found.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <Link
            href="/en"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-navy-primary text-white text-sm font-semibold hover:bg-navy-hover transition-colors"
          >
            <ArrowLeft className="w-4 h-4 text-luxury-gold" />
            <span>Back to Home</span>
          </Link>
          <Link
            href="/en/buy-property"
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-md bg-white border border-navy-primary text-navy-primary text-sm font-semibold hover:bg-surface-grey transition-colors"
          >
            Browse Properties
          </Link>
        </div>
      </div>
    </div>
  );
}
