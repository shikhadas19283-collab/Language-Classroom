import { useEffect, useState } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import { DEFAULT_SITE_SETTINGS, saveSiteSettings, useSiteSettings } from '../lib/siteSettings';
import type { SiteCourse, SiteSettings } from '../lib/siteSettings';

const inputClass = 'w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-[#294898] focus:ring-2 focus:ring-[#294898]/20';

export default function SiteEditor() {
  const { settings, loading } = useSiteSettings();
  const [draft, setDraft] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading) setDraft(settings);
  }, [loading, settings]);

  const update = (key: keyof Omit<SiteSettings, 'courses'>, value: string) => {
    setDraft((current) => ({ ...current, [key]: value }));
  };

  const updateCourse = (index: number, key: keyof SiteCourse, value: string) => {
    setDraft((current) => ({
      ...current,
      courses: current.courses.map((course, courseIndex) =>
        courseIndex === index ? { ...course, [key]: key === 'fee' ? Number(value) || 0 : value } : course
      ),
    }));
  };

  const addCourse = () => {
    setDraft((current) => ({
      ...current,
      courses: [...current.courses, { title: '', duration: '', routine: '', instructor: current.instructor, fee: 0 }],
    }));
  };

  const removeCourse = (index: number) => {
    setDraft((current) => ({ ...current, courses: current.courses.filter((_, courseIndex) => courseIndex !== index) }));
  };

  const save = async () => {
    setSaving(true);
    setSaved(false);
    setError(null);
    try {
      await saveSiteSettings(draft);
      setSaved(true);
    } catch {
      setError('Settings could not be saved. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="mt-6 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="text-2xl font-extrabold text-slate-900">Site Editor</h2><p className="mt-1 text-sm text-slate-500">Update the public contact details, links, and course list.</p></div>
        <button onClick={() => void save()} disabled={saving} className="flex items-center gap-2 rounded-xl bg-[#294898] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#1d3570] disabled:opacity-60"><Save className="h-4 w-4" />{saving ? 'Saving...' : 'Save All'}</button>
      </div>

      {error && <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      {saved && <p className="mt-4 rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">All site settings saved.</p>}

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {([
          ['phone1', 'Phone 1'], ['phone2', 'Phone 2'], ['whatsapp', 'WhatsApp'], ['email', 'Email'],
          ['instructor', 'Instructor'], ['plusCode', 'Plus Code'], ['youtubeUrl', 'YouTube URL'], ['facebookUrl', 'Facebook URL'], ['smartAppUrl', 'Smart Learning URL'],
        ] as const).map(([key, label]) => <label key={key} className="block"><span className="mb-1.5 block text-xs font-bold text-slate-600">{label}</span><input value={draft[key]} onChange={(event) => update(key, event.target.value)} className={inputClass} /></label>)}
        <label className="block sm:col-span-2"><span className="mb-1.5 block text-xs font-bold text-slate-600">Address</span><textarea value={draft.address} onChange={(event) => update('address', event.target.value)} rows={2} className={inputClass} /></label>
      </div>

      <div className="mt-8 border-t border-slate-200 pt-6"><div className="flex items-center justify-between gap-3"><div><h3 className="text-lg font-extrabold text-slate-900">Courses</h3><p className="mt-1 text-sm text-slate-500">These courses appear in the public Courses section.</p></div><button onClick={addCourse} className="flex items-center gap-1.5 rounded-lg bg-green-600 px-3 py-2 text-sm font-bold text-white hover:bg-green-700"><Plus className="h-4 w-4" /> Add course</button></div><div className="mt-4 space-y-4">{draft.courses.map((course, index) => <div key={`${index}-${course.title}`} className="rounded-xl border border-slate-200 p-4"><div className="flex items-center justify-between gap-3"><p className="text-sm font-bold text-slate-700">Course {index + 1}</p><button onClick={() => removeCourse(index)} className="rounded-lg p-2 text-red-600 hover:bg-red-50" aria-label="Remove course"><Trash2 className="h-4 w-4" /></button></div><div className="mt-3 grid gap-3 sm:grid-cols-2"><input value={course.title} onChange={(event) => updateCourse(index, 'title', event.target.value)} placeholder="Course title" className={inputClass} /><input value={course.duration} onChange={(event) => updateCourse(index, 'duration', event.target.value)} placeholder="Duration" className={inputClass} /><input value={course.routine} onChange={(event) => updateCourse(index, 'routine', event.target.value)} placeholder="Class routine" className={inputClass} /><input value={course.instructor} onChange={(event) => updateCourse(index, 'instructor', event.target.value)} placeholder="Instructor" className={inputClass} /><input value={course.fee} onChange={(event) => updateCourse(index, 'fee', event.target.value)} placeholder="Fee (BDT)" type="number" min="0" className={inputClass} /></div></div>)}</div></div>
    </section>
  );
}
