import { useState } from 'react';
import { ArrowLeft, CheckCircle2, Eye, EyeOff, KeyRound, Mail, ShieldCheck, UserPlus } from 'lucide-react';
import { ADMIN_EMAIL, useApp } from '../lib/AppContext';

interface AdminLoginProps {
  success?: boolean;
  onSuccess: () => void;
}

export default function AdminLogin({ success: _success, onSuccess }: AdminLoginProps) {
  const { t, signIn, signInWithGoogle, signUp } = useApp();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErr(null);
    if (mode === 'signup' && password !== confirm) {
      setErr(t('passwordMismatch'));
      return;
    }
    setBusy(true);
    const error = mode === 'login' ? await signIn(email, password) : await signUp(email, password, name);
    setBusy(false);
    if (error) {
      setErr(error);
      return;
    }
    onSuccess();
  };

  const googleLogin = async () => {
    setErr(null);
    setBusy(true);
    const error = await signInWithGoogle();
    setBusy(false);
    if (error) setErr(error);
    else onSuccess();
  };

  return (
    <div className="min-h-[70vh] bg-slate-50 px-4 py-16">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-6 flex justify-center">
          <img src="/logo.png" alt="Language Classroom" className="h-28 w-28 rounded-2xl bg-white object-contain p-2 shadow-sm ring-1 ring-slate-200" />
        </div>
        <form onSubmit={submit} className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#294898]">
              {mode === 'signup' ? <UserPlus className="h-6 w-6 text-white" /> : <ShieldCheck className="h-6 w-6 text-white" />}
            </div>
            <h2 className="mt-4 text-2xl font-extrabold text-slate-900">{mode === 'signup' ? 'Create your learning account' : 'Sign in to Language Classroom'}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-500">{mode === 'signup' ? 'New accounts start with student access. A host can assign teacher permissions later.' : 'Use your Firebase account to open the right dashboard.'}</p>
          </div>

          <button type="button" onClick={() => void googleLogin()} disabled={busy} className="mt-7 flex w-full items-center justify-center gap-3 rounded-xl border border-slate-300 bg-white py-3 font-bold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-60">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-sm font-extrabold text-[#4285F4] shadow-sm">G</span>
            Continue with Google
          </button>

          <div className="my-5 flex items-center gap-3 text-xs font-bold uppercase tracking-wide text-slate-400"><span className="h-px flex-1 bg-slate-200" />or email<span className="h-px flex-1 bg-slate-200" /></div>

          <div className="space-y-4">
            {mode === 'signup' && <input required value={name} onChange={(event) => setName(event.target.value)} placeholder="Full name" className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-[#294898] focus:ring-2 focus:ring-[#294898]/20" />}
            <div className="relative"><Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder={mode === 'login' ? ADMIN_EMAIL : 'Email address'} className="w-full rounded-xl border border-slate-300 py-3 pl-10 pr-4 outline-none focus:border-[#294898] focus:ring-2 focus:ring-[#294898]/20" /></div>
            <div className="relative"><KeyRound className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input required minLength={6} type={showPassword ? 'text' : 'password'} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Password" className="w-full rounded-xl border border-slate-300 py-3 pl-10 pr-12 outline-none focus:border-[#294898] focus:ring-2 focus:ring-[#294898]/20" /><button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400" aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button></div>
            {mode === 'signup' && <input required minLength={6} type="password" value={confirm} onChange={(event) => setConfirm(event.target.value)} placeholder="Confirm password" className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-[#294898] focus:ring-2 focus:ring-[#294898]/20" />}
          </div>

          {err && <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-center text-sm text-red-700">{err}</p>}
          <button type="submit" disabled={busy} className="mt-6 w-full rounded-xl bg-[#294898] py-3.5 font-bold text-white transition-colors hover:bg-[#1d3570] disabled:opacity-60">{busy ? 'Please wait...' : mode === 'signup' ? 'Create account' : t('signIn')}</button>

          <button type="button" onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setErr(null); }} className="mt-5 flex w-full items-center justify-center gap-1.5 text-sm font-semibold text-[#294898] hover:underline">{mode === 'signup' ? <><ArrowLeft className="h-4 w-4" /> Back to sign in</> : <><CheckCircle2 className="h-4 w-4" /> Create a new student account</>}</button>
        </form>
      </div>
    </div>
  );
}
