"use client";
import React, { useState, useRef, useEffect, useMemo } from 'react';

interface KeplingData {
  id?: string;
  kecamatan?: string;
  kelurahan?: string;
  lingkungan?: string;
  target?: number;
  tk_form?: number;
  tk_rekap?: number;
  [key: string]: unknown;
}

interface PesertaItem {
  nik: string;
  nama_tk: string;
  status_tk: string;
}

const DataStudioDropdown = ({
  title,
  options,
  selected,
  onChange,
  isDark = false,
}: {
  title: string;
  options: { label: string; metric: number }[];
  selected: string[];
  onChange: (val: string[]) => void;
  isDark?: boolean;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node))
        setIsOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isAll = selected.includes('ALL');
  const selectedCount = isAll ? options.length : selected.length;
  const filteredOptions = options.filter((o) =>
    o.label.toLowerCase().includes(search.toLowerCase())
  );

  const handleToggleAll = () => (isAll ? onChange([]) : onChange(['ALL']));

  const handleToggleItem = (label: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (isAll) onChange(options.map((o) => o.label).filter((l) => l !== label));
    else {
      if (selected.includes(label)) {
        const newSel = selected.filter((l) => l !== label);
        onChange(newSel.length === 0 ? [] : newSel);
      } else onChange([...selected, label]);
    }
  };

  const handleHanya = (label: string, e: React.MouseEvent) => {
    e.stopPropagation();
    onChange([label]);
  };

  return (
    <div className="relative w-72" ref={dropdownRef}>
      <div
        className={`px-4 py-2.5 text-sm border rounded-lg shadow-sm flex justify-between items-center cursor-pointer font-semibold transition-colors ${
          isDark
            ? 'border-slate-600 text-slate-100 bg-slate-800 hover:bg-slate-700'
            : 'border-gray-300 text-gray-700 bg-white hover:bg-gray-50'
        }`}
        onClick={() => setIsOpen(!isOpen)}
      >
        <span>
          {title} {selectedCount < options.length ? `(${selectedCount})` : ''}
        </span>
        <span className="text-[10px]">▼</span>
      </div>

      {isOpen && (
        <div
          className={`absolute top-full left-0 mt-1 w-72 shadow-2xl rounded-md z-50 border overflow-hidden flex flex-col ${
            isDark ? 'bg-slate-800 border-slate-600 text-slate-100' : 'bg-white border-gray-300'
          }`}
        >
          <div
            className={`px-3 py-2 flex items-center gap-3 font-bold text-xs ${
              isDark ? 'bg-slate-900 text-white' : 'bg-[#9e9e9e] text-black'
            }`}
          >
            <input
              type="checkbox"
              className="w-4 h-4 cursor-pointer accent-gray-700"
              checked={isAll}
              onChange={handleToggleAll}
            />
            <span className="flex-1">
              {title} ({selectedCount})
            </span>
            <span>AKUISISI</span>
          </div>
          <div
            className={`p-2 border-b ${
              isDark ? 'border-slate-700 bg-slate-800' : 'border-gray-200 bg-white'
            }`}
          >
            <div
              className={`flex items-center gap-2 px-2 py-1.5 border rounded-sm ${
                isDark ? 'border-slate-600 bg-slate-900' : 'border-gray-300 bg-white'
              }`}
            >
              <svg
                className="w-4 h-4 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Ketik untuk menelusuri"
                className="outline-none text-xs w-full bg-transparent"
              />
            </div>
          </div>
          <div
            className={`max-h-[250px] overflow-y-auto ${
              isDark ? 'bg-slate-800' : 'bg-white'
            }`}
          >
            {filteredOptions.map((opt) => {
              const isChecked = isAll || selected.includes(opt.label);
              return (
                <div
                  key={opt.label}
                  className={`group flex items-center gap-3 px-3 py-2 cursor-pointer border-b last:border-0 ${
                    isDark
                      ? 'hover:bg-slate-700 border-slate-700/60'
                      : 'hover:bg-gray-100 border-gray-50'
                  }`}
                  onClick={(e) => handleToggleItem(opt.label, e)}
                >
                  <input
                    type="checkbox"
                    className="w-4 h-4 cursor-pointer pointer-events-none accent-gray-700"
                    checked={isChecked}
                    readOnly
                  />
                  <span
                    className={`text-xs flex-1 truncate ${
                      isDark ? 'text-slate-200' : 'text-gray-700'
                    }`}
                  >
                    {opt.label}
                  </span>
                  <button
                    onClick={(e) => handleHanya(opt.label, e)}
                    className={`opacity-0 group-hover:opacity-100 hover:underline text-[10px] font-bold px-1 rounded transition-opacity ${
                      isDark ? 'text-sky-300' : 'text-gray-600'
                    }`}
                  >
                    HANYA
                  </button>
                  <span
                    className={`text-xs w-12 text-right tabular-nums ${
                      isDark ? 'text-slate-400' : 'text-gray-600'
                    }`}
                  >
                    {opt.metric.toLocaleString('id-ID')}
                  </span>
                </div>
              );
            })}
            {filteredOptions.length === 0 && (
              <div className="p-4 text-center text-xs text-gray-500">Tidak ada hasil.</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default function KeplingTables({
  data = [],
  filterKec,
  setFilterKec,
  filterKel,
  setFilterKel,
  isDark = false,
}: {
  data?: KeplingData[];
  filterKec: string[];
  setFilterKec: (v: string[]) => void;
  filterKel: string[];
  setFilterKel: (v: string[]) => void;
  isDark?: boolean;
}) {
  const [expandedKepling, setExpandedKepling] = useState<string | null>(null);
  const [pesertaCache, setPesertaCache] = useState<Record<string, PesertaItem[]>>({});
  const [loadingWilayah, setLoadingWilayah] = useState<string | null>(null);
  const [errorWilayah, setErrorWilayah] = useState<string | null>(null);

  const handleToggleExpand = async (keplingName: string) => {
    if (expandedKepling === keplingName) {
      setExpandedKepling(null);
      return;
    }

    setExpandedKepling(keplingName);
    setErrorWilayah(null);

    if (pesertaCache[keplingName]) return;

    try {
      setLoadingWilayah(keplingName);
      const res = await fetch(`/api/peserta?wilayah=${encodeURIComponent(keplingName)}`, {
        cache: 'no-store',
      });
      const json = (await res.json()) as {
        status?: string;
        data?: PesertaItem[];
        error?: string;
      };

      if (!res.ok || json.status !== 'ok') {
        throw new Error(json.error || `HTTP ${res.status}`);
      }

      setPesertaCache((prev) => ({
        ...prev,
        [keplingName]: json.data || [],
      }));
    } catch (err: unknown) {
      setErrorWilayah(err instanceof Error ? err.message : 'Gagal memuat daftar peserta');
    } finally {
      setLoadingWilayah((current) => (current === keplingName ? null : current));
    }
  };

  const kelKecMap = useMemo(() => {
    const map = new Map<string, Set<string>>();
    data.forEach((row) => {
      const kec = (row.kecamatan || '').toUpperCase().trim();
      const kel = (row.kelurahan || '').toUpperCase().trim();
      if (kel) {
        if (!map.has(kel)) map.set(kel, new Set());
        map.get(kel)!.add(kec);
      }
    });
    return map;
  }, [data]);

  const formattedData = useMemo(() => {
    if (!data || data.length === 0) return [];

    const formatNum = (num: number) => new Intl.NumberFormat('id-ID').format(num);
    const formatPerc = (num: number) =>
      new Intl.NumberFormat('id-ID', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(num) + '%';

    return data.map((row) => {
      const target = Number(row.target) || 0;
      const akuisisi = Number(row.tk_form) || 0;
      const tkAktif = Number(row.tk_rekap) || 0;

      const gap = akuisisi - target;
      const percent = target > 0 ? (akuisisi / target) * 100 : 0;
      const keplingName =
        row.id || `${row.kecamatan || ''}-${row.kelurahan || ''}-${row.lingkungan || ''}`;

      return {
        Kecamatan: row.kecamatan || '',
        Kelurahan: row.kelurahan || '',
        'Kepala Lingkungan': keplingName,
        TARGET: formatNum(target),
        'JUMLAH AKUISISI': formatNum(akuisisi),
        'TK AKTIF': formatNum(tkAktif),
        GAP: formatNum(gap),
        '%': formatPerc(percent),
      } as Record<string, string>;
    });
  }, [data]);

  if (!data || data.length === 0) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center">
        <div
          className={`font-bold text-xl animate-pulse ${
            isDark ? 'text-sky-400' : 'text-[#1b75d8]'
          }`}
        >
          Menyiapkan Data Kepala Lingkungan...
        </div>
      </div>
    );
  }

  const getVal = (row: Record<string, string>, targetKey: string) => {
    const foundKey = Object.keys(row).find(
      (k) => k.trim().toLowerCase() === targetKey.toLowerCase()
    );
    return foundKey ? row[foundKey] : '';
  };

  const parsePercent = (val: string) => parseFloat((val || '0').replace(',', '.').replace('%', ''));
  const parseNum = (val: string) => {
    const num = parseFloat((val || '0').replace(/\./g, '').replace(',', '.'));
    return isNaN(num) ? 0 : num;
  };

  const getSharedColor = (val: string) => {
    const percent = parsePercent(val);
    const hue = Math.max(0, Math.min((percent / 100) * 120, 120));
    return `hsl(${hue}, 85%, 42%)`;
  };

  const kecOptionsMap = new Map<string, number>();
  formattedData.forEach((row) => {
    const kec = getVal(row, 'Kecamatan').toUpperCase();
    if (kec)
      kecOptionsMap.set(
        kec,
        (kecOptionsMap.get(kec) || 0) + parseNum(getVal(row, 'JUMLAH AKUISISI'))
      );
  });
  const kecOptions = Array.from(kecOptionsMap.entries())
    .map(([label, metric]) => ({ label, metric }))
    .sort((a, b) => b.metric - a.metric);

  const availableKelData = filterKec.includes('ALL')
    ? formattedData
    : formattedData.filter((r) => filterKec.includes(getVal(r, 'Kecamatan').toUpperCase()));
  const kelOptionsMap = new Map<string, number>();
  availableKelData.forEach((row) => {
    const kec = getVal(row, 'Kecamatan').toUpperCase();
    const kel = getVal(row, 'Kelurahan').toUpperCase();
    const label = (kelKecMap.get(kel)?.size ?? 0) > 1 ? `${kel} (${kec})` : kel;
    kelOptionsMap.set(
      label,
      (kelOptionsMap.get(label) || 0) + parseNum(getVal(row, 'JUMLAH AKUISISI'))
    );
  });
  const kelOptions = Array.from(kelOptionsMap.entries())
    .map(([label, metric]) => ({ label, metric }))
    .sort((a, b) => b.metric - a.metric);

  const filteredData = formattedData.filter((row) => {
    const kec = getVal(row, 'Kecamatan').toUpperCase();
    const kel = getVal(row, 'Kelurahan').toUpperCase();
    const matchKec = filterKec.includes('ALL') || filterKec.includes(kec);

    const expectedLabel =
      (kelKecMap.get(kel)?.size ?? 0) > 1 ? `${kel} (${kec})` : kel;
    const matchKel = filterKel.includes('ALL') || filterKel.includes(expectedLabel);
    return matchKec && matchKel;
  });

  const sortedDataDesc = [...filteredData].sort(
    (a, b) => parsePercent(getVal(b, '%')) - parsePercent(getVal(a, '%'))
  );
  const sortedDataAsc = [...filteredData].sort(
    (a, b) => parsePercent(getVal(a, '%')) - parsePercent(getVal(b, '%'))
  );

  const top200Data = sortedDataDesc.slice(0, 200);
  const worst200Data = sortedDataAsc.slice(0, 200);

  const renderDetailPeserta = (keplingName: string) => {
    if (expandedKepling !== keplingName) return null;

    const isLoading = loadingWilayah === keplingName;
    const pesertaDetail = pesertaCache[keplingName] || [];
    const totalAktif = pesertaDetail.filter(
      (p) => (p.status_tk || '').trim().toUpperCase() === 'AKTIF'
    ).length;
    const totalTidakAktif = pesertaDetail.length - totalAktif;

    return (
      <tr className={isDark ? 'bg-slate-900/90 shadow-inner' : 'bg-blue-50 shadow-inner'}>
        <td
          colSpan={7}
          className={`p-3.5 border-b ${isDark ? 'border-slate-700' : 'border-blue-200'}`}
        >
          <div
            className={`rounded-lg border shadow-sm overflow-hidden max-h-[320px] flex flex-col w-full ${
              isDark ? 'bg-slate-800 border-slate-600' : 'bg-white border-blue-300'
            }`}
          >
            <div
              className={`px-3.5 py-2.5 border-b flex justify-between items-center gap-2 ${
                isDark
                  ? 'bg-slate-900 border-slate-700 text-sky-300'
                  : 'bg-[#e3f2fd] border-blue-200 text-[#1565c0]'
              }`}
            >
              <span className="text-xs font-bold truncate">Daftar Peserta: {keplingName}</span>
              {!isLoading && !errorWilayah && (
                <div className="flex items-center gap-1.5 text-[11px] font-semibold shrink-0">
                  <span className="bg-green-600 text-white px-2.5 py-0.5 rounded-full">
                    Aktif: {totalAktif}
                  </span>
                  <span className="bg-red-600 text-white px-2.5 py-0.5 rounded-full">
                    Tidak Aktif: {totalTidakAktif}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full border ${
                      isDark
                        ? 'bg-slate-800 border-slate-600 text-slate-200'
                        : 'bg-white border-blue-200 text-[#1565c0]'
                    }`}
                  >
                    Total: {pesertaDetail.length}
                  </span>
                </div>
              )}
            </div>
            <div className="overflow-y-auto flex-1">
              <table className="w-full text-xs text-left">
                <thead
                  className={`font-bold sticky top-0 ${
                    isDark ? 'bg-slate-700 text-slate-200' : 'bg-gray-100 text-gray-700'
                  }`}
                >
                  <tr>
                    <th className="px-3 py-2 w-10 text-center border-b border-gray-200/40">No.</th>
                    <th className="px-3 py-2 border-b border-gray-200/40 w-40">NIK</th>
                    <th className="px-3 py-2 border-b border-gray-200/40">Nama TK</th>
                    <th className="px-3 py-2 border-b border-gray-200/40 w-32 text-center">
                      Status TK
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {isLoading ? (
                    <tr>
                      <td
                        colSpan={4}
                        className="px-3 py-8 text-center text-blue-500 font-medium animate-pulse"
                      >
                        Memuat daftar peserta dari TiDB Cloud...
                      </td>
                    </tr>
                  ) : errorWilayah ? (
                    <tr>
                      <td colSpan={4} className="px-3 py-6 text-center text-red-500 font-medium">
                        Gagal memuat peserta: {errorWilayah}
                      </td>
                    </tr>
                  ) : pesertaDetail.length > 0 ? (
                    pesertaDetail.map((peserta, i) => {
                      const isAktif = (peserta.status_tk || '').trim().toUpperCase() === 'AKTIF';
                      return (
                        <tr
                          key={peserta.nik || i}
                          className={`border-b last:border-0 transition-colors ${
                            isDark
                              ? 'border-slate-700 hover:bg-slate-700/60'
                              : 'border-gray-100 hover:bg-gray-50'
                          }`}
                        >
                          <td
                            className={`px-3 py-2 text-center tabular-nums ${
                              isDark ? 'text-slate-400' : 'text-gray-500'
                            }`}
                          >
                            {i + 1}.
                          </td>
                          <td
                            className={`px-3 py-2 font-mono tabular-nums ${
                              isDark ? 'text-slate-300' : 'text-gray-600'
                            }`}
                          >
                            {peserta.nik}
                          </td>
                          <td
                            className={`px-3 py-2 font-medium ${
                              isDark ? 'text-slate-100' : 'text-gray-800'
                            }`}
                          >
                            {peserta.nama_tk}
                          </td>
                          <td className="px-3 py-2 text-center">
                            <span
                              className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                isAktif
                                  ? 'bg-green-100 text-green-800 border border-green-300'
                                  : 'bg-red-100 text-red-800 border border-red-300'
                              }`}
                            >
                              {peserta.status_tk || 'TIDAK AKTIF'}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={4} className="px-3 py-6 text-center text-gray-400 italic">
                        Tidak ada peserta terdaftar di wilayah ini.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </td>
      </tr>
    );
  };

  return (
    <div className="flex flex-col gap-3 w-full h-full">
      <div
        className={`flex justify-center gap-4 p-2.5 rounded-xl border shadow-sm transition-colors ${
          isDark ? 'bg-slate-900 border-slate-700' : 'bg-[#f8faeb] border-green-100'
        }`}
      >
        <DataStudioDropdown
          title="Kecamatan"
          options={kecOptions}
          selected={filterKec}
          onChange={(newSel) => {
            setFilterKec(newSel);
            setFilterKel(['ALL']);
          }}
          isDark={isDark}
        />
        <DataStudioDropdown
          title="Kelurahan"
          options={kelOptions}
          selected={filterKel}
          onChange={(newSel) => setFilterKel(newSel)}
          isDark={isDark}
        />
      </div>

      <div className="flex gap-4 flex-1 relative min-h-[500px]">
        <div
          className={`flex-1 absolute inset-y-0 left-0 w-[calc(50%-8px)] rounded-xl shadow-sm border flex flex-col overflow-hidden transition-colors ${
            isDark ? 'bg-slate-900 border-slate-700' : 'bg-[#f8faeb] border-gray-200'
          }`}
        >
          <div
            className={`px-4 py-2.5 border-b flex justify-between items-center h-[46px] ${
              isDark ? 'bg-slate-900 border-slate-700' : 'bg-[#f8faeb] border-gray-200'
            }`}
          >
            <h2 className={`font-bold text-[15px] ${isDark ? 'text-white' : 'text-black'}`}>
              Top 200 Kepala Lingkungan
            </h2>
            <span
              className={`text-[11px] font-medium italic ${
                isDark ? 'text-slate-400' : 'text-gray-500'
              }`}
            >
              Klik baris untuk lihat peserta
            </span>
          </div>
          <div className={`overflow-y-auto flex-1 ${isDark ? 'bg-slate-800' : 'bg-white'}`}>
            <table className="w-full text-xs text-left border-collapse">
              <thead className="bg-[#06AF00] text-white font-bold sticky top-0 z-10 shadow-sm whitespace-nowrap">
                <tr>
                  <th className="px-2 py-2.5 w-9 text-center">No.</th>
                  <th className="px-2.5 py-2.5">Kepala Lingkungan</th>
                  <th className="px-2 py-2.5 text-center uppercase">Target</th>
                  <th className="px-2 py-2.5 text-center uppercase leading-tight text-[11px]">
                    Jumlah
                    <br />
                    Akuisisi
                  </th>
                  <th className="px-2 py-2.5 text-center uppercase leading-tight text-[11px]">
                    TK
                    <br />
                    Aktif
                  </th>
                  <th className="px-2 py-2.5 text-center uppercase">GAP</th>
                  <th className="px-2 py-2.5 text-center w-[74px]">%</th>
                </tr>
              </thead>
              <tbody>
                {top200Data.map((row, index) => {
                  const keplingName = getVal(row, 'Kepala Lingkungan');
                  return (
                    <React.Fragment key={keplingName || index}>
                      <tr
                        onClick={() => void handleToggleExpand(keplingName)}
                        className={`border-b cursor-pointer transition-colors ${
                          expandedKepling === keplingName
                            ? isDark
                              ? 'bg-sky-950 hover:bg-sky-950'
                              : 'bg-blue-100 hover:bg-blue-100'
                            : isDark
                            ? 'border-slate-700/70 even:bg-slate-800/70 odd:bg-slate-900 hover:bg-slate-700/60'
                            : 'border-gray-100 even:bg-[#eef5e1] odd:bg-white hover:bg-green-50'
                        }`}
                      >
                        <td
                          className={`px-2 py-2.5 text-center tabular-nums ${
                            isDark ? 'text-slate-400' : 'text-gray-500'
                          }`}
                        >
                          {index + 1}.
                        </td>
                        <td
                          className={`px-2.5 py-2.5 uppercase font-medium flex items-center gap-1.5 ${
                            isDark ? 'text-slate-100' : 'text-gray-800'
                          }`}
                        >
                          <span
                            className={`text-[9px] transition-transform ${
                              expandedKepling === keplingName
                                ? 'rotate-90 text-blue-400'
                                : 'text-gray-400'
                            }`}
                          >
                            ▶
                          </span>
                          {keplingName}
                        </td>
                        <td
                          className={`px-2 py-2.5 text-center tabular-nums ${
                            isDark ? 'text-slate-300' : 'text-gray-600'
                          }`}
                        >
                          {getVal(row, 'TARGET')}
                        </td>
                        <td
                          className={`px-2 py-2.5 text-center font-bold tabular-nums ${
                            isDark ? 'text-white' : 'text-gray-900'
                          }`}
                        >
                          {getVal(row, 'JUMLAH AKUISISI')}
                        </td>
                        <td
                          className={`px-2 py-2.5 text-center font-bold tabular-nums ${
                            isDark ? 'text-teal-300' : 'text-teal-700'
                          }`}
                        >
                          {getVal(row, 'TK AKTIF')}
                        </td>
                        <td
                          className={`px-2 py-2.5 text-center tabular-nums ${
                            isDark ? 'text-slate-300' : 'text-gray-600'
                          }`}
                        >
                          {getVal(row, 'GAP')}
                        </td>
                        <td
                          className="px-2 py-2.5 text-center font-bold text-white border-l border-white/20 tabular-nums whitespace-nowrap"
                          style={{ backgroundColor: getSharedColor(getVal(row, '%')) }}
                        >
                          {getVal(row, '%')}
                        </td>
                      </tr>
                      {renderDetailPeserta(keplingName)}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div
          className={`flex-1 absolute inset-y-0 right-0 w-[calc(50%-8px)] rounded-xl shadow-sm border flex flex-col overflow-hidden transition-colors ${
            isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-gray-200'
          }`}
        >
          <div
            className={`px-4 py-2.5 border-b flex justify-between items-center h-[46px] ${
              isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-gray-200'
            }`}
          >
            <h2 className={`font-bold text-[15px] ${isDark ? 'text-white' : 'text-black'}`}>
              Worst 200 Kepala Lingkungan
            </h2>
            <span
              className={`text-[11px] font-medium italic ${
                isDark ? 'text-slate-400' : 'text-gray-500'
              }`}
            >
              Klik baris untuk lihat peserta
            </span>
          </div>
          <div className={`overflow-y-auto flex-1 ${isDark ? 'bg-slate-800' : 'bg-white'}`}>
            <table className="w-full text-xs text-left border-collapse">
              <thead className="bg-[#ff0000] text-white font-bold sticky top-0 z-10 shadow-sm whitespace-nowrap">
                <tr>
                  <th className="px-2 py-2.5 w-9 text-center">No.</th>
                  <th className="px-2.5 py-2.5">Kepala Lingkungan</th>
                  <th className="px-2 py-2.5 text-center uppercase">Target</th>
                  <th className="px-2 py-2.5 text-center uppercase leading-tight text-[11px]">
                    Jumlah
                    <br />
                    Akuisisi
                  </th>
                  <th className="px-2 py-2.5 text-center uppercase leading-tight text-[11px]">
                    TK
                    <br />
                    Aktif
                  </th>
                  <th className="px-2 py-2.5 text-center uppercase">GAP</th>
                  <th className="px-2 py-2.5 text-center w-[74px]">%</th>
                </tr>
              </thead>
              <tbody>
                {worst200Data.map((row, index) => {
                  const keplingName = getVal(row, 'Kepala Lingkungan');
                  return (
                    <React.Fragment key={keplingName || index}>
                      <tr
                        onClick={() => void handleToggleExpand(keplingName)}
                        className={`border-b cursor-pointer transition-colors ${
                          expandedKepling === keplingName
                            ? isDark
                              ? 'bg-sky-950 hover:bg-sky-950'
                              : 'bg-blue-100 hover:bg-blue-100'
                            : isDark
                            ? 'border-slate-700/70 even:bg-slate-800/70 odd:bg-slate-900 hover:bg-slate-700/60'
                            : 'border-gray-100 even:bg-red-50 odd:bg-white hover:bg-red-100'
                        }`}
                      >
                        <td
                          className={`px-2 py-2.5 text-center tabular-nums ${
                            isDark ? 'text-slate-400' : 'text-gray-500'
                          }`}
                        >
                          {index + 1}.
                        </td>
                        <td
                          className={`px-2.5 py-2.5 uppercase font-medium flex items-center gap-1.5 ${
                            isDark ? 'text-slate-100' : 'text-gray-800'
                          }`}
                        >
                          <span
                            className={`text-[9px] transition-transform ${
                              expandedKepling === keplingName
                                ? 'rotate-90 text-blue-400'
                                : 'text-gray-400'
                            }`}
                          >
                            ▶
                          </span>
                          {keplingName}
                        </td>
                        <td
                          className={`px-2 py-2.5 text-center tabular-nums ${
                            isDark ? 'text-slate-300' : 'text-gray-600'
                          }`}
                        >
                          {getVal(row, 'TARGET')}
                        </td>
                        <td
                          className={`px-2 py-2.5 text-center font-bold tabular-nums ${
                            isDark ? 'text-white' : 'text-gray-900'
                          }`}
                        >
                          {getVal(row, 'JUMLAH AKUISISI')}
                        </td>
                        <td
                          className={`px-2 py-2.5 text-center font-bold tabular-nums ${
                            isDark ? 'text-teal-300' : 'text-teal-700'
                          }`}
                        >
                          {getVal(row, 'TK AKTIF')}
                        </td>
                        <td
                          className={`px-2 py-2.5 text-center tabular-nums ${
                            isDark ? 'text-slate-300' : 'text-gray-600'
                          }`}
                        >
                          {getVal(row, 'GAP')}
                        </td>
                        <td
                          className="px-2 py-2.5 text-center font-bold text-white border-l border-white/20 tabular-nums whitespace-nowrap"
                          style={{ backgroundColor: getSharedColor(getVal(row, '%')) }}
                        >
                          {getVal(row, '%')}
                        </td>
                      </tr>
                      {renderDetailPeserta(keplingName)}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}