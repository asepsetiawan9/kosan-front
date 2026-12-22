export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  nik?: string;
  wa_number?: string | null;
  wa_opt_in?: boolean;
  role: 'admin' | 'penyewa';
  is_active?: boolean;
  must_change_password: boolean;
  active_tenancies_count?: number;
  is_self?: boolean;
  last_login_at?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface UserSummary {
  total: number;
  admins: number;
  tenants: number;
  inactive: number;
}


export interface Facility {
  id: string;
  name: string;
  icon_identifier?: string;
  category: 'kamar' | 'kamar_mandi' | 'umum';
  created_at?: string;
}

export interface RoomImage {
  id: string;
  image_path: string;
  url?: string;
  media_type?: 'image' | 'video';
  video_thumbnail_path?: string | null;
  video_thumbnail_url?: string | null;
  video_duration?: number | null;
  is_primary: boolean;
  order: number;
}

export interface PropertyMedia {
  id: string;
  property_id: string;
  media_type: 'image' | 'video';
  file_path: string;
  url: string;
  thumbnail_path?: string | null;
  thumbnail_url?: string | null;
  title?: string | null;
  description?: string | null;
  sort_order: number;
  is_featured: boolean;
  created_at?: string;
}

export interface Property {
  id: string;
  name: string;
  address: string;
  city?: string | null;
  province?: string | null;
  postal_code?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  google_maps_url?: string | null;
  tiktok_url?: string | null;
  owner_name: string;
  owner_phone?: string | null;
  owner_email?: string | null;
  managed_by?: string | null;
  total_rooms?: number;
  available_rooms?: number;
  occupied_rooms?: number;
  min_price?: number | null;
  max_price?: number | null;
  media?: PropertyMedia[];
  featured_media?: PropertyMedia[];
  rooms?: Room[];
  facilities?: Facility[];
  created_at?: string;
  updated_at?: string;
}

export interface Owner {
  id: string;
  name: string;
  phone?: string | null;
  email?: string | null;
  npwp?: string | null;
  address?: string | null;
  bank_name?: string | null;
  bank_account_number?: string | null;
  bank_account_holder?: string | null;
  notes?: string | null;
  is_active: boolean;
  total_rooms?: number;
  occupied_rooms?: number;
  available_rooms?: number;
  created_at?: string;
  updated_at?: string;
}

export interface Room {
  id: string;
  property_id?: string | null;
  owner_id?: string | null;
  property?: Property | {
    id: string;
    name: string;
    city?: string | null;
    address?: string | null;
    google_maps_url?: string | null;
  } | null;
  owner?: Owner | {
    id: string;
    name: string;
    phone?: string | null;
    email?: string | null;
  } | null;
  room_number: string;
  name: string;
  type: 'standar' | 'deluxe' | 'vip' | 'paviliun';
  base_price: number;
  description?: string;
  status: 'kosong' | 'dipesan' | 'terisi' | 'maintenance';
  primary_image?: string;
  images?: RoomImage[];
  facilities?: Facility[];
  active_tenancy?: {
    id: string;
    tenant_name: string;
    tenant_phone: string;
    start_date: string;
  } | null;
  created_at?: string;
}

export interface Tenancy {
  id: string;
  room_id: string;
  user_id?: string;
  tenant_name: string;
  tenant_phone: string;
  tenant_email?: string;
  tenant_nik?: string | null;
  tenant_birth_date?: string | null;
  tenant_address?: string | null;
  tenant_occupation?: string | null;
  tenant_workplace?: string | null;
  document_type?: string | null;
  document_original_name?: string | null;
  document_url?: string | null;
  start_date: string;
  end_date?: string;
  billing_due_day: number;
  deposit_amount: number;
  deposit_status: 'ditahan' | 'dikembalikan' | 'dipotong';
  status: 'aktif' | 'selesai' | 'dibatalkan';
  deposit_deduction?: number;
  deduction_reason?: string;
  checkout_date?: string;
  room?: Room;
  invoices?: Invoice[];
  created_at?: string;
}

export interface InvoiceItem {
  id?: string;
  description: string;
  amount: number;
  item_type: 'sewa' | 'deposit' | 'listrik' | 'air' | 'denda' | 'lain_lain';
}

export interface PaymentPromise {
  id: string;
  invoice_id: string;
  tenancy_id: string;
  promised_date: string;
  promised_amount: number;
  notes?: string | null;
  status: 'aktif' | 'ditepati' | 'diingkari';
  invoice?: {
    id: string;
    invoice_number: string;
    period: string;
    total_amount: number;
    paid_amount: number;
    status: string;
    due_date: string;
  } | null;
  tenancy?: {
    id: string;
    tenant_name: string;
    tenant_phone: string;
    room?: {
      id: string;
      room_number: string;
      name: string;
      property?: {
        id: string;
        name: string;
      } | null;
    } | null;
  } | null;
  created_at?: string;
}

