import { useState } from 'react';
import { CheckCircle2, FileText, Mail, Phone, User, X } from 'lucide-react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { useApp } from '../lib/AppContext';
import type { Course } from '../lib/types';

interface CheckoutModalProps {
  course: Course;
  onClose: () => void;
}

export default function CheckoutModal({ course, onClose }: CheckoutModalProps) {
  const { t, lang, user } = useApp();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState(user?.email ?? '');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const title = lang === 'en' ? course.title_en : course.title_bn;

  const submit = async () => {
    if (!name.trim() || !phone.trim()) {
      setErr(t('fillAllFields'));
      return;
    }

    setSubmitting(true);
    setErr(null);
    try {
      await addDoc(collection(db, 'enrollments'), {
        studentName: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        courseId: course.id,
        courseName: title,
        courseFee: Number(course.fee_bdt),
        note: note.trim(),
        status: 'pending',
        createdAt: serverTimestamp(),
        submittedBy: user?.uid ?? null,
      });
      setDone(true);
    } catch {
      setErr('Your enrollment could not be submitted. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white" onClick={(event) => event.stopPropagation()}>
        <div className="sticky top-0 flex items-center justify-between bg-[#294898] px-6 py-4">
          <h3 className="text-lg font-bold text-white">{t('checkout')}</h3>
          <button onClick={onClose} className="p-1 text-white/80 hover:text-white" aria-label="Close"><X className="h-6 w-6" /></button>
        </div>

        {done ? (
          <div className="p-8 text-center">
            <CheckCircle2 className="mx-auto h-16 w-16 text-green-600" />
            <h4 className="mt-5 text-xl font-extrabold text-slate-900">Enrollment request received</h4>
            <p className="mt-3 leading-relaxed text-slate-600">{t('orderSuccess')}</p>
            <button onClick={onClose} className="mt-6 rounded-xl bg-[#294898] px-6 py-2.5 font-bold text-white hover:bg-[#1d3570]">OK</button>
          </div>
        ) : (
          <div className="space-y-5 p-6">
            <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-[#294898]">Selected course</p>
              <div className="mt-1 font-extrabold text-slate-900">{title}</div>
              <div className="mt-1 text-sm text-slate-600">{t('fee')}: <span className="font-extrabold text-[#294898]">৳{Number(course.fee_bdt).toLocaleString('en-BD')}</span></div>
            </div>

            <div className="space-y-3">
              <div className="relative"><User className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input required value={name} onChange={(event) => setName(event.target.value)} placeholder="Student name" className="w-full rounded-xl border border-slate-300 py-3 pl-10 pr-4 outline-none focus:border-[#294898] focus:ring-2 focus:ring-[#294898]/20" /></div>
              <div className="relative"><Phone className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input required value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="Phone / WhatsApp number" type="tel" className="w-full rounded-xl border border-slate-300 py-3 pl-10 pr-4 outline-none focus:border-[#294898] focus:ring-2 focus:ring-[#294898]/20" /></div>
              <div className="relative"><Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email address (optional)" type="email" className="w-full rounded-xl border border-slate-300 py-3 pl-10 pr-4 outline-none focus:border-[#294898] focus:ring-2 focus:ring-[#294898]/20" /></div>
              <div className="relative"><FileText className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" /><textarea value={note} onChange={(event) => setNote(event.target.value)} placeholder="Optional note or payment reference" rows={4} className="w-full resize-none rounded-xl border border-slate-300 py-3 pl-10 pr-4 outline-none focus:border-[#294898] focus:ring-2 focus:ring-[#294898]/20" /></div>
            </div>

            {err && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{err}</p>}
            <button onClick={() => void submit()} disabled={submitting} className="w-full rounded-xl bg-green-600 py-3.5 font-bold text-white transition-colors hover:bg-green-700 disabled:opacity-60">{submitting ? 'Submitting...' : 'Submit enrollment request'}</button>
          </div>
        )}
      </div>
    </div>
  );
}
