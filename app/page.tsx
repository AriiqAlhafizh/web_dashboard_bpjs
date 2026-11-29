// app/page.tsx

"use client";
import { useState, useEffect, useCallback } from 'react';

import Header from '../components/Header';
import KpiCards from '../components/KpiCards';
import KecamatanTables from '../components/KecamatanTables';
import KelurahanTables from '../components/KelurahanTables';
import KeplingTables from '../components/KeplingTables';
import LoadingScreen from '../components/LoadingScreen';

interface ApiDashboardRow {
  doc_id: number;
  wilayah: string;
  kecamatan: string;
  kelurahan: string;
  lingkungan: string;
  target: number;
  tk_rekap: number;
  tk_form: number;
  last_update_rekap: string;
  last_update_form: string;
}

interface KeplingItem {
  id: string;
  kecamatan: string;
  kelurahan: string;
  lingkungan: string;
  target: number;
  tk_aktif: number;
  tk_form: number;
  tk_rekap: number;
  [key: string]: unknown;
}

async function fetchDashboardData(): Promise<{
  data: KeplingItem[];
  lastUpdate: string | null;
}> {
  const res = await fetch('/api/dashboard', { cache: 'no-store' });
  const json = (await res.json()) as {
    status?: string;
    lastUpdate?: string | null;
    data?: ApiDashboardRow[];
    error?: string;
  };

  if (!res.ok || json.status !== 'ok') {
    throw new Error(json.error || `HTTP ${res.status}`);
  }

  // Di TiDB: tk_form = Akuisisi (kolom G KEP), tk_rekap = TK Aktif (kolom H KEP)
  const mapped: KeplingItem[] = (json.data || []).map((row) => ({
    id: row.wilayah,
    kecamatan: row.kecamatan,
    kelurahan: row.kelurahan,
    lingkungan: row.lingkungan,
    target: Number(row.target) || 0,
    tk_aktif: Number(row.tk_form) || 0,
    tk_form: Number(row.tk_form) || 0,
    tk_rekap: Number(row.tk_rekap) || 0,
  }));

  return {
    data: mapped,
    lastUpdate: json.lastUpdate || null,
  };
}

export default function Home() {
  const [activeTab, setActiveTab] = useState<'KEC' | 'KEL' | 'KEPLING'>('KEC');
  const [filterKec, setFilterKec] = useState<string[]>(['ALL']);
  const [filterKel, setFilterKel] = useState<string[]>(['ALL']);

  const [dataKepling, setDataKepling] = useState<KeplingItem[]>([]);
  const [lastUpdate, setLastUpdate] = useState<string | null>(null);
  const [refreshCount, setRefreshCount] = useState<number>(0);
  const [initialLoading, setInitialLoading] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isDark, setIsDark] = useState<boolean>(false);

  const [mountedTabs, setMountedTabs] = useState<Record<string, boolean>>({
    KEC: true,
    KEL: false,
    KEPLING: false,
  });

  useEffect(() => {
    let cancelled = false;

    const loadInitial = async () => {
      try {
        // Jeda minimal 700ms agar transisi animasi loading terlihat mulus
        const [result] = await Promise.all([
          fetchDashboardData(),
          new Promise((resolve) => setTimeout(resolve, 700)),
        ]);
        if (cancelled) return;
        setDataKepling(result.data);
        setLastUpdate(result.lastUpdate);
        setError(null);
      } catch (err: unknown) {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'Gagal mengambil data dari TiDB Cloud');
      } finally {
        if (!cancelled) {
          setLoading(false);
          setInitialLoading(false);
        }
      }
    };

    void loadInitial();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleRefresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchDashboardData();
      setDataKepling(result.data);
      setLastUpdate(result.lastUpdate);
      setRefreshCount((c) => c + 1);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Gagal mengambil data dari TiDB Cloud');
    } finally {
      setLoading(false);
    }
  }, []);

  const handleTabChange = (tab: 'KEC' | 'KEL' | 'KEPLING') => {
    setActiveTab(tab);
    setFilterKec(['ALL']);
    setFilterKel(['ALL']);
    setMountedTabs((prev) => (prev[tab] ? prev : { ...prev, [tab]: true }));
  };

  return (
    <>
      <LoadingScreen isVisible={initialLoading} isDark={isDark} />

      <main
        className={`min-h-screen font-sans overflow-x-auto flex flex-col transition-colors duration-300 ${
          isDark ? 'bg-[#0b1120] text-slate-100' : 'bg-[#f3f4ec] text-slate-900'
        }`}
      >
        <div className="min-w-[1500px] mx-auto flex flex-col flex-1 w-full relative">
          <Header
            activeTab={activeTab}
            setActiveTab={handleTabChange}
            lastUpdate={lastUpdate}
            loading={loading}
            onRefresh={() => void handleRefresh()}
            isDark={isDark}
            onToggleDark={() => setIsDark((prev) => !prev)}
          />

          {error && (
            <div className="mx-4 mt-3 px-4 py-3 rounded-md bg-red-100 border border-red-300 text-red-800 text-sm flex items-center justify-between">
              <span>Gagal memuat data dari TiDB Cloud: {error}</span>
              <button
                onClick={() => void handleRefresh()}
                className="px-3 py-1 rounded bg-red-600 text-white font-semibold text-xs hover:bg-red-700 cursor-pointer"
              >
                Coba Lagi
              </button>
            </div>
          )}

          <div className="p-4 flex gap-4 mt-2 flex-1">
            <div className="flex-none">
              <KpiCards
                data={dataKepling}
                activeTab={activeTab}
                filterKec={filterKec}
                filterKel={filterKel}
                isDark={isDark}
              />
            </div>

            <div className="flex-1 flex min-w-0 relative">
              {mountedTabs.KEC && (
                <div className={`flex-1 flex min-w-0 ${activeTab === 'KEC' ? '' : 'hidden'}`}>
                  <KecamatanTables data={dataKepling} isDark={isDark} />
                </div>
              )}
              {mountedTabs.KEL && (
                <div className={`flex-1 flex min-w-0 ${activeTab === 'KEL' ? '' : 'hidden'}`}>
                  <KelurahanTables
                    data={dataKepling}
                    filterKec={filterKec}
                    setFilterKec={setFilterKec}
                    filterKel={filterKel}
                    setFilterKel={setFilterKel}
                    isDark={isDark}
                  />
                </div>
              )}
              {mountedTabs.KEPLING && (
                <div className={`flex-1 flex min-w-0 ${activeTab === 'KEPLING' ? '' : 'hidden'}`}>
                  <KeplingTables
                    key={refreshCount}
                    data={dataKepling}
                    filterKec={filterKec}
                    setFilterKec={setFilterKec}
                    filterKel={filterKel}
                    setFilterKel={setFilterKel}
                    isDark={isDark}
                  />
                </div>
              )}
            </div>
          </div>

          <footer
            className={`text-white text-center py-4 mt-2 w-full shadow-inner transition-colors duration-300 ${
              isDark ? 'bg-[#1e293b]' : 'bg-[#2F97FF]'
            }`}
          >
            <h1 className="font-bold text-[16px] tracking-wider uppercase mt-0.5">
              BPJS Ketenagakerjaan
            </h1>
          </footer>
        </div>
      </main>
    </>
  );
}