export interface Invoice {
  id: string;
  tenancy_id: string;
  invoice_number: string;
  period: string;
  total_amount: number;
  paid_amount: number;
  remaining_amount?: number;
  status: 'belum_bayar' | 'sebagian_dibayar' | 'menunggu_verifikasi' | 'lunas' | 'terlambat' | 'dibatalkan';
  due_date: string;
  due_date_1?: string;
  due_date_2?: string | null;
  due_date_3?: string | null;
  due_stage?: 'sebelum_jt' | 'jt_1' | 'jt_2' | 'jt_3' | 'lunas';
  tenancy?: Tenancy;
  items?: InvoiceItem[];
  active_promise?: {
    id: string;
    promised_date: string;
    promised_amount: number;
    notes?: string | null;
    status: 'aktif' | 'ditepati' | 'diingkari';
  } | null;
  payment_promises?: PaymentPromise[];
  payments?: Payment[];
  created_at?: string;
}

export interface BookingNegotiation {
  id: string;
  party: 'admin' | 'calon_penghuni';
  offered_price: number;
  notes?: string | null;
  created_at?: string;
}

export interface Booking {
  id: string;
  room_id: string;
  name: string;
  phone: string;
  email?: string | null;
  requested_move_in: string;
  offered_price?: number | null;
  agreed_price?: number | null;
  negotiation_notes?: string | null;
  status: 'menunggu' | 'disetujui' | 'ditolak' | 'dibatalkan';
  rejection_reason?: string | null;
  expires_at: string;
  created_at: string;
  ktp_preview_url?: string | null;
  ktp_mime?: string | null;
  room?: {
    id: string;
    room_number: string;
    name: string;
    type: string;
    base_price: number;
    status: string;
    primary_image?: string;
    property?: {
      id: string;
      name: string;
    } | null;
  };
  negotiations?: BookingNegotiation[];
}

export type ComplaintCategory = 'fasilitas_rusak' | 'kebersihan' | 'keamanan' | 'lainnya';
export type ComplaintStatus = 'baru' | 'diproses' | 'selesai';

export type PublicComplaintCategory = 'fasilitas_rusak' | 'kebersihan' | 'keamanan' | 'air_listrik' | 'lainnya';
export type PublicComplaintStatus = 'baru' | 'diproses' | 'selesai' | 'ditolak';

