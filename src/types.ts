export interface Course {
  id: string;
  title_en: string;
  title_bn: string;
  details_en: string;
  details_bn: string;
  duration_en: string;
  duration_bn: string;
  routine_en: string;
  routine_bn: string;
  fee_bdt: number;
  instructor_en: string;
  instructor_bn: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export type EnrollmentStatus = 'pending' | 'approved' | 'rejected';

export interface Enrollment {
  id: string;
  course_id: string | null;
  course_title: string;
  student_name: string;
  student_phone: string;
  student_email: string;
  student_address: string;
  payment_method: 'bKash' | 'Nagad';
  transaction_id: string;
  status: EnrollmentStatus;
  created_at: string;
}

export interface SiteSettings {
  id: number;
  bkash_number: string;
  nagad_number: string;
  facebook_url: string;
  youtube_url: string;
  smart_learning_url: string;
  map_lat: number;
  map_lng: number;
  updated_at: string;
}

export interface CourseInput {
  title_en: string;
  title_bn: string;
  details_en: string;
  details_bn: string;
  duration_en: string;
  duration_bn: string;
  routine_en: string;
  routine_bn: string;
  fee_bdt: number;
  instructor_en: string;
  instructor_bn: string;
  sort_order: number;
}

// ---- EdTech platform ----

export type StaffRole = 'teacher' | 'managing';

export interface StaffRoleRow {
  email: string;
  role: StaffRole;
  note: string;
  granted_by: string;
  created_at: string;
}

export interface Student {
  id: string;
  user_id: string;
  full_name: string;
  phone: string;
  address_class: string;
  batch_name: string;
  student_code: string;
  created_at: string;
}

export type FeeStatus = 'pending' | 'paid' | 'due';

export interface FeeMonth {
  id: string;
  student_id: string;
  year: number;
  month: number;
  amount_bdt: number;
  method: '' | 'bKash' | 'Nagad' | 'Cash';
  transaction_id: string;
  status: FeeStatus;
  recorded_by: string | null;
  created_at: string;
}

export interface LiveClass {
  id: string;
  title: string;
  youtube_url: string;
  kind: 'live' | 'recorded';
  batch_name: string;
  published_by: string | null;
  created_at: string;
}

export interface Notice {
  id: string;
  title: string;
  body: string;
  created_by: string | null;
  created_at: string;
}

export interface BatchUpdate {
  id: string;
  course_id: string;
  batch_name: string;
  starts_at: string | null;
  total_seats: number;
  remaining_seats: number;
  updated_by: string | null;
  updated_at: string;
}

export interface SeatBooking {
  id: string;
  course_id: string;
  batch_name: string;
  student_id: string;
  status: 'booked' | 'cancelled';
  created_at: string;
}

export interface FeedbackRow {
  id: string;
  student_id: string;
  rating: number;
  message: string;
  created_at: string;
}

export interface NotificationRow {
  id: string;
  user_id: string;
  kind: string;
  title: string;
  body: string;
  link: string;
  read: boolean;
  created_at: string;
}
