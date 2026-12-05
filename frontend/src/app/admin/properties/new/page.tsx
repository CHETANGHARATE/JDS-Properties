"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { PropertyEditorForm } from "@/components/admin/PropertyEditorForm";

export default function NewPropertyPage() {
  return (
    <AdminShell title="Add New Property">
      <div className="space-y-4">
        <Link
          href="/admin/properties"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy-primary hover:text-luxury-gold-hover"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Properties</span>
        </Link>
        <PropertyEditorForm />
      </div>
    </AdminShell>
  );
}
