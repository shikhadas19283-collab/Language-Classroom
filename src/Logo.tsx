interface LogoProps {
  size?: number;
  light?: boolean;
}

export function LogoMark({ size = 40 }: { size?: number }) {
  return <img src="/logo.png" alt="Language Classroom logo" width={size} height={size} className="rounded-lg object-contain" />;
}

export function LogoLockup({ light = false, size = 44 }: LogoProps) {
  return (
    <div className="flex items-center gap-3">
      <LogoMark size={size} />
      <div className="leading-tight">
        <div
          className={`font-extrabold tracking-tight ${
            light ? 'text-white' : 'text-[#294898]'
          } text-lg sm:text-xl`}
        >
          Language Classroom
        </div>
        <div
          className={`text-[10px] sm:text-[11px] font-medium ${
            light ? 'text-blue-100' : 'text-slate-500'
          }`}
        >
          A Platform to Learn and Practice Languages
        </div>
        <div
          className={`text-[10px] sm:text-[11px] font-medium ${
            light ? 'text-blue-200' : 'text-slate-500'
          }`}
        >
          একটি ভাষা শিক্ষা ও ভাষা অনুশীলন কেন্দ্র
        </div>
      </div>
    </div>
  );
}
