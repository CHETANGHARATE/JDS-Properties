"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, MessageCircle, Phone, Save, Send, UserCheck } from "lucide-react";
import { apiRequest } from "@/lib/api-client";
import { AdminShell } from "@/components/admin/AdminShell";
import { useAdminAuth } from "@/components/admin/AdminAuthProvider";
import type { PaginatedResponse } from "@/types";
import type { AdminUser, EnquiryItem } from "@/types/admin";

const STATUS_OPTIONS = [
  "new",
  "assigned",
  "contacted",
  "follow_up_required",
  "site_visit_scheduled",
  "negotiation",
  "converted",
  "closed",
  "not_interested",
];

export default function AdminEnquiryDetailPage() {
  const params = useParams<{ id: string }>();
  const { hasPermission } = useAdminAuth();

  const [enquiry, setEnquiry] = useState<EnquiryItem | null>(null);
  const [teamUsers, setTeamUsers] = useState<AdminUser[]>([]);
  const [status, setStatus] = useState("new");
  const [followUpAt, setFollowUpAt] = useState("");
  const [statusComment, setStatusComment] = useState("");
  const [assignTo, setAssignTo] = useState("");
  const [assignNote, setAssignNote] = useState("");
  const [noteText, setNoteText] = useState("");
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadDetail = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest<{ data: EnquiryItem }>(`/admin/enquiries/${params.id}`);
      setEnquiry(res.data);
      setStatus(res.data.status);
      setFollowUpAt(res.data.follow_up_at ? res.data.follow_up_at.slice(0, 16) : "");
      setAssignTo(res.data.assignee ? String(res.data.assignee.id) : "");
    } finally {
      setLoading(false);
    }
  }, [params.id]);

  useEffect(() => {
    let active = true;
    apiRequest<{ data: EnquiryItem }>(`/admin/enquiries/${params.id}`)
      .then((res) => {
        if (!active) return;
        setEnquiry(res.data);
        setStatus(res.data.status);
        setFollowUpAt(res.data.follow_up_at ? res.data.follow_up_at.slice(0, 16) : "");
        setAssignTo(res.data.assignee ? String(res.data.assignee.id) : "");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    if (hasPermission("users.manage")) {
      apiRequest<PaginatedResponse<AdminUser>>("/admin/users?per_page=100&is_active=1")
        .then((res) => {
          if (active) setTeamUsers(res.data);
        })
        .catch(() => {});
    }
    return () => {
      active = false;
    };
  }, [params.id, hasPermission]);

  const handleUpdateStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiRequest<{ data: EnquiryItem; message: string }>(
      `/admin/enquiries/${params.id}`,
      {
        method: "PUT",
        body: JSON.stringify({
          status,
          follow_up_at: followUpAt || null,
          comment: statusComment || null,
        }),
      }
    );
    setEnquiry(res.data);
    setStatusComment("");
    setFeedback(res.message);
  };

  const handleAssign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignTo) return;
    const res = await apiRequest<{ data: EnquiryItem; message: string }>(
      `/admin/enquiries/${params.id}/assign`,
      {
        method: "POST",
        body: JSON.stringify({
          assigned_to: Number(assignTo),
          note: assignNote || null,
        }),
      }
    );
    setEnquiry(res.data);
    setAssignNote("");
    setFeedback(res.message);
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    await apiRequest(`/admin/enquiries/${params.id}/notes`, {
      method: "POST",
      body: JSON.stringify({ note: noteText }),
    });
    setNoteText("");
    await loadDetail();
    setFeedback("Internal note added.");
  };

  return (
    <AdminShell title={enquiry ? `Enquiry ${enquiry.reference_number}` : "Enquiry Details"}>
      <div className="space-y-6 max-w-6xl">
        <Link
          href="/admin/enquiries"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy-primary hover:text-luxury-gold-hover"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Enquiries</span>
        </Link>

        {feedback && (
          <div className="p-3 rounded-md bg-emerald-50 border border-emerald-200 text-xs text-emerald-700">
            {feedback}
          </div>
        )}

        {loading || !enquiry ? (
          <div className="p-8 bg-white rounded-lg border text-sm text-ink-muted">
            Loading enquiry...
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left: Customer, Property & History */}
            <div className="lg:col-span-7 space-y-6">
              <div className="bg-white rounded-lg border border-border-subtle p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border-subtle pb-4">
                  <div>
                    <div className="text-xs font-bold text-luxury-gold-hover">
                      {enquiry.reference_number}
                    </div>
                    <h2 className="font-serif text-2xl font-bold text-navy-primary">
                      {enquiry.full_name}
                    </h2>
                    <div className="text-xs text-ink-muted mt-1">
                      Received {new Date(enquiry.created_at).toLocaleString()} &bull; Language:{" "}
                      <span className="uppercase font-semibold">{enquiry.preferred_language}</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <a
                      href={`tel:${enquiry.mobile_number}`}
                      className="px-3 py-2 rounded-md bg-navy-primary text-white text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      <Phone className="w-3.5 h-3.5 text-luxury-gold" />
                      <span>Call</span>
                    </a>
                    <a
                      href={`https://wa.me/${enquiry.mobile_number.replace(/[^0-9]/g, "")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-2 rounded-md bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </a>
                  </div>
                </div>

                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  <div>
                    <dt className="text-xs text-ink-muted">Mobile</dt>
                    <dd className="font-semibold text-navy-primary">{enquiry.mobile_number}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-ink-muted">Email</dt>
                    <dd className="font-semibold text-ink-dark">{enquiry.email || "—"}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-ink-muted">Enquiry Type</dt>
                    <dd className="capitalize font-medium">{enquiry.enquiry_type.replace(/_/g, " ")}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-ink-muted">Preferred Contact</dt>
                    <dd className="capitalize">{enquiry.preferred_contact_method || "—"}</dd>
                  </div>
                  {enquiry.property_code_snapshot && (
                    <div className="sm:col-span-2">
                      <dt className="text-xs text-ink-muted">Interested Property</dt>
                      <dd className="font-semibold text-navy-primary">
                        {enquiry.property_code_snapshot} — {enquiry.property_title_snapshot}
                      </dd>
                    </div>
                  )}
                  {enquiry.preferred_location && (
                    <div>
                      <dt className="text-xs text-ink-muted">Location</dt>
                      <dd>{enquiry.preferred_location}</dd>
                    </div>
                  )}
                  {(enquiry.budget_max || enquiry.expected_price) && (
                    <div>
                      <dt className="text-xs text-ink-muted">
                        {enquiry.expected_price ? "Expected Selling Price" : "Budget"}
                      </dt>
                      <dd className="font-semibold text-navy-primary">
                        ₹ {Number(enquiry.budget_max || enquiry.expected_price).toLocaleString("en-IN")}
                      </dd>
                    </div>
                  )}
                  {enquiry.property_category_input && (
                    <div>
                      <dt className="text-xs text-ink-muted">Submitted Category</dt>
                      <dd>{enquiry.property_category_input}</dd>
                    </div>
                  )}
                  {enquiry.property_area_input && (
                    <div>
                      <dt className="text-xs text-ink-muted">Submitted Area</dt>
                      <dd>{enquiry.property_area_input}</dd>
                    </div>
                  )}
                  {enquiry.message && (
                    <div className="sm:col-span-2 pt-2 border-t border-border-subtle">
                      <dt className="text-xs text-ink-muted mb-1">Visitor Message</dt>
                      <dd className="text-ink-dark whitespace-pre-line">{enquiry.message}</dd>
                    </div>
                  )}
                  {enquiry.attachment_url && (
                    <div className="sm:col-span-2 pt-2">
                      <dt className="text-xs text-ink-muted mb-1">Uploaded Attachment</dt>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={enquiry.attachment_url}
                        alt="Seller attachment"
                        className="max-h-56 rounded border border-border-subtle"
                      />
                    </div>
                  )}
                </dl>
              </div>

              {/* Internal Notes */}
              <div className="bg-white rounded-lg border border-border-subtle p-6 space-y-4">
                <h3 className="font-serif text-lg font-bold text-navy-primary">
                  Internal Team Notes (Private)
                </h3>

                {hasPermission("enquiries.notes") && (
                  <form onSubmit={handleAddNote} className="space-y-2">
                    <textarea
                      rows={3}
                      required
                      value={noteText}
                      onChange={(e) => setNoteText(e.target.value)}
                      placeholder="Add private follow-up or negotiation note..."
                      className="w-full rounded-md border border-border-subtle p-3 text-sm"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-md bg-navy-primary text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5 text-luxury-gold" />
                      <span>Add Note</span>
                    </button>
                  </form>
                )}

                <div className="space-y-2.5">
                  {enquiry.notes && enquiry.notes.length > 0 ? (
                    enquiry.notes.map((n) => (
                      <div key={n.id} className="p-3 rounded bg-surface-grey/60 border border-border-subtle text-xs space-y-1">
                        <div className="flex justify-between text-ink-muted">
                          <span className="font-semibold text-navy-primary">{n.author?.name ?? "Admin"}</span>
                          <span>{new Date(n.created_at).toLocaleString()}</span>
                        </div>
                        <p className="text-ink-dark">{n.note}</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-ink-muted">No internal notes yet.</p>
                  )}
                </div>
              </div>
            </div>

            {/* Right: Status, Assignment & Timeline */}
            <div className="lg:col-span-5 space-y-6">
              {hasPermission("enquiries.update_status") && (
                <form
                  onSubmit={handleUpdateStatus}
                  className="bg-white rounded-lg border border-border-subtle p-6 space-y-4"
                >
                  <h3 className="font-serif text-lg font-bold text-navy-primary">
                    Update Status & Follow-Up
                  </h3>
                  <div>
                    <label className="block text-xs font-semibold text-navy-primary mb-1">
                      CRM Status
                    </label>
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value)}
                      className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm bg-white capitalize"
                    >
                      {STATUS_OPTIONS.map((st) => (
                        <option key={st} value={st}>
                          {st.replace(/_/g, " ")}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-navy-primary mb-1">
                      Follow-Up Date & Time
                    </label>
                    <input
                      type="datetime-local"
                      value={followUpAt}
                      onChange={(e) => setFollowUpAt(e.target.value)}
                      className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-navy-primary mb-1">
                      Status Comment (optional)
                    </label>
                    <input
                      type="text"
                      value={statusComment}
                      onChange={(e) => setStatusComment(e.target.value)}
                      className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full h-10 rounded-md bg-navy-primary text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Save className="w-4 h-4 text-luxury-gold" />
                    <span>Save Status</span>
                  </button>
                </form>
              )}

              {hasPermission("enquiries.assign") && teamUsers.length > 0 && (
                <form
                  onSubmit={handleAssign}
                  className="bg-white rounded-lg border border-border-subtle p-6 space-y-4"
                >
                  <h3 className="font-serif text-lg font-bold text-navy-primary">
                    Assign Team Member
                  </h3>
                  <select
                    value={assignTo}
                    onChange={(e) => setAssignTo(e.target.value)}
                    className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm bg-white"
                  >
                    <option value="">-- Select Team Member --</option>
                    {teamUsers.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} ({u.roles[0]?.name ?? "User"})
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={assignNote}
                    onChange={(e) => setAssignNote(e.target.value)}
                    placeholder="Assignment note (optional)"
                    className="w-full h-10 rounded-md border border-border-subtle px-3 text-sm"
                  />
                  <button
                    type="submit"
                    className="w-full h-10 rounded-md bg-luxury-gold text-navy-primary text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <UserCheck className="w-4 h-4" />
                    <span>Assign Enquiry</span>
                  </button>
                </form>
              )}

              {/* History Timeline */}
              <div className="bg-white rounded-lg border border-border-subtle p-6 space-y-3">
                <h3 className="font-serif text-lg font-bold text-navy-primary">
                  Status & Assignment History
                </h3>
                <div className="space-y-2.5 text-xs">
                  {enquiry.status_histories?.map((h) => (
                    <div key={h.id} className="p-2.5 rounded bg-surface-grey/60 border-l-2 border-luxury-gold">
                      <div className="font-semibold text-navy-primary capitalize">
                        {h.from_status ? `${h.from_status.replace(/_/g, " ")} → ` : ""}
                        {h.to_status.replace(/_/g, " ")}
                      </div>
                      {h.comment && <div className="text-ink-dark mt-0.5">{h.comment}</div>}
                      <div className="text-ink-muted mt-0.5">
                        {h.changed_by?.name ?? "System"} &bull; {new Date(h.created_at).toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminShell>
  );
}
