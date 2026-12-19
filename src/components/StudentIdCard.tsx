import { useRef } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { Download } from 'lucide-react';
import html2canvas from 'html2canvas';
import { useApp } from '../lib/AppContext';
import type { Student } from '../lib/types';

export function initials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');
}

interface IdCardProps {
  student: Student;
}

export default function StudentIdCard({ student }: IdCardProps) {
  const { t } = useApp();
  const cardRef = useRef<HTMLDivElement>(null);

  const download = async () => {
    if (!cardRef.current) return;
    const canvas = await html2canvas(cardRef.current, { scale: 2, backgroundColor: '#ffffff' });
    const link = document.createElement('a');
    link.download = `${student.student_code || 'student'}-id-card.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div>
      <div
        ref={cardRef}
        className="mx-auto w-[340px] rounded-2xl overflow-hidden shadow-lg border border-slate-200 bg-white"
      >
        {/* Header band */}
        <div className="bg-gradient-to-r from-[#294898] to-[#3a5cb0] px-5 py-4 flex items-center gap-3">
          <div className="h-9 w-9 overflow-hidden rounded-lg bg-white p-0.5">
            <img src="/logo.png" alt="Language Classroom logo" className="h-full w-full object-contain" />
          </div>
          <div>
            <div className="text-white font-extrabold text-base leading-tight">Language Classroom</div>
            <div className="text-blue-100 text-[10px]">A Platform to Learn and Practice Languages</div>
          </div>
        </div>

        {/* Body */}
        <div className="px-5 py-5 flex gap-4">
          {/* Initials avatar */}
          <div className="shrink-0">
            <div className="h-20 w-20 rounded-full bg-[#7D9CE0] flex items-center justify-center text-white text-2xl font-extrabold border-4 border-[#294898]/20">
              {initials(student.full_name) || 'LC'}
            </div>
          </div>
          <div className="flex-1 min-w-0 text-sm">
            <div className="font-extrabold text-slate-900 text-base leading-tight truncate">
              {student.full_name}
            </div>
            <div className="mt-1 space-y-0.5 text-xs text-slate-600">
              <div>
                <span className="font-semibold text-slate-500">{t('idNo')}:</span>{' '}
                <span className="font-mono font-bold text-[#294898]">{student.student_code}</span>
              </div>
              {student.batch_name && (
                <div>
                  <span className="font-semibold text-slate-500">{t('batch')}:</span> {student.batch_name}
                </div>
              )}
              {student.address_class && (
                <div className="truncate">
                  <span className="font-semibold text-slate-500">{t('addressClass')}:</span>{' '}
                  {student.address_class}
                </div>
              )}
              <div>
                <span className="font-semibold text-slate-500">{t('yourPhone')}:</span> {student.phone}
              </div>
            </div>
          </div>
        </div>

        {/* Footer: QR + branding */}
        <div className="px-5 pb-5 flex items-end justify-between">
          <div className="text-[10px] text-slate-400 leading-snug">
            East Medda, Brahmanbaria
            <br />
            01711-111906
          </div>
          <div className="bg-white p-1 rounded-lg border border-slate-200">
            <QRCodeCanvas
              value={`LANGUAGE-CLASSROOM|${student.student_code}|${student.full_name}`}
              size={72}
              bgColor="#ffffff"
              fgColor="#294898"
              level="M"
            />
          </div>
        </div>
      </div>

      <button
        onClick={download}
        className="mt-4 mx-auto flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#294898] text-white text-sm font-bold hover:bg-[#1d3570] transition-colors"
      >
        <Download className="h-4 w-4" />
        {t('downloadCard')}
      </button>
    </div>
  );
}
