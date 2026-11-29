// components/Header.tsx

interface HeaderProps {
  activeTab: 'KEC' | 'KEL' | 'KEPLING';
  setActiveTab: (tab: 'KEC' | 'KEL' | 'KEPLING') => void;
  lastUpdate?: string | null;
  loading?: boolean;
  onRefresh?: () => void;
  isDark?: boolean;
  onToggleDark?: () => void;
}

const formatLastUpdate = (raw?: string | null) => {
  if (!raw) return 'Belum ada data';
  const date = new Date(raw);
  if (isNaN(date.getTime())) return raw;
  return date.toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZoneName: 'short',
  });
};

const Header = ({
  activeTab,
  setActiveTab,
  lastUpdate,
  loading = false,
  onRefresh,
  isDark = false,
  onToggleDark,
}: HeaderProps) => {
  return (
    <div className="w-full shadow-sm">
      <header
        className={`relative py-4 overflow-hidden flex justify-center items-center transition-colors duration-300 ${
          isDark ? 'bg-[#0f172a]' : 'bg-[#ffffff]'
        }`}
      >
        <div className="text-center z-10 shrink-0 px-4">
          <h1
            className={`text-[30px] xl:text-[36px] font-black leading-none tracking-tight transition-colors duration-300 ${
              isDark ? 'text-white' : 'text-[#000000]'
            }`}
          >
            DASHBOARD UCJ
          </h1>
        </div>
      </header>

      <div
        className={`text-white min-h-[50px] px-5 py-2 flex justify-between items-center relative border-t z-30 transition-colors duration-300 ${
          isDark
            ? 'bg-[#1e293b] border-slate-700'
            : 'bg-[#00C8FF] border-blue-400'
        }`}
      >
        <div className="text-xs font-semibold text-white/95 z-10">
          Update data: <span className="font-bold">{formatLastUpdate(lastUpdate)}</span>
        </div>

        <div className="absolute left-1/2 -translate-x-1/2 flex gap-2 xl:gap-3">
          {(['KEC', 'KEL', 'KEPLING'] as const).map((tab) => {
            const label =
              tab === 'KEC' ? 'Kecamatan' : tab === 'KEL' ? 'Kelurahan' : 'Kepala Lingkungan';
            const isActive = activeTab === tab;
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-7 xl:px-9 py-1.5 text-sm font-bold rounded-md transition-all cursor-pointer ${
                  isActive
                    ? isDark
                      ? 'bg-[#38bdf8] text-slate-950 shadow-md'
                      : 'bg-white text-[#000000] shadow-md'
                    : isDark
                    ? 'bg-slate-700 text-slate-200 hover:bg-slate-600'
                    : 'bg-[#46A3FF] text-white hover:bg-[#1565c0]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div className="z-10 flex items-center gap-2">
          {onToggleDark && (
            <button
              onClick={onToggleDark}
              className={`px-3.5 py-1.5 text-xs font-bold rounded-md shadow-sm transition-all cursor-pointer ${
                isDark
                  ? 'bg-slate-700 text-amber-300 hover:bg-slate-600 border border-slate-600'
                  : 'bg-white/95 text-slate-800 hover:bg-white'
              }`}
              title="Ubah tema tampilan"
            >
              {isDark ? '☀️ Light' : '🌙 Dark'}
            </button>
          )}
          {onRefresh && (
            <button
              onClick={onRefresh}
              disabled={loading}
              className={`px-4 py-1.5 text-xs font-bold rounded-md disabled:opacity-60 shadow-sm transition-all cursor-pointer ${
                isDark
                  ? 'bg-[#38bdf8] text-slate-950 hover:bg-sky-300'
                  : 'bg-white text-[#0077b6] hover:bg-blue-50'
              }`}
            >
              {loading ? 'Memuat...' : 'Segarkan Data'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default Header;