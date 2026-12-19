import { supabase } from './supabase';
import type { Student } from './types';

export async function ensureStudentProfile(input: {
  userId: string;
  fullName: string;
  phone: string;
  addressClass: string;
  batchName: string;
}): Promise<{ student: Student | null; error: string | null }> {
  // Already has a profile?
  const { data: existing } = await supabase
    .from('students')
    .select('*')
    .maybeSingle();
  if (existing) return { student: existing as Student, error: null };

  const { data, error } = await supabase
    .from('students')
    .insert({
      user_id: input.userId,
      full_name: input.fullName,
      phone: input.phone,
      address_class: input.addressClass,
      batch_name: input.batchName,
    })
    .select('*')
    .single();

  if (error) return { student: null, error: error.message };
  return { student: data as Student, error: null };
}

export function youtubeEmbedUrl(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=)([\w-]{11})/,
    /(?:youtu\.be\/)([\w-]{11})/,
    /(?:youtube\.com\/live\/)([\w-]{11})/,
    /(?:youtube\.com\/embed\/)([\w-]{11})/,
    /(?:youtube\.com\/shorts\/)([\w-]{11})/,
  ];
  for (const p of patterns) {
    const m = url.match(p);
    if (m) return `https://www.youtube.com/embed/${m[1]}`;
  }
  return null;
}

export const MONTH_NAMES = {
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  bn: ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'],
};
