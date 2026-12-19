import { useState } from 'react';
import { Clock, CalendarDays, User, X, IndianRupee, ChevronRight } from 'lucide-react';
import { useApp } from '../lib/AppContext';
import { useCourses } from '../lib/hooks';
import type { Course } from '../lib/types';
import CheckoutModal from './CheckoutModal';

export default function CoursesSection() {
  const { t, lang } = useApp();
  const { courses, loading, error } = useCourses();
  const [detail, setDetail] = useState<Course | null>(null);
  const [checkout, setCheckout] = useState<Course | null>(null);

  return (
    <section id="courses" className="py-16 sm:py-24 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
            {t('coursesTitle')}
          </h2>
          <p className="mt-3 text-slate-600">{t('coursesSub')}</p>
        </div>

        {loading ? (
          <div className="mt-12 text-center text-slate-500">{t('loading')}</div>
        ) : error ? (
          <div className="mt-12 text-center text-red-600">{t('error')}</div>
        ) : courses.length === 0 ? (
          <div className="mt-12 text-center text-slate-500">{t('noCourses')}</div>
        ) : (
          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((c) => (
              <div
                key={c.id}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-lg transition-shadow flex flex-col overflow-hidden"
              >
                <div className="bg-gradient-to-r from-[#294898] to-[#3a5cb0] px-6 py-5">
                  <h3 className="text-white font-bold text-lg leading-snug">
                    {lang === 'en' ? c.title_en : c.title_bn}
                  </h3>
                </div>
                <div className="p-6 flex-1 flex flex-col">
                  <div className="space-y-2.5 text-sm text-slate-600">
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-[#294898]" />
                      <span>
                        <span className="font-semibold">{t('duration')}:</span>{' '}
                        {lang === 'en' ? c.duration_en : c.duration_bn}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CalendarDays className="h-4 w-4 text-[#294898]" />
                      <span>
                        <span className="font-semibold">{t('routine')}:</span>{' '}
                        {lang === 'en' ? c.routine_en : c.routine_bn}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-[#294898]" />
                      <span>
                        <span className="font-semibold">{t('instructor')}:</span>{' '}
                        {lang === 'en' ? c.instructor_en : c.instructor_bn}
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                    <div className="text-2xl font-extrabold text-[#294898]">
                      ৳{Number(c.fee_bdt).toLocaleString('en-BD')}
                    </div>
                    <button
                      onClick={() => setDetail(c)}
                      className="flex items-center gap-1 text-sm font-semibold text-[#294898] hover:gap-2 transition-all"
                    >
                      {t('viewDetails')}
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>

                  <button
                    onClick={() => setCheckout(c)}
                    className="mt-5 w-full py-3 rounded-xl bg-[#294898] text-white font-bold hover:bg-[#1d3570] transition-colors"
                  >
                    {t('enrollNow')}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Details modal */}
      {detail && (
        <div
          className="fixed inset-0 z-[60] bg-black/50 flex items-center justify-center p-4"
          onClick={() => setDetail(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-gradient-to-r from-[#294898] to-[#3a5cb0] px-6 py-5 flex items-start justify-between">
              <h3 className="text-white font-bold text-xl pr-4">
                {lang === 'en' ? detail.title_en : detail.title_bn}
              </h3>
              <button
                onClick={() => setDetail(null)}
                className="p-1 rounded-lg text-white/80 hover:text-white"
                aria-label="Close"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                <div className="p-3 rounded-lg bg-blue-50">
                  <Clock className="h-4 w-4 text-[#294898] mb-1" />
                  <div className="font-semibold text-slate-900">{t('duration')}</div>
                  <div className="text-slate-600">
                    {lang === 'en' ? detail.duration_en : detail.duration_bn}
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-blue-50">
                  <CalendarDays className="h-4 w-4 text-[#294898] mb-1" />
                  <div className="font-semibold text-slate-900">{t('routine')}</div>
                  <div className="text-slate-600">
                    {lang === 'en' ? detail.routine_en : detail.routine_bn}
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-blue-50">
                  <User className="h-4 w-4 text-[#294898] mb-1" />
                  <div className="font-semibold text-slate-900">{t('instructor')}</div>
                  <div className="text-slate-600">
                    {lang === 'en' ? detail.instructor_en : detail.instructor_bn}
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <h4 className="font-bold text-slate-900 mb-2">{t('syllabus')}</h4>
                <p className="text-slate-600 whitespace-pre-line leading-relaxed">
                  {lang === 'en' ? detail.details_en : detail.details_bn}
                </p>
              </div>

              <div className="mt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
                <div>
                  <div className="text-sm text-slate-500">{t('fee')}</div>
                  <div className="text-2xl font-extrabold text-[#294898]">
                    ৳{Number(detail.fee_bdt).toLocaleString('en-BD')}
                  </div>
                </div>
                <button
                  onClick={() => {
                    setDetail(null);
                    setCheckout(detail);
                  }}
                  className="px-6 py-3 rounded-xl bg-green-600 text-white font-bold hover:bg-green-700 transition-colors"
                >
                  {t('enrollNow')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {checkout && (
        <CheckoutModal
          course={checkout}
          onClose={() => setCheckout(null)}
        />
      )}
    </section>
  );
}
