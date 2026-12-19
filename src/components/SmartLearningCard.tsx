import { Sparkles, ArrowUpRight } from 'lucide-react';
import { useApp } from '../lib/AppContext';
import { useSettings } from '../lib/hooks';

export function useSmartLearningUrl(): string {
  const { settings } = useSettings();
  return settings?.smart_learning_url || 'https://edunexus-ai-khup.vercel.app';
}

export default function SmartLearningCard() {
  const { t } = useApp();
  const url = useSmartLearningUrl();

  return (
    <section className="py-8 sm:py-10 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="group block relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#294898] via-[#25408a] to-[#1a2f63] p-[1.5px] shadow-lg hover:shadow-2xl transition-all"
        >
          <div className="relative rounded-2xl bg-white flex flex-col sm:flex-row items-start sm:items-center gap-5 px-6 sm:px-8 py-6">
            {/* Icon */}
            <div className="shrink-0 relative">
              <div className="absolute inset-0 rounded-2xl bg-[#7D9CE0]/30 blur-md group-hover:bg-[#7D9CE0]/50 transition-colors" />
              <div className="relative flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200">
                <img src="/logo.png" alt="Language Classroom logo" className="h-full w-full object-contain" />
              </div>
            </div>

            {/* Text */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#294898]" />
                <h3 className="font-extrabold text-slate-900 text-lg leading-tight">
                  {t('smartCardTitle')}
                </h3>
              </div>
              <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                {t('smartCardSub')}
              </p>
            </div>

            {/* Button */}
            <div className="shrink-0 flex items-center gap-1.5 px-6 py-3 rounded-xl bg-[#294898] text-white font-bold text-sm group-hover:bg-[#1d3570] group-hover:gap-2.5 transition-all">
              {t('launchSmartApp')}
              <ArrowUpRight className="h-4 w-4" />
            </div>
          </div>

          {/* Decorative glow */}
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-[#7D9CE0]/30 rounded-full blur-3xl pointer-events-none" />
        </a>
      </div>
    </section>
  );
}