export interface PublicComplaint {
  id: string;
  reporter_name: string;
  reporter_phone: string;
  property_id?: string | null;
  property?: {
    id: string;
    name: string;
    address?: string;
  } | null;
  room_number?: string | null;
  category: PublicComplaintCategory;
  description: string;
  photos?: string[] | null;
  status: PublicComplaintStatus;
  admin_response?: string | null;
  resolved_at?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface Complaint {
  id: string;
  tenancy_id: string;
  category: ComplaintCategory;
  description: string;
  photo?: string | null;
  photo_url?: string | null;
  status: ComplaintStatus;
  admin_response?: string | null;
  resolved_at?: string | null;
  created_at?: string;
  tenancy?: {
    id: string;
    tenant_name: string;
    tenant_phone: string;
    tenant_email?: string;
    room?: {
      id: string;
      room_number: string;
      name: string;
      type: string;
    } | null;
  };
}

export interface PaymentSummary {
  total_count: number;
  success_count: number;
  success_amount: number;
  pending_count: number;
  pending_amount: number;
  failed_count: number;
  failed_amount: number;
}

export type DocumentType = 'ktp' | 'kk' | 'sim' | 'lainnya';

export interface TenantDocument {
  id: string;
  user_id: string;
  document_type: DocumentType;
  original_filename?: string;
  mime_type?: string;
  file_size?: number;
  is_verified: boolean;
  verified_at?: string | null;
  verified_by?: {
    id: string;
    name: string;
  } | null;
  notes?: string | null;
  stream_url?: string;
  created_at: string;
  updated_at?: string;
}

export interface TenantProfile {
  id: string;
  name: string;
  email: string;
  phone?: string;
  nik?: string;
  role: string;
  must_change_password: boolean;
  has_active_tenancy: boolean;
  documents?: TenantDocument[];
  active_tenancy?: {
    id: string;
    start_date?: string;
    end_date?: string;
    billing_due_day: number;
    deposit_amount: number;
    deposit_status: string;
    status: string;
    room?: {
      id: string;
      room_number: string;
      name: string;
      type: string;
      base_price: number;
      facilities?: Facility[];
    } | null;
  } | null;
  stats?: {
    unpaid_invoices_count: number;
    total_unpaid_amount: number;
    pending_complaints_count: number;
  };
  created_at?: string;
}

export type PaymentMethod = 'gateway' | 'manual_transfer';
export type PaymentStatus = 'pending' | 'success' | 'failed';

export interface Payment {
  id: string;
  invoice_id: string;
  amount: number;
  method: PaymentMethod;
  source?: 'whatsapp' | 'manual_admin' | 'web';
  gateway_provider?: string | null;
  gateway_transaction_id?: string | null;
  proof_url?: string | null;
  proof_mime?: string | null;
  proof_size?: number | null;
  proof_sha256?: string | null;
  claimed_amount?: number | null;
  is_duplicate_suspect?: boolean;
  reject_reason?: string | null;
  wa_message_id?: string | null;
  status: PaymentStatus;
  verified_at?: string | null;
  verified_by?: {
    id: string;
    name: string;
    email: string;
  } | null;
  notes?: string | null;
  created_at?: string;
  invoice?: {
    id: string;
    invoice_number: string;
    period: string;
    total_amount: number;
    paid_amount: number;
    status: string;
    due_date: string;
    tenancy?: {
      id: string;
      tenant_name: string;
      tenant_phone: string;
      tenant_email?: string;
      room?: {
        id: string;
        property_id?: string | null;
        room_number: string;
        name: string;
        type: string;
        property?: {
          id: string;
          name: string;
        } | null;
      } | null;
    } | null;
  };
}

export interface PaymentSummary {
  total_count: number;
  success_count: number;
  success_amount: number;
  pending_count: number;
  pending_amount: number;
  failed_count: number;
  failed_amount: number;
}

export type ContractStatus = 'draf' | 'dikirim' | 'ditandatangani';

export interface Contract {
  id: string;
  tenancy_id: string;
  contract_number: string;
  status: ContractStatus;
  signed_at?: string | null;
  is_signed: boolean;
  stream_url: string;
  created_at: string;
  tenancy?: {
    id: string;
    tenant_name: string;
    tenant_phone: string;
    tenant_email?: string;
    start_date: string;
    end_date?: string;
    billing_due_day: number;
    deposit_amount: number;
    deposit_status: string;
    room?: {
      id: string;
      room_number: string;
      type: string;
      price: number;
    } | null;
  };
}

export interface PaymentSummary {
  total_count: number;
  success_count: number;
  success_amount: number;
  pending_count: number;
  pending_amount: number;
  failed_count: number;
  failed_amount: number;
}

export interface FinancialSummary {
  period: {
    month: number;
    year: number;
    label: string;
  };
  metrics: {
    total_income: number;
    pending_receivables: number;
    occupancy_rate: number;
    total_rooms: number;
    occupied_rooms: number;
  };
  category_breakdown: Array<{
    type: string;
    name: string;
    amount: number;
    percentage: number;
  }>;
  cashflow_trend: Array<{
    month: string;
    short_month: string;
    income: number;
    invoiced: number;
  }>;
  transactions_count: number;
}

export interface OwnersReportItem {
  owner_id: string;
  owner_name: string;
  owner_phone?: string | null;
  bank_name?: string | null;
  bank_account_number?: string | null;
  bank_account_holder?: string | null;
  total_rooms: number;
  occupied_rooms: number;
  available_rooms: number;
  occupancy_rate: number;
  total_invoiced: number;
  total_collected: number;
  total_uncollected: number;
  rooms: Array<{
    room_id: string;
    room_number: string;
    room_name: string;
    property_name?: string | null;
    status: string;
    base_price: number;
    tenant_name?: string | null;
    invoiced: number;
    collected: number;
    uncollected: number;
  }>;
}

export interface OwnersReportData {
  period_prefix: string;
  summary: {
    owners_count: number;
    total_invoiced: number;
    total_collected: number;
    total_uncollected: number;
  };
  owners: OwnersReportItem[];
}

export interface PropertyReportRoomRow {
  room_id: string;
  room_number: string;
  room_name: string;
  type: string;
  property_name?: string | null;
  owner_name?: string | null;
  status: string;
  base_price: number;
  tenant_name?: string | null;
  tenant_phone?: string | null;
  invoiced: number;
  collected: number;
  uncollected: number;
  invoice_status?: string | null;
  invoice_number?: string | null;
}

export interface PropertyReportGroup {
  property_id: string;
  property_name: string;
  address?: string | null;
  city?: string | null;
  owner_name?: string | null;
  owner_phone?: string | null;
  total_rooms: number;
  occupied_rooms: number;
  available_rooms: number;
  maintenance_rooms: number;
  occupancy_rate: number;
  total_invoiced: number;
  total_collected: number;
  total_uncollected: number;
  collection_rate: number;
  rooms: PropertyReportRoomRow[];
}

export interface PropertiesReportData {
  period_prefix: string;
  period_label: string;
  summary: {
    properties_count: number;
    total_rooms: number;
    occupied_rooms: number;
    available_rooms: number;
    maintenance_rooms: number;
    occupancy_rate: number;
    total_invoiced: number;
    total_collected: number;
    total_uncollected: number;
    collection_rate: number;
  };
  properties: PropertyReportGroup[];
}

export interface UncollectedReportItem {
  id: string;
  invoice_number: string;
  period: string;
  status: string;
  due_date?: string | null;
  due_date_2?: string | null;
  due_date_3?: string | null;
  due_stage?: string;
  days_overdue: number;
  aging_bucket: string;
  total_amount: number;
  paid_amount: number;
  remaining_amount: number;
  tenant_name?: string | null;
  tenant_phone?: string | null;
  room_number?: string | null;
  room_name?: string | null;
  property_id?: string | null;
  property_name?: string | null;
  owner_name?: string | null;
  promised_date?: string | null;
}

export interface UncollectedReportData {
  summary: {
    invoices_count: number;
    total_outstanding: number;
    aging_buckets: {
      '0_7': number;
      '8_30': number;
      '31_60': number;
      gt_60: number;
    };
  };
  items: UncollectedReportItem[];
}

export interface CollectedReportItem {
  id: string;
  invoice_number: string;
  period: string;
  status: string;
  total_amount: number;
  collected_amount: number;
  paid_at?: string | null;
  payment_method: string;
  tenant_name?: string | null;
  tenant_phone?: string | null;
  room_number?: string | null;
  room_name?: string | null;
  property_id?: string | null;
  property_name?: string | null;
  owner_name?: string | null;
}

export interface CollectedReportData {
  summary: {
    invoices_count: number;
    total_collected: number;
    total_invoiced: number;
    collection_rate: number;
  };
  items: CollectedReportItem[];
}

// Billing Templates
export interface BillingTemplate {
  id: string;
  key: string;
  title: string;
  body: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// Billing Target (penghuni yang bisa ditagih)
export interface BillingTarget {
  tenancy_id: string;
  tenant_name: string;
  tenant_phone: string;
  room_number: string;
  room_name: string;
  location: string;
  invoice_id: string | null;
  invoice_period: string | null;
  invoice_amount: number;
  invoice_status: string;
  due_date: string | null;
  days_until_due: number | null;  // negatif = lewat jatuh tempo
  last_payment_date: string | null;
  wa_link?: string;
}

// Billing Log (opsional)
export interface BillingLog {
  id: string;
  tenancy_id: string;
  tenant_name: string;
  template_key: string;
  template_title: string;
  message_preview: string;
  sent_at: string;
  admin_name: string;
}

export interface HeroStatItem {
  value: string;
  label: string;
}

export interface FeatureItem {
  icon: string;
  title: string;
  desc: string;
}

export interface SiteSettings {
  // Identitas & SEO
  site_name: string;
  site_tagline: string;
  brand_subtitle?: string;
  site_logo?: string;
  meta_title?: string;
  meta_description?: string;

