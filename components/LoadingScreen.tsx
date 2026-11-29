"use client";

interface LoadingScreenProps {
  isVisible: boolean;
  isDark?: boolean;
  message?: string;
}

export default function LoadingScreen({
  isVisible,
  isDark = false,
  message = 'Menghubungkan ke TiDB Cloud & memuat 2.001 data wilayah...',
}: LoadingScreenProps) {
  return (
    <div
      aria-hidden={!isVisible}
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center transition-all duration-500 ease-out ${
        isVisible
          ? 'opacity-100 scale-100 pointer-events-auto visible'
          : 'opacity-0 scale-105 pointer-events-none invisible'
      } ${
        isDark
          ? 'bg-gradient-to-br from-[#0b1120] via-[#0f172a] to-[#1e293b] text-white'
          : 'bg-gradient-to-br from-[#eef7ff] via-[#f8fafc] to-[#eef5e1] text-slate-900'
      }`}
    >
      {/* Ring Spinner Ganda */}
      <div className="relative flex items-center justify-center w-24 h-24 mb-6">
        <div
          className={`absolute inset-0 rounded-full border-4 ${
            isDark ? 'border-slate-700/70' : 'border-blue-100'
          }`}
        />
        <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-[#2F97FF] border-r-[#00C8FF] animate-spin" />
        <div
          className="absolute inset-2.5 rounded-full border-4 border-transparent border-b-[#06AF00] border-l-[#22c55e] animate-spin"
          style={{ animationDirection: 'reverse', animationDuration: '1.2s' }}
        />

        {/* Ikon Tengah (bisa diganti <img> logo BPJS di folder public/) */}
        <div
          className={`w-12 h-12 rounded-full flex items-center justify-center shadow-md font-black text-sm tracking-tight ${
            isDark
              ? 'bg-slate-900 text-[#38bdf8] border border-slate-700'
              : 'bg-white text-[#1681db] border border-blue-100'
          }`}
        >
          UCJ
        </div>
      </div>

      {/* Judul & Subjudul */}
      <h1
        className={`text-2xl md:text-3xl font-black tracking-tight text-center ${
          isDark ? 'text-white' : 'text-slate-900'
        }`}
      >
        DASHBOARD UCJ
      </h1>
      <p
        className={`text-xs md:text-sm font-semibold uppercase tracking-widest mt-1 ${
          isDark ? 'text-sky-400' : 'text-[#1681db]'
        }`}
      >
        BPJS Ketenagakerjaan Kota Medan
      </p>

      {/* Progress Bar Berjalan */}
      <div
        className={`w-64 h-1.5 rounded-full overflow-hidden mt-6 ${
          isDark ? 'bg-slate-800' : 'bg-blue-100'
        }`}
      >
        <div className="h-full w-1/2 rounded-full bg-gradient-to-r from-[#2F97FF] via-[#00C8FF] to-[#06AF00] animate-loading-slide" />
      </div>

      {/* Status Teks + Titik Berkedip */}
      <div className="mt-4 flex items-center gap-2">
        <span className="flex gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-[#06AF00] animate-bounce" />
          <span className="w-1.5 h-1.5 rounded-full bg-[#2F97FF] animate-bounce [animation-delay:150ms]" />
          <span className="w-1.5 h-1.5 rounded-full bg-[#00C8FF] animate-bounce [animation-delay:300ms]" />
        </span>
        <p
          className={`text-xs font-medium ${
            isDark ? 'text-slate-300' : 'text-slate-600'
          }`}
        >
          {message}
        </p>
      </div>
    </div>
  );
}