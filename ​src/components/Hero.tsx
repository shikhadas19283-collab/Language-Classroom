import { GraduationCap, Phone } from 'lucide-react';
import { useApp } from '../lib/AppContext';
import { DEFAULT_SITE_SETTINGS, useSiteSettings } from '../lib/siteSettings';

interface HeroProps {
  onExplore: () => void;
  onContact: () => void;
}

export default function Hero({ onExplore, onContact }: HeroProps) {
  const { t, lang } = useApp();
  const { settings } = useSiteSettings();
  const site = settings ?? DEFAULT_SITE_SETTINGS;

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-[#294898] via-[#25408a] to-[#1a2f63] text-white">
      {/* Decorative shapes */}
      <div className="absolute top-0 right-0 w-72 h-72 bg-[#7D9CE0]/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-[#7D9CE0]/10 rounded-full blur-3xl translate-y-1/3 -translate-x-1/4" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-20 sm:py-28">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#7D9CE0]/30 border border-[#7D9CE0]/50 text-sm font-semibold text-blue-100">
            <GraduationCap className="h-4 w-4" />
            {t('heroBadge')}
          </span>

          <h1 className="mt-6 text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight tracking-tight">
            {lang === 'en' ? (
              <>
                A Platform to Learn and{' '}
                <span className="text-[#9db8ec]">Practice Languages</span>
              </>
            ) : (
              <>
                একটি ভাষা <span className="text-[#9db8ec]">শিক্ষা ও ভাষা অনুশীলন</span> কেন্দ্র
              </>
            )}
          </h1>

          <p className="mt-4 text-lg sm:text-xl font-medium text-[#9db8ec]">
            {lang === 'en'
              ? 'একটি ভাষা শিক্ষা ও ভাষা অনুশীলন কেন্দ্র'
              : 'A Platform to Learn and Practice Languages'}
          </p>

          <p className="mt-6 text-base sm:text-lg leading-relaxed text-blue-100 max-w-2xl">
            {t('heroSub')}
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <button
              onClick={onExplore}
              className="px-7 py-3.5 rounded-xl bg-white text-[#294898] font-bold hover:bg-blue-50 hover:shadow-lg transition-all"
            >
              {t('exploreCourses')}
            </button>
            <a
              href={`tel:${site.phone1}`}
              className="flex items-center gap-2 px-7 py-3.5 rounded-xl border-2 border-[#7D9CE0] text-white font-bold hover:bg-[#7D9CE0]/20 transition-colors"
            >
              <Phone className="h-4 w-4" />
              {site.phone1}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
