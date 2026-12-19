import { useEffect, useState, useCallback } from 'react';
import { supabase } from './supabase';
import type {
  Course,
  Enrollment,
  SiteSettings,
  StaffRoleRow,
  Student,
  FeeMonth,
  LiveClass,
  Notice,
  BatchUpdate,
  SeatBooking,
  FeedbackRow,
  NotificationRow,
  StaffRole,
} from './types';

export function useCourses() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    const { data, error: err } = await supabase
      .from('courses')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false });
    if (err) {
      setError(err.message);
    } else {
      setCourses((data as Course[]) ?? []);
      setError(null);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { courses, loading, error, refresh };
}

export function useSettings() {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase
      .from('site_settings')
      .select('*')
      .eq('id', 1)
      .maybeSingle();
    if (data) setSettings(data as SiteSettings);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { settings, loading, refresh };
}

export function useEnrollments(enabled: boolean) {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!enabled) return;
    setLoading(true);
    const { data, error: err } = await supabase
      .from('enrollments')
      .select('*')
      .order('created_at', { ascending: false });
    if (err) {
      setError(err.message);
    } else {
      setEnrollments((data as Enrollment[]) ?? []);
      setError(null);
    }
    setLoading(false);
  }, [enabled]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { enrollments, loading, error, refresh };
}

// ---- EdTech ----

export function useStaffRoles(enabled: boolean) {
  const [roles, setRoles] = useState<StaffRoleRow[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!enabled) return;
    setLoading(true);
    const { data } = await supabase.from('staff_roles').select('*').order('created_at', { ascending: false });
    setRoles((data as StaffRoleRow[]) ?? []);
    setLoading(false);
  }, [enabled]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { roles, loading, refresh };
}

export function useMyStudent(enabled: boolean) {
  const [student, setStudent] = useState<Student | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!enabled) {
      setStudent(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data } = await supabase
      .from('students')
      .select('*')
      .maybeSingle();
    setStudent((data as Student) ?? null);
    setLoading(false);
  }, [enabled]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { student, loading, refresh };
}

export function useMyFees(studentId: string | null | undefined) {
  const [fees, setFees] = useState<FeeMonth[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!studentId) {
      setFees([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data } = await supabase
      .from('fee_months')
      .select('*')
      .eq('student_id', studentId)
      .order('year', { ascending: false })
      .order('month', { ascending: false });
    setFees((data as FeeMonth[]) ?? []);
    setLoading(false);
  }, [studentId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { fees, loading, refresh };
}

export function useLiveClasses() {
  const [classes, setClasses] = useState<LiveClass[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase
      .from('live_classes')
      .select('*')
      .order('created_at', { ascending: false });
    setClasses((data as LiveClass[]) ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { classes, loading, refresh };
}

export function useNotices(enabled = true) {
  const [notices, setNotices] = useState<Notice[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!enabled) return;
    setLoading(true);
    const { data } = await supabase
      .from('notices')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(20);
    setNotices((data as Notice[]) ?? []);
    setLoading(false);
  }, [enabled]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { notices, loading, refresh };
}

export function useBatchUpdates() {
  const [batches, setBatches] = useState<BatchUpdate[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase
      .from('batch_updates')
      .select('*')
      .order('updated_at', { ascending: false });
    setBatches((data as BatchUpdate[]) ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { batches, loading, refresh };
}

export function useMyBookings(studentId: string | null | undefined) {
  const [bookings, setBookings] = useState<SeatBooking[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!studentId) {
      setBookings([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data } = await supabase
      .from('seat_bookings')
      .select('*')
      .eq('student_id', studentId);
    setBookings((data as SeatBooking[]) ?? []);
    setLoading(false);
  }, [studentId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { bookings, loading, refresh };
}

export function useFeedback(enabled: boolean) {
  const [feedback, setFeedback] = useState<FeedbackRow[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!enabled) return;
    setLoading(true);
    const { data } = await supabase
      .from('feedback')
      .select('*')
      .order('created_at', { ascending: false });
    setFeedback((data as FeedbackRow[]) ?? []);
    setLoading(false);
  }, [enabled]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { feedback, loading, refresh };
}

export function useNotifications(userId: string | null | undefined) {
  const [items, setItems] = useState<NotificationRow[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!userId) {
      setItems([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data } = await supabase
      .from('notifications')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(30);
    setItems((data as NotificationRow[]) ?? []);
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { items, loading, refresh };
}

export async function myStaffRole(email: string | null | undefined): Promise<StaffRole | 'admin' | null> {
  if (!email) return null;
  if (email.toLowerCase() === 'shifasarker528@gmail.com') return 'admin';
  const { data } = await supabase
    .from('staff_roles')
    .select('role')
    .eq('email', email.toLowerCase())
    .maybeSingle();
  return (data?.role as StaffRole) ?? null;
}
