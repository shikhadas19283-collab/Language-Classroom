import { useState } from 'react';
import { GraduationCap, KeyRound, Mail, UserPlus, LogOut } from 'lucide-react';
import { useApp } from '../lib/AppContext';

interface StudentAuthProps {
  onDone: () => void;
}

export default function StudentAuth({ onDone }: StudentAuthProps) {
  const { t, signIn, signUpStudent, session, isStudent } = useApp();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [addressClass, setAddressClass] = useState('');
  const [batchName, setBatchName] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  // Already a signed-in student: continue
  if (session && isStudent) {
    onDone();
    return null;
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    setBusy(true);
    if (mode === 'login') {
      const error = await signIn(email.trim(), password);
      setBusy(false);
      if (error) setErr(t('invalidLogin'));
      else onDone();
    } else {
      if (!name.trim() || !phone.trim()) {
        setErr(t('fillAllFields'));
        setBusy(false);
        return;
      }
      const error = await signUpStudent(email.trim(), password, { name: name.trim() });
      setBusy(false);
      if (error) {
        setErr(error.includes('already registered') ? 'Email already registered. Please sign in.' : t('error'));
        return;
      }
      // Auto sign-in after signup
      await signIn(email.trim(), password);
      onDone();
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16 bg-slate-50">
      <form
        onSubmit={submit}
        className="w-full max-w-md p-8 rounded-2xl bg-white border border-slate-200 shadow-sm"
      >
        <div className="text-center">
          <div className="inline-flex items-center justify-center h-14 w-14 rounded-full bg-[#294898]">
            {mode === 'signup' ? (
              <UserPlus className="h-7 w-7 text-white" />
            ) : (
              <GraduationCap className="h-7 w-7 text-white" />
            )}
          </div>
          <h2 className="mt-4 text-2xl font-extrabold text-slate-900">
            {mode === 'signup' ? t('studentSignup') : t('studentLogin')}
          </h2>
        </div>

        <div className="mt-8 space-y-4">
          {mode === 'signup' && (
            <>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t('yourName')}
                className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:border-[#294898] focus:ring-2 focus:ring-[#294898]/20 outline-none"
              />
              <input
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={t('yourPhone')}
                type="tel"
                className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:border-[#294898] focus:ring-2 focus:ring-[#294898]/20 outline-none"
              />
              <input
                value={addressClass}
                onChange={(e) => setAddressClass(e.target.value)}
                placeholder={t('addressClass')}
                className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:border-[#294898] focus:ring-2 focus:ring-[#294898]/20 outline-none"
              />
              <input
                value={batchName}
                onChange={(e) => setBatchName(e.target.value)}
                placeholder={t('batch')}
                className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:border-[#294898] focus:ring-2 focus:ring-[#294898]/20 outline-none"
              />
            </>
          )}
          <div className="relative">
            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t('email')}
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 focus:border-[#294898] focus:ring-2 focus:ring-[#294898]/20 outline-none"
            />
          </div>
          <div className="relative">
            <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t('password')}
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 focus:border-[#294898] focus:ring-2 focus:ring-[#294898]/20 outline-none"
            />
          </div>
        </div>

        {err && <p className="mt-4 text-sm text-red-600 text-center">{err}</p>}

        <button
          type="submit"
          disabled={busy}
          className="mt-6 w-full py-3.5 rounded-xl bg-[#294898] text-white font-bold hover:bg-[#1d3570] transition-colors disabled:opacity-60"
        >
          {busy
            ? t('signingIn')
            : mode === 'signup'
              ? t('studentSignup')
              : t('signIn')}
        </button>

        <button
          type="button"
          onClick={() => {
            setMode(mode === 'login' ? 'signup' : 'login');
            setErr(null);
          }}
          className="mt-4 w-full text-sm font-semibold text-[#294898] hover:underline text-center"
        >
          {mode === 'login' ? t('noAccount') : t('haveAccount')}
        </button>
      </form>
    </div>
  );
}

export function SignOutButton({ onDone }: { onDone: () => void }) {
  const { signOut } = useApp();
  return (
    <button
      onClick={async () => {
        await signOut();
        onDone();
      }}
      className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold text-white bg-[#294898] hover:bg-[#1d3570] transition-colors"
    >
      <LogOut className="h-4 w-4" />
      Sign Out
    </button>
  );
}
