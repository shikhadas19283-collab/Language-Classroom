import { useState } from 'react';
import { CreditCard, Wallet, CheckCircle2, Clock, MessageSquare, Star } from 'lucide-react';
import { useApp } from '../lib/AppContext';
import { useSettings, useMyFees } from '../lib/hooks';
import { supabase } from '../lib/supabase';
import { MONTH_NAMES } from '../lib/studentHelpers';
import type { FeeMonth, Student } from '../lib/types';

interface FeeTrackerProps {
  student: Student;
}

export default function FeeTracker({ student }: FeeTrackerProps) {
  const { t, lang } = useApp();
  const { settings } = useSettings();
  const { fees, refresh } = useMyFees(student.id);
  const [paying, setPaying] = useState<FeeMonth | null>(null);
  const [method, setMethod] = useState<'bKash' | 'Nagad'>('bKash');
  const [trxId, setTrxId] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const payNumber = method === 'bKash' ? settings?.bkash_number : settings?.nagad_number;

  const submitPayment = async () => {
    if (!paying || !trxId.trim()) return;
    setBusy(true);
    setErr(null);
    const { error } = await supabase
      .from('fee_months')
      .update({ status: 'pending', method, transaction_id: trxId.trim() })
      .eq('id', paying.id);
    setBusy(false);
    if (error) {
      setErr(t('error'));
    } else {
      setPaying(null);
      setTrxId('');
      refresh();
    }
  };

  const months = new Date().getFullYear() === paying?.year ? MONTH_NAMES[lang] : MONTH_NAMES[lang];

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6">
      <div className="flex items-center gap-2">
        <CreditCard className="h-5 w-5 text-[#294898]" />
        <h3 className="font-bold text-slate-900 text-lg">{t('feeTracker')}</h3>
      </div>

      {fees.length === 0 ? (
        <p className="mt-4 text-sm text-slate-500">
          {lang === 'en'
            ? 'No fee records yet. Your institute will add your monthly fee rows here.'
            : 'এখনও কোনো বেতন রেকর্ড নেই। আপনার ইনস্টিটিউট এখানে মাসিক বেতন যোগ করবে।'}
        </p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wide text-slate-400 border-b border-slate-200">
                <th className="py-2 pr-4">{t('month')}</th>
                <th className="py-2 pr-4">{t('amount')}</th>
                <th className="py-2 pr-4">{t('status')}</th>
                <th className="py-2" />
              </tr>
            </thead>
            <tbody>
              {fees.map((f) => (
                <tr key={f.id} className="border-b border-slate-100">
                  <td className="py-3 pr-4 font-semibold text-slate-800">
                    {months[f.month - 1]} {f.year}
                  </td>
                  <td className="py-3 pr-4 text-slate-600">৳{Number(f.amount_bdt).toLocaleString('en-BD')}</td>
                  <td className="py-3 pr-4">
                    {f.status === 'paid' && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-green-100 text-green-800">
                        <CheckCircle2 className="h-3 w-3" /> {t('paid')}
                      </span>
                    )}
                    {f.status === 'pending' && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
                        <Clock className="h-3 w-3" /> {t('pending')}
                      </span>
                    )}
                    {f.status === 'due' && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-red-100 text-red-700">
                        {t('due')}
                      </span>
                    )}
                  </td>
                  <td className="py-3 text-right">
                    {f.status === 'due' && (
                      <button
                        onClick={() => setPaying(f)}
                        className="px-4 py-2 rounded-lg bg-green-600 text-white text-xs font-bold hover:bg-green-700 transition-colors"
                      >
                        {t('payOnline')}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Payment modal */}
      {paying && (
        <div
          className="fixed inset-0 z-[70] bg-black/50 flex items-center justify-center p-4"
          onClick={() => setPaying(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-md w-full p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2">
              <Wallet className="h-5 w-5 text-green-700" />
              <h4 className="font-bold text-slate-900">
                {t('payWith')} {method}
              </h4>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              {(['bKash', 'Nagad'] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setMethod(m)}
                  className={`p-3 rounded-lg border-2 text-left transition-colors ${
                    method === m
                      ? m === 'bKash'
                        ? 'border-pink-600 bg-pink-50'
                        : 'border-orange-500 bg-orange-50'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className={`font-bold text-sm ${m === 'bKash' ? 'text-pink-700' : 'text-orange-600'}`}>
                    {m}
                  </div>
                  <div className="font-mono text-xs text-slate-700 mt-0.5">
                    {m === 'bKash' ? settings?.bkash_number : settings?.nagad_number}
                  </div>
                </button>
              ))}
            </div>

            <input
              value={trxId}
              onChange={(e) => setTrxId(e.target.value)}
              placeholder={t('transactionId')}
              className="mt-4 w-full px-4 py-3 rounded-xl border border-slate-300 focus:border-[#294898] focus:ring-2 focus:ring-[#294898]/20 outline-none font-mono"
            />

            {err && <p className="mt-3 text-sm text-red-600">{err}</p>}

            <div className="mt-4 flex gap-3">
              <button
                onClick={submitPayment}
                disabled={busy || !trxId.trim()}
                className="flex-1 py-3 rounded-xl bg-[#294898] text-white font-bold hover:bg-[#1d3570] disabled:opacity-60"
              >
                {busy ? t('submitting') : t('confirm')}
              </button>
              <button
                onClick={() => setPaying(null)}
                className="px-6 py-3 rounded-xl border border-slate-300 text-slate-600 font-bold hover:bg-slate-50"
              >
                {t('cancel')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ---------- Feedback form ----------

export function FeedbackForm({ student }: { student: Student }) {
  const { t } = useApp();
  const [rating, setRating] = useState(5);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const submit = async () => {
    if (!message.trim()) return;
    setBusy(true);
    setErr(null);
    const { error } = await supabase.from('feedback').insert({
      student_id: student.id,
      rating,
      message: message.trim(),
    });
    setBusy(false);
    if (error) {
      setErr(t('error'));
    } else {
      setDone(true);
      setMessage('');
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6">
      <div className="flex items-center gap-2">
        <MessageSquare className="h-5 w-5 text-[#294898]" />
        <h3 className="font-bold text-slate-900 text-lg">{t('feedbackTitle')}</h3>
      </div>

      {done ? (
        <div className="mt-4 p-4 rounded-xl bg-green-50 text-green-800 text-sm flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4" />
          {t('feedbackThanks')}
        </div>
      ) : (
        <div className="mt-4">
          <div className="flex gap-1.5">
            {[1, 2, 3, 4, 5].map((r) => (
              <button
                key={r}
                onClick={() => setRating(r)}
                aria-label={`${r} star`}
                className="transition-transform hover:scale-110"
              >
                <Star
                  className={`h-7 w-7 ${r <= rating ? 'text-amber-400 fill-amber-400' : 'text-slate-300'}`}
                />
              </button>
            ))}
          </div>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={3}
            placeholder={t('feedbackPlaceholder')}
            className="mt-3 w-full px-4 py-3 rounded-xl border border-slate-300 focus:border-[#294898] focus:ring-2 focus:ring-[#294898]/20 outline-none text-sm"
          />
          {err && <p className="mt-2 text-sm text-red-600">{err}</p>}
          <button
            onClick={submit}
            disabled={busy || !message.trim()}
            className="mt-3 px-6 py-2.5 rounded-xl bg-[#294898] text-white font-bold hover:bg-[#1d3570] disabled:opacity-60 text-sm"
          >
            {busy ? t('submitting') : t('submitFeedback')}
          </button>
        </div>
      )}
    </div>
  );
}