  // Hero Beranda
  hero_badge?: string;
  hero_title: string;
  hero_highlight?: string;
  hero_subtitle: string;
  hero_image?: string;
  hero_cta_primary?: string;
  hero_cta_secondary?: string;
  hero_stats?: HeroStatItem[];
  hero_card_active?: boolean;
  hero_card_label?: string;
  hero_card_title?: string;
  hero_card_desc?: string;
  hero_card_price?: string;

  // Section Beranda
  properties_badge?: string;
  properties_title?: string;
  properties_subtitle?: string;
  video_badge?: string;
  video_title?: string;
  video_subtitle?: string;
  features_badge?: string;
  features_title?: string;
  features_subtitle?: string;
  features?: FeatureItem[];
  complaint_section_active?: boolean;
  contact_badge?: string;
  contact_title?: string;
  contact_subtitle?: string;
  contact_cta_label?: string;
  property_assurances?: string[];

  // Kontak & Media Sosial
  contact_phone: string;
  contact_whatsapp: string;
  contact_wa_message?: string;

  // Rekening Pembayaran & Penagihan Default
  billing_bank_name?: string;
  billing_bank_account_number?: string;
  billing_bank_account_holder?: string;
  contact_email: string;
  contact_address: string;
  social_tiktok: string;
  social_instagram: string;
  social_facebook?: string;
  social_youtube?: string;

  // Banner Promo & Footer
  announcement_banner: string;
  announcement_active: boolean;
  footer_description?: string;
  footer_trust_text?: string;
  footer_copyright: string;
}






