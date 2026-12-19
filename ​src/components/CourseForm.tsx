import { useState } from 'react';
import { X, Save } from 'lucide-react';
import { useApp } from '../lib/AppContext';
import { supabase } from '../lib/supabase';
import type { Course, CourseInput } from '../lib/types';

interface CourseFormProps {
  course: Course | null;
  onClose: () => void;
  onSaved: () => void;
}

const empty: CourseInput = {
  title_en: '',
  title_bn: '',
  details_en: '',
  details_bn: '',
  duration_en: '',
  duration_bn: '',
  routine_en: '',
  routine_bn: '',
  fee_bdt: 0,
  instructor_en: 'Supan Sir',
  instructor_bn: 'সুপান স্যার',
  sort_order: 0,
};

export default function CourseForm({ course, onClose, onSaved }: CourseFormProps) {
  const { t } = useApp();
  const [form, setForm] = useState<CourseInput>(
    course
      ? {
          title_en: course.title_en,
          title_bn: course.title_bn,
          details_en: course.details_en,
          details_bn: course.details_bn,
          duration_en: course.duration_en,
          duration_bn: course.duration_bn,
          routine_en: course.routine_en,
          routine_bn: course.routine_bn,
          fee_bdt: Number(course.fee_bdt),
          instructor_en: course.instructor_en,
          instructor_bn: course.instructor_bn,
          sort_order: course.sort_order,
        }
      : empty
  );
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const set = (key: keyof CourseInput, value: string | number) =>
    setForm((f) => ({ ...f, [key]: value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title_en.trim() || !form.title_bn.trim()) {
      setErr(t('fillAllFields'));
      return;
    }
    setSaving(true);
    setErr(null);
    const payload = { ...form, fee_bdt: Number(form.fee_bdt) || 0 };
    const { error } = course
      ? await supabase.from('courses').update(payload).eq('id', course.id)
      : await supabase.from('courses').insert(payload);
    setSaving(false);
    if (error) setErr(t('error'));
    else onSaved();
  };

  const inputCls =
    'w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:border-[#294898] focus:ring-2 focus:ring-[#294898]/20 outline-none text-sm';
  const labelCls = 'block text-xs font-bold text-slate-600 mb-1';

  return (
    <div
      className="fixed inset-0 z-[70] bg-black/50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <form
        onSubmit={submit}
        className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-[#294898] px-6 py-4 flex items-center justify-between z-10">
          <h3 className="text-white font-bold text-lg">
            {course ? t('editCourse') : t('addCourse')}
          </h3>
          <button type="button" onClick={onClose} className="p-1 text-white/80 hover:text-white">
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>{t('courseTitleEn')} *</label>
              <input required value={form.title_en} onChange={(e) => set('title_en', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>{t('courseTitleBn')} *</label>
              <input required value={form.title_bn} onChange={(e) => set('title_bn', e.target.value)} className={inputCls} />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>{t('detailsEn')}</label>
              <textarea rows={4} value={form.details_en} onChange={(e) => set('details_en', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>{t('detailsBn')}</label>
              <textarea rows={4} value={form.details_bn} onChange={(e) => set('details_bn', e.target.value)} className={inputCls} />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>{t('durationEn')}</label>
              <input value={form.duration_en} onChange={(e) => set('duration_en', e.target.value)} className={inputCls} placeholder="6 months" />
            </div>
            <div>
              <label className={labelCls}>{t('durationBn')}</label>
              <input value={form.duration_bn} onChange={(e) => set('duration_bn', e.target.value)} className={inputCls} placeholder="৬ মাস" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>{t('routineEn')}</label>
              <input value={form.routine_en} onChange={(e) => set('routine_en', e.target.value)} className={inputCls} placeholder="Sat & Tue, 5 PM" />
            </div>
            <div>
              <label className={labelCls}>{t('routineBn')}</label>
              <input value={form.routine_bn} onChange={(e) => set('routine_bn', e.target.value)} className={inputCls} placeholder="শনি ও মঙ্গল, বিকাল ৫টা" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className={labelCls}>{t('feeBdt')}</label>
              <input
                type="number"
                min="0"
                step="1"
                value={form.fee_bdt}
                onChange={(e) => set('fee_bdt', e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>{t('instructorEn')}</label>
              <input value={form.instructor_en} onChange={(e) => set('instructor_en', e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>{t('instructorBn')}</label>
              <input value={form.instructor_bn} onChange={(e) => set('instructor_bn', e.target.value)} className={inputCls} />
            </div>
          </div>

          <div className="w-32">
            <label className={labelCls}>Sort order</label>
            <input
              type="number"
              value={form.sort_order}
              onChange={(e) => set('sort_order', e.target.value)}
              className={inputCls}
            />
          </div>

          {err && <p className="text-sm text-red-600">{err}</p>}

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-[#294898] text-white font-bold hover:bg-[#1d3570] transition-colors disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              {saving ? t('saving') : t('save')}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 rounded-xl border border-slate-300 text-slate-600 font-bold hover:bg-slate-50"
            >
              {t('cancel')}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
