import { useState } from 'react';
import { Menu, X, Youtube, Languages, LayoutDashboard, Sparkles } from 'lucide-react';
import { LogoLockup } from './Logo';
import { useApp } from '../lib/AppContext';
import { useSettings } from '../lib/hooks';
import { INSTITUTE } from '../lib/constants';

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  );
}

export function FacebookButton({ url, label = 'Facebook' }: { url: string; label?: string }) {
  if (!url) return null;
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold text-[#1877F2] hover:bg-blue-50 transition-colors"
    >
      <FacebookIcon className="h-4 w-4" />
      Facebook
    </a>
  );
}

export function YoutubeButton({ url }: { url: string }) {
  if (!url) return null;
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold text-red-600 hover:bg-red-50 transition-colors"
    >
      <Youtube className="h-4 w-4" />
      YouTube
    </a>
  );
}

interface HeaderProps {
  onNavigate: (v: string) => void;
  onGoSection: (id: string) => void;
  current: string;
}

export default function Header({ onNavigate, onGoSection, current }: HeaderProps) {
  const { t, lang, setLang, role, signOut } = useApp();
  const { settings } = useSettings();
  const [open, setOpen] = useState(false);

  const fbUrl = settings?.facebook_url || INSTITUTE.facebook;
  const ytUrl = settings?.youtube_url || INSTITUTE.youtube;

  const smartUrl = settings?.smart_learning_url || 'https://edunexus-ai-khup.vercel.app';

  const navItems: { key: string; label: string; action: () => void }[] = [
    { key: 'home', label: t('home'), action: () => onNavigate('home') },
    { key: 'about', label: t('about'), action: () => onGoSection('about') },
    { key: 'courses', label: t('courses'), action: () => onGoSection('courses') },
    { key: 'contact', label: t('contact'), action: () => onGoSection('contact') },
  ];

  const handleNav = (item: { key: string; action: () => void }) => {
    setOpen(false);
    item.action();
  };

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-slate-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16 sm:h-20">
          <button
            onClick={() => onNavigate('home')}
            className="flex items-center gap-2 text-left"
            aria-label="Language Classroom home"
          >
            <LogoLockup size={42} />
          </button>

          <nav className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => (
              <button
                key={item.key}
                onClick={item.action}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                  current === item.key
                    ? 'text-[#294898] bg-blue-50'
                    : 'text-slate-600 hover:text-[#294898] hover:bg-blue-50'
                }`}
              >
                {item.label}
              </button>
            ))}

            <FacebookButton url={fbUrl} />
            <YoutubeButton url={ytUrl} />

            <a
              href={smartUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-bold text-white bg-gradient-to-r from-[#294898] to-[#3a5cb0] hover:from-[#1d3570] hover:to-[#294898] shadow-sm hover:shadow-md transition-all"
            >
              <Sparkles className="h-4 w-4 text-[#7D9CE0]" />
              {t('smartLearning')}
            </a>

            {role !== 'guest' ? (
              <>
                <button
                  onClick={() => onNavigate('admin')}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold text-[#294898] bg-[#7D9CE0]/20 hover:bg-[#7D9CE0]/30 transition-colors"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  {role === 'host' ? t('adminDashboard') : role === 'teacher' ? t('teacherMode') : t('studentPortal')}
                </button>
                <button
                  onClick={() => void signOut()}
                  className="px-4 py-2 rounded-lg text-sm font-semibold text-white bg-[#294898] hover:bg-[#1d3570] transition-colors"
                >
                  {t('logout')}
                </button>
              </>
            ) : (
              <button
                onClick={() => onNavigate('admin')}
                className="px-4 py-2 rounded-lg text-sm font-semibold text-slate-600 hover:text-[#294898] hover:bg-blue-50 transition-colors"
              >
                {t('login')}
              </button>
            )}

            {/* Language toggle */}
            <button
              onClick={() => setLang(lang === 'en' ? 'bn' : 'en')}
              className="ml-2 flex items-center gap-1.5 px-3 py-2 rounded-lg border-2 border-[#294898] text-[#294898] hover:bg-[#294898] hover:text-white transition-colors text-sm font-bold"
              aria-label="Toggle language"
            >
              <Languages className="h-4 w-4" />
              {lang === 'en' ? 'বাংলা' : 'EN'}
            </button>
          </nav>

          {/* Mobile controls */}
          <div className="flex lg:hidden items-center gap-2">
            <button
              onClick={() => setLang(lang === 'en' ? 'bn' : 'en')}
              className="flex items-center gap-1 px-2.5 py-2 rounded-lg border-2 border-[#294898] text-[#294898] text-xs font-bold"
              aria-label="Toggle language"
            >
              <Languages className="h-4 w-4" />
              {lang === 'en' ? 'বাংলা' : 'EN'}
            </button>
            <button
              onClick={() => setOpen(!open)}
              className="p-2 rounded-lg text-slate-700 hover:bg-slate-100"
              aria-label="Toggle menu"
            >
              {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.key}
              onClick={() => handleNav(item)}
              className={`block w-full text-left px-4 py-2.5 rounded-lg text-sm font-semibold ${
                current === item.key ? 'text-[#294898] bg-blue-50' : 'text-slate-600'
              }`}
            >
              {item.label}
            </button>
          ))}
          <a
            href={fbUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold text-[#1877F2]"
          >
            <FacebookIcon className="h-4 w-4" /> Facebook
          </a>
          <a
            href={ytUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold text-red-600"
          >
            <Youtube className="h-4 w-4" /> YouTube
          </a>
          <a
            href={smartUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-bold text-white bg-[#294898]"
          >
            <Sparkles className="h-4 w-4" /> {t('smartLearning')}
          </a>
          {role !== 'guest' ? (
            <>
              <button
                onClick={() => handleNav({ key: 'admin', action: () => onNavigate('admin') })}
                className="block w-full text-left px-4 py-2.5 rounded-lg text-sm font-semibold text-[#294898] bg-blue-50"
              >
                {role === 'host' ? t('adminDashboard') : role === 'teacher' ? t('teacherMode') : t('studentPortal')}
              </button>
              <button
                onClick={() => {
                  setOpen(false);
                  void signOut();
                }}
                className="block w-full text-left px-4 py-2.5 rounded-lg text-sm font-semibold text-white bg-[#294898]"
              >
                {t('logout')}
              </button>
            </>
          ) : (
            <button
              onClick={() => handleNav({ key: 'admin', action: () => onNavigate('admin') })}
              className="block w-full text-left px-4 py-2.5 rounded-lg text-sm font-semibold text-slate-600"
            >
              {t('login')}
            </button>
          )}
        </div>
      )}
    </header>
  );
}
