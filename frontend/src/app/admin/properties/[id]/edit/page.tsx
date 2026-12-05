"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { apiRequest } from "@/lib/api-client";
import { AdminShell } from "@/components/admin/AdminShell";
import { PropertyEditorForm } from "@/components/admin/PropertyEditorForm";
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
          <PropertyEditorForm existingProperty={property} />
        ) : (
          <div className="p-8 bg-white rounded-lg border text-sm text-red-600">
            Property not found.
          </div>
        )}
      </div>
    </AdminShell>
  );
}
