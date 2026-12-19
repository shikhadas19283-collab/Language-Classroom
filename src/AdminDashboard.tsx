import { useState } from 'react';
import {
  LayoutDashboard,
  BookOpen,
  ClipboardList,
  Settings,
  Plus,
  Pencil,
  Trash2,
  LogOut,
  Check,
  X,
  Home,
} from 'lucide-react';
import { useApp } from '../lib/AppContext';
import { useCourses, useEnrollments, useSettings } from '../lib/hooks';
import { supabase } from '../lib/supabase';
import type { Course, Enrollment } from '../lib/types';
import CourseForm from './CourseForm';
import MapPicker from './MapPicker';

interface AdminDashboardProps {
  onGoPublic: () => void;
}

type Tab = 'courses' | 'orders' | 'settings';

export default function AdminDashboard({ onGoPublic }: AdminDashboardProps) {
  const { t, lang, signOut } = useApp();
  const [tab, setTab] = useState<Tab>('courses');
  const { courses, loading: coursesLoading, refresh: refreshCourses } = useCourses();
  const { enrollments, loading: ordersLoading, refresh: refreshOrders } = useEnrollments(true);
  const { settings, refresh: refreshSettings } = useSettings();

  const [formCourse, setFormCourse] = useState<Course | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  // Map picker state
  const [pin, setPin] = useState<{ lat: number; lng: number }>({
    lat: settings?.map_lat ?? 23.9835,
    lng: settings?.map_lng ?? 91.1121,
  });
  const [pinLoaded, setPinLoaded] = useState(false);
  const [savingPin, setSavingPin] = useState(false);
  const [pinSaved, setPinSaved] = useState(false);

  // Sync pin from settings once loaded
  if (!pinLoaded && settings) {
    setPinLoaded(true);
    setPin({ lat: settings.map_lat, lng: settings.map_lng });
  }

  const [bkash, setBkash] = useState('');
  const [nagad, setNagad] = useState('');
  const [fbUrl, setFbUrl] = useState('');
  const [ytUrl, setYtUrl] = useState('');
  const [smartUrl, setSmartUrl] = useState('');
  const [payLoaded, setPayLoaded] = useState(false);
  const [paySaving, setPaySaving] = useState(false);
  const [paySaved, setPaySaved] = useState(false);

  if (!payLoaded && settings) {
    setPayLoaded(true);
    setBkash(settings.bkash_number);
    setNagad(settings.nagad_number);
    setFbUrl(settings.facebook_url ?? '');
    setYtUrl(settings.youtube_url ?? '');
    setSmartUrl(settings.smart_learning_url ?? 'https://edunexus-ai-khup.vercel.app');
  }

  const deleteCourse = async (c: Course) => {
    if (!window.confirm(t('confirmDelete'))) return;
    setBusyId(c.id);
    await supabase.from('courses').delete().eq('id', c.id);
    setBusyId(null);
    refreshCourses();
  };

  const setOrderStatus = async (order: Enrollment, status: 'approved' | 'rejected') => {
    setBusyId(order.id);
    await supabase.from('enrollments').update({ status }).eq('id', order.id);
    setBusyId(null);
    refreshOrders();
  };

  const savePin = async () => {
    setSavingPin(true);
    setPinSaved(false);
    await supabase
      .from('site_settings')
      .update({ map_lat: pin.lat, map_lng: pin.lng, updated_at: new Date().toISOString() })
      .eq('id', 1);
    setSavingPin(false);
    setPinSaved(true);
    refreshSettings();
  };

  const savePayments = async () => {
    setPaySaving(true);
    setPaySaved(false);
    await supabase
      .from('site_settings')
      .update({
        bkash_number: bkash.trim(),
        nagad_number: nagad.trim(),
        facebook_url: fbUrl.trim(),
        youtube_url: ytUrl.trim(),
        smart_learning_url: smartUrl.trim() || 'https://edunexus-ai-khup.vercel.app',
        updated_at: new Date().toISOString(),
      })
      .eq('id', 1);
    setPaySaving(false);
    setPaySaved(true);
    refreshSettings();
  };

  const tabs: { key: Tab; label: string; icon: typeof BookOpen }[] = [
    { key: 'courses', label: t('tabCourses'), icon: BookOpen },
    { key: 'orders', label: t('tabOrders'), icon: ClipboardList },
    { key: 'settings', label: t('tabSettings'), icon: Settings },
  ];

  const inputCls =
    'w-full px-3.5 py-2.5 rounded-lg border border-slate-300 focus:border-[#294898] focus:ring-2 focus:ring-[#294898]/20 outline-none text-sm';

  const statusBadge = (s: Enrollment['status']) => {
    const map = {
      pending: 'bg-amber-100 text-amber-800',
      approved: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-700',
    } as const;
    const label = { pending: t('pending'), approved: t('approved'), rejected: t('rejected') }[s];
    return (
      <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${map[s]}`}>{label}</span>
    );
  };

  return (
    <div className="min-h-screen bg-slate-100">
      {/* Admin top bar */}
      <div className="bg-[#1a2f63] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2 font-bold">
            <LayoutDashboard className="h-5 w-5 text-[#7D9CE0]" />
            {t('welcomeAdmin')}
          </div>
          <div className="flex gap-2">
            <button
              onClick={onGoPublic}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold text-blue-100 hover:bg-white/10"
            >
              <Home className="h-4 w-4" />
              {t('home')}
            </button>
            <button
              onClick={() => signOut()}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-white/10 hover:bg-white/20"
            >
              <LogOut className="h-4 w-4" />
              {t('logout')}
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Tabs */}
        <div className="flex flex-wrap gap-2">
          {tabs.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-colors ${
                tab === key
                  ? 'bg-[#294898] text-white shadow'
                  : 'bg-white text-slate-600 hover:bg-blue-50 border border-slate-200'
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </div>

        {/* Courses tab */}
        {tab === 'courses' && (
          <div className="mt-6">
            <div className="flex justify-end">
              <button
                onClick={() => {
                  setFormCourse(null);
                  setShowForm(true);
                }}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-green-600 text-white font-bold hover:bg-green-700 transition-colors"
              >
                <Plus className="h-4 w-4" />
                {t('addCourse')}
              </button>
            </div>

            {coursesLoading ? (
              <p className="mt-8 text-center text-slate-500">{t('loading')}</p>
            ) : (
              <div className="mt-4 space-y-3">
                {courses.map((c) => (
                  <div
                    key={c.id}
                    className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center gap-3 justify-between"
                  >
                    <div>
                      <div className="font-bold text-slate-900">
                        {lang === 'en' ? c.title_en : c.title_bn}
                      </div>
                      <div className="text-sm text-slate-500 mt-0.5">
                        {lang === 'en' ? c.title_bn : c.title_en} · ৳
                        {Number(c.fee_bdt).toLocaleString('en-BD')}
                      </div>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <button
                        onClick={() => {
                          setFormCourse(c);
                          setShowForm(true);
                        }}
                        className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#294898] text-white text-sm font-semibold hover:bg-[#1d3570]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        {t('edit')}
                      </button>
                      <button
                        onClick={() => deleteCourse(c)}
                        disabled={busyId === c.id}
                        className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-red-600 text-white text-sm font-semibold hover:bg-red-700 disabled:opacity-60"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        {t('delete')}
                      </button>
                    </div>
                  </div>
                ))}
                {courses.length === 0 && (
                  <p className="text-center text-slate-500 py-8">{t('noCourses')}</p>
                )}
              </div>
            )}
          </div>
        )}

        {/* Orders tab */}
        {tab === 'orders' && (
          <div className="mt-6">
            {ordersLoading ? (
              <p className="text-center text-slate-500 py-8">{t('loading')}</p>
            ) : enrollments.length === 0 ? (
              <p className="text-center text-slate-500 py-8">{t('noOrders')}</p>
            ) : (
              <div className="space-y-3">
                {enrollments.map((o) => (
                  <div
                    key={o.id}
                    className="bg-white rounded-xl border border-slate-200 p-4"
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center gap-3 justify-between">
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-1 text-sm flex-1">
                        <div>
                          <span className="font-semibold text-slate-500">{t('student')}:</span>{' '}
                          <span className="font-bold text-slate-900">{o.student_name}</span>
                        </div>
                        <div>
                          <span className="font-semibold text-slate-500">{t('courses')}:</span>{' '}
                          {o.course_title}
                        </div>
                        <div>
                          <span className="font-semibold text-slate-500">{t('transactionId')}:</span>{' '}
                          <span className="font-mono font-bold">{o.transaction_id}</span>
                        </div>
                        <div>
                          <span className="font-semibold text-slate-500">{t('yourPhone')}:</span>{' '}
                          {o.student_phone}
                        </div>
                        {o.student_email && (
                          <div>
                            <span className="font-semibold text-slate-500">{t('email')}:</span>{' '}
                            {o.student_email}
                          </div>
                        )}
                        {o.student_address && (
                          <div>
                            <span className="font-semibold text-slate-500">{t('studentAddressClass')}:</span>{' '}
                            {o.student_address}
                          </div>
                        )}
                        <div>
                          <span className="font-semibold text-slate-500">{t('paymentMethod')}:</span>{' '}
                          <span className="font-bold">{o.payment_method}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {statusBadge(o.status)}
                        {o.status !== 'approved' && (
                          <button
                            onClick={() => setOrderStatus(o, 'approved')}
                            disabled={busyId === o.id}
                            className="flex items-center gap-1 px-3 py-2 rounded-lg bg-green-600 text-white text-xs font-bold hover:bg-green-700 disabled:opacity-60"
                          >
                            <Check className="h-3.5 w-3.5" />
                            {t('approve')}
                          </button>
                        )}
                        {o.status !== 'rejected' && (
                          <button
                            onClick={() => setOrderStatus(o, 'rejected')}
                            disabled={busyId === o.id}
                            className="flex items-center gap-1 px-3 py-2 rounded-lg bg-red-600 text-white text-xs font-bold hover:bg-red-700 disabled:opacity-60"
                          >
                            <X className="h-3.5 w-3.5" />
                            {t('reject')}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Settings tab */}
        {tab === 'settings' && (
          <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Map picker */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6">
              <h3 className="font-bold text-slate-900">{t('mapPickerTitle')}</h3>
              <p className="mt-1 text-sm text-slate-500">{t('mapPickerHint')}</p>
              <div className="mt-4">
                <MapPicker lat={pin.lat} lng={pin.lng} onPick={(lat, lng) => setPin({ lat, lng })} />
              </div>
              <button
                onClick={savePin}
                disabled={savingPin}
                className="mt-4 w-full py-3 rounded-xl bg-[#294898] text-white font-bold hover:bg-[#1d3570] disabled:opacity-60"
              >
                {savingPin ? t('saving') : pinSaved ? t('saved') : t('savePin')}
              </button>
            </div>

            {/* Payment numbers */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 h-fit">
              <h3 className="font-bold text-slate-900">{t('paymentNumber')}</h3>
              <div className="mt-4 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    {t('bkashNumber')}
                  </label>
                  <input value={bkash} onChange={(e) => setBkash(e.target.value)} className={inputCls} />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    {t('nagadNumber')}
                  </label>
                  <input value={nagad} onChange={(e) => setNagad(e.target.value)} className={inputCls} />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    {t('facebookUrl')}
                  </label>
                  <input
                    value={fbUrl}
                    onChange={(e) => setFbUrl(e.target.value)}
                    className={inputCls}
                    placeholder="https://facebook.com/YourPage"
                    type="url"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    {t('youtubeUrl')}
                  </label>
                  <input
                    value={ytUrl}
                    onChange={(e) => setYtUrl(e.target.value)}
                    className={inputCls}
                    placeholder="https://youtube.com/@YourChannel"
                    type="url"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    {t('smartLearningUrl')}
                  </label>
                  <input
                    value={smartUrl}
                    onChange={(e) => setSmartUrl(e.target.value)}
                    className={inputCls}
                    placeholder="https://edunexus-ai-khup.vercel.app"
                    type="url"
                  />
                </div>
                <button
                  onClick={savePayments}
                  disabled={paySaving}
                  className="w-full py-3 rounded-xl bg-[#294898] text-white font-bold hover:bg-[#1d3570] disabled:opacity-60"
                >
                  {paySaving ? t('saving') : paySaved ? t('saved') : t('save')}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {showForm && (
        <CourseForm
          course={formCourse}
          onClose={() => setShowForm(false)}
          onSaved={() => {
            setShowForm(false);
            refreshCourses();
          }}
        />
      )}
    </div>
  );
}
