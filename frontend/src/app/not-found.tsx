import Link from "next/link";
import { ArrowLeft, Building2 } from "lucide-react";

export default function GlobalNotFoundPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-surface-grey px-4 py-16">
      <div className="max-w-md w-full bg-white rounded-lg border border-border-subtle shadow-sm p-8 text-center space-y-5">
        <div className="w-14 h-14 rounded-full bg-navy-primary mx-auto flex items-center justify-center border border-luxury-gold">
          <Building2 className="w-7 h-7 text-luxury-gold" />
        </div>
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
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-navy-primary text-white text-sm font-semibold hover:bg-navy-secondary"
          >
            <ArrowLeft className="w-4 h-4 text-luxury-gold" />
            <span>Back to Home</span>
          </Link>
          <Link
            href="/en/buy-property"
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-md border border-navy-primary text-navy-primary text-sm font-semibold hover:bg-surface-grey"
          >
            Browse Properties
          </Link>
        </div>
      </div>
    </div>
  );
}
