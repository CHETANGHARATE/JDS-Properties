import type { Locale, PropertyItem } from "./index";

export interface AdminRoleSummary {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  is_system?: boolean;
  users_count?: number;
  permissions?: AdminPermissionItem[];
}

export interface AdminPermissionItem {
  id: number;
  name: string;
  slug: string;
  module: string;
}

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  is_active: boolean;
  last_login_at: string | null;
  last_login_ip: string | null;
  roles: AdminRoleSummary[];
  permissions: string[];
  created_at: string | null;
}

export interface EnquiryNoteItem {
  id: number;
  note: string;
  author: { id: number; name: string } | null;
  created_at: string;
}

export interface EnquiryAssignmentItem {
  id: number;
  assigned_by: { id: number; name: string } | null;
  assigned_to: { id: number; name: string } | null;
  note: string | null;
  created_at: string;
}

export interface EnquiryStatusHistoryItem {
  id: number;
  from_status: string | null;
  to_status: string;
  comment: string | null;
  changed_by: { id: number; name: string } | null;
  created_at: string;
}

export interface EnquiryItem {
  id: number;
  reference_number: string;
  enquiry_type: string;
  property_id: number | null;
  property_code_snapshot: string | null;
  property_title_snapshot: string | null;
  property_url_snapshot: string | null;
  full_name: string;
  mobile_number: string;
  email: string | null;
  preferred_contact_method: string | null;
  preferred_location: string | null;
  budget_min: number | null;
  budget_max: number | null;
  expected_price: number | null;
  property_category_input: string | null;
  property_area_input: string | null;
  message: string | null;
  attachment_url: string | null;
  source_page: string | null;
  preferred_language: Locale;
  status: string;
  follow_up_at: string | null;
  assignee: { id: number; name: string; email: string } | null;
  notes?: EnquiryNoteItem[];
  assignments?: EnquiryAssignmentItem[];
  status_histories?: EnquiryStatusHistoryItem[];
  created_at: string;
  updated_at: string;
}

export interface DashboardData {
  stats: {
    total_properties: number;
    published_properties: number;
    draft_properties: number;
    sold_properties: number;
    rented_properties: number;
    total_enquiries: number;
    new_enquiries: number;
    contacted_enquiries: number;
    pending_followups: number;
    converted_leads: number;
  };
  recent_enquiries: EnquiryItem[];
  latest_properties: PropertyItem[];
  monthly_enquiry_chart: Array<{ month: string; key: string; count: number }>;
  property_category_stats: Array<{ slug: string; name: string; count: number }>;
  enquiry_source_stats: Array<{ type: string; label: string; count: number }>;
  followup_reminders: EnquiryItem[];
}

export interface EmailSettingsData {
  id: number;
  mailer: "smtp" | "log";
  host: string | null;
  port: number;
  username: string | null;
  has_password: boolean;
  encryption: "tls" | "ssl" | "none" | null;
  from_address: string | null;
  from_name: string | null;
  admin_recipients: string[];
  send_customer_ack: boolean;
  is_active: boolean;
  updated_at: string | null;
}

export interface AuditLogItem {
  id: number;
  action: string;
  entity_type: string | null;
  entity_id: number | null;
  old_values: Record<string, unknown> | null;
  new_values: Record<string, unknown> | null;
  ip_address: string | null;
  user: { id: number; name: string; email: string } | null;
  created_at: string;
}

export interface WebsiteSettingRow {
  setting_key: string;
  setting_group: string;
  value: string | string[];
  is_public: boolean;
  updated_at: string | null;
}
