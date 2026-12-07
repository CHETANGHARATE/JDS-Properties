"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { apiRequest } from "@/lib/api-client";
import { AdminShell } from "@/components/admin/AdminShell";
import { PropertyEditorForm } from "@/components/admin/PropertyEditorForm";
import { isSampleListing } from "@/lib/property-media";
import type { PropertyItem } from "@/types";

export default function EditPropertyPage() {
  const params = useParams<{ id: string }>();
  const [property, setProperty] = useState<PropertyItem | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<{ data: PropertyItem }>(`/admin/properties/${params.id}`)
      .then((res) => setProperty(res.data))
      .finally(() => setLoading(false));
  }, [params.id]);

  return (
    <AdminShell title={property ? `Edit ${property.property_code}` : "Edit Property"}>
      <div className="space-y-4">
        <Link
          href="/admin/properties"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy-primary hover:text-luxury-gold-hover"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Properties</span>
        </Link>

        {loading ? (
          <div className="p-8 bg-white rounded-lg border text-sm text-ink-muted">
            Loading property details...
          </div>
        ) : property ? (
          <div className="space-y-4">
            {isSampleListing(property.property_code) && (
              <div className="rounded-md border border-luxury-gold/40 bg-luxury-gold/10 px-4 py-2.5 text-xs text-navy-primary flex items-center gap-2">
                <span className="px-1.5 py-0.5 rounded bg-luxury-gold/25 text-navy-secondary border border-luxury-gold/50 text-[10px] font-semibold uppercase tracking-wide">
                  Sample
                </span>
                <span>
                  This is a starter showcase listing ({property.property_code}). You can update its
                  details, upload custom photography, unpublish, or delete it anytime.
                </span>
              </div>
            )}
            <PropertyEditorForm existingProperty={property} />
          </div>
        ) : (
          <div className="p-8 bg-white rounded-lg border text-sm text-red-600">
            Property not found.
          </div>
        )}
      </div>
    </AdminShell>
  );
}
