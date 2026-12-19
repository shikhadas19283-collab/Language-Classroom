import { Facebook, Youtube, Mail, MapPin, Phone } from 'lucide-react';
import { LogoLockup } from './Logo';
import { useApp } from '../lib/AppContext';
import { useSettings } from '../lib/hooks';
import { INSTITUTE, phoneToDial } from '../lib/constants';
import { DEFAULT_SITE_SETTINGS, useSiteSettings } from '../lib/siteSettings';

interface FooterProps {
  onNavigate: (v: string) => void;
  onGoSection: (id: string) => void;
}

export default function Footer({ onNavigate, onGoSection }: FooterProps) {
  const { t } = useApp();
  const { settings } = useSiteSettings();
  const site = settings ?? DEFAULT_SITE_SETTINGS;
  const whatsappLink = `https://wa.me/${site.whatsapp.replace(/[^0-9]/g, '')}`;

  return (
    <footer className="bg-[#1a2f63] text-blue-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {/* Brand */}
          <div>
            <LogoLockup light size={48} />
            <p className="mt-4 text-sm leading-relaxed text-blue-200">
              {site.address}
            </p>
            <a
              href={site.youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-semibold transition-colors"
            >
              <Youtube className="h-4 w-4" />
              {INSTITUTE.youtubeLabel}
            </a>
            <div>
              <a
                href={site.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 mr-2 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1877F2] hover:bg-[#0f5cc4] text-white text-sm font-semibold transition-colors"
              >
                <Facebook className="h-4 w-4" />
                Facebook Page
              </a>
            </div>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4">
              {t('quickLinks')}
            </h4>
            <ul className="space-y-2 text-sm">
              {[
                { label: t('home'), fn: () => onNavigate('home') },
                { label: t('about'), fn: () => onGoSection('about') },
                { label: t('courses'), fn: () => onGoSection('courses') },
                { label: t('contact'), fn: () => onGoSection('contact') },
              ].map((item) => (
                <li key={item.label}>
                  <button
                    onClick={item.fn}
                    className="hover:text-white transition-colors"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
              <li>
                <button
                  onClick={() => onNavigate('admin')}
                  className="hover:text-white transition-colors"
                >
                  {t('admin')}
                </button>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4">
              {t('getInTouch')}
            </h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2">
                <MapPin className="h-4 w-4 mt-0.5 shrink-0 text-[#7D9CE0]" />
                <span>{site.address}</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0 text-[#7D9CE0]" />
                <a href={`tel:${phoneToDial(site.phone1)}`} className="hover:text-white">
                  {site.phone1}
                </a>
                <span className="text-blue-300">|</span>
                <a href={`tel:${phoneToDial(site.phone2)}`} className="hover:text-white">
                  {site.phone2}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-[#7D9CE0]" />
                <a href={`mailto:${site.email}`} className="hover:text-white">
                  {site.email}
                </a>
              </li>
            </ul>
            <div className="flex gap-3 mt-5">
              <a
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-lg bg-green-600 hover:bg-green-700 text-white transition-colors"
                aria-label="WhatsApp"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.2-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
                </svg>
              </a>
              <a
                href={site.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-lg bg-[#1877F2] hover:bg-[#0f5cc4] text-white transition-colors"
                aria-label="Facebook"
              >
                <Facebook className="h-5 w-5" />
              </a>
              <a
                href={`mailto:${site.email}`}
                className="p-2 rounded-lg bg-[#7D9CE0] hover:bg-[#5b7fc9] text-white transition-colors"
                aria-label="Email"
              >
                <Mail className="h-5 w-5" />
              </a>
              <a
                href={site.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-lg bg-red-600 hover:bg-red-700 text-white transition-colors"
                aria-label="YouTube"
              >
                <Youtube className="h-5 w-5" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-blue-800/50 text-center text-xs text-blue-300">
          © {new Date().getFullYear()} Language Classroom. {t('allRights')}
        </div>
      </div>
    </footer>
  );
}
