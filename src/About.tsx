import { MapPin, Phone, Mail, Youtube, User, BookOpen, MessageCircle, PlusSquare, Facebook } from 'lucide-react';
import { useApp } from '../lib/AppContext';
import { useSettings } from '../lib/hooks';
import { INSTITUTE, phoneToDial } from '../lib/constants';

export default function About() {
  const { t } = useApp();
  const { settings } = useSettings();
  const fbUrl = settings?.facebook_url || INSTITUTE.facebook;
  const ytUrl = settings?.youtube_url || INSTITUTE.youtube;
  const whatsappLink = `https://wa.me/${INSTITUTE.whatsappNumber.replace(/[^0-9]/g, '')}`;

  return (
    <section id="about" className="py-16 sm:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          <div>
            <span className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[#294898]">
              <BookOpen className="h-4 w-4" />
              {t('about')}
            </span>
            <h2 className="mt-3 text-3xl sm:text-4xl font-extrabold text-slate-900">
              {t('aboutTitle')}
            </h2>
            <p className="mt-5 text-slate-600 leading-relaxed">{t('aboutP1')}</p>
            <p className="mt-4 text-slate-600 leading-relaxed">{t('aboutP2')}</p>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex items-center gap-3 p-4 rounded-xl bg-blue-50 border border-blue-100">
                <User className="h-8 w-8 text-[#294898]" />
                <div>
                  <div className="font-bold text-slate-900">Supan Sir</div>
                  <div className="text-sm text-slate-500">
                    {t('instructor')} — Brahmanbaria
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 rounded-xl bg-blue-50 border border-blue-100">
                <MapPin className="h-8 w-8 text-[#294898]" />
                <div>
                  <div className="font-bold text-slate-900">Brahmanbaria</div>
                  <div className="text-sm text-slate-500">East Medda, B.Baria-3400</div>
                </div>
              </div>
            </div>
          </div>

          {/* Info card */}
          <div className="rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="bg-[#294898] px-6 py-5">
              <h3 className="text-white font-bold text-lg">{t('campusAddress')}</h3>
            </div>
            <div className="p-6 space-y-5">
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 mt-1 text-[#294898] shrink-0" />
                <div>
                  <div className="font-semibold text-slate-900">{INSTITUTE.addressLine}</div>
                  <div className="text-sm text-slate-500 mt-1">
                    {t('plusCode')}: {INSTITUTE.plusCode}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="h-5 w-5 mt-1 text-[#294898] shrink-0" />
                <div className="flex flex-wrap gap-2">
                  {[INSTITUTE.phone1, INSTITUTE.phone2].map((p) => (
                    <div key={p} className="flex gap-2">
                      <a
                        href={`tel:${phoneToDial(p)}`}
                        className="px-3 py-1.5 rounded-lg bg-[#294898] text-white text-sm font-semibold hover:bg-[#1d3570] transition-colors"
                      >
                        {t('callNow')}: {p}
                      </a>
                      <a
                        href={`https://wa.me/${phoneToDial(p).replace('+', '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 rounded-lg bg-green-600 text-white text-sm font-semibold hover:bg-green-700 transition-colors flex items-center gap-1"
                        aria-label="WhatsApp chat"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        WhatsApp
                      </a>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="h-5 w-5 mt-1 text-[#294898] shrink-0" />
                <a
                  href={`mailto:${INSTITUTE.email}`}
                  className="font-semibold text-[#294898] hover:underline"
                >
                  {INSTITUTE.email}
                </a>
              </div>

              <div className="flex items-start gap-3">
                <Youtube className="h-5 w-5 mt-1 text-red-600 shrink-0" />
                <a
                  href={ytUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-red-600 hover:underline"
                >
                  {INSTITUTE.youtubeLabel}
                </a>
              </div>

              <div className="flex items-start gap-3">
                <Facebook className="h-5 w-5 mt-1 text-[#1877F2] shrink-0" />
                <a
                  href={fbUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#1877F2] hover:underline"
                >
                  Facebook Page
                </a>
              </div>

              <div className="flex items-start gap-3">
                <Facebook className="h-5 w-5 mt-1 text-[#1877F2] shrink-0" />
                <a
                  href={fbUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#1877F2] hover:underline"
                >
                  Facebook Page
                </a>
              </div>

              <div className="flex items-start gap-3">
                <PlusSquare className="h-5 w-5 mt-1 text-[#294898] shrink-0" />
                <div className="text-sm text-slate-500">
                  Plus Code: <span className="font-mono font-semibold text-slate-700">X4M6+CRH</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
