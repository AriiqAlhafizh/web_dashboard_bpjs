"use client";
import React, { useState, useRef, useEffect, useMemo } from 'react';

interface KeplingData {
  kecamatan?: string;
  kelurahan?: string;
  target?: number;
  tk_form?: number;
  tk_rekap?: number;
  [key: string]: unknown;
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
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isAll = selected.includes('ALL');
  const selectedCount = isAll ? options.length : selected.length;
  const filteredOptions = options.filter((o) =>
    o.label.toLowerCase().includes(search.toLowerCase())
  );

  const handleToggleAll = () => {
    if (isAll) onChange([]);
    else onChange(['ALL']);
  };

  const handleToggleItem = (label: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (isAll) {
      onChange(options.map((o) => o.label).filter((l) => l !== label));
    } else {
      if (selected.includes(label)) {
        const newSel = selected.filter((l) => l !== label);
        onChange(newSel.length === 0 ? [] : newSel);
      } else {
        onChange([...selected, label]);
      }
    }
  };

  const handleHanya = (label: string, e: React.MouseEvent) => {
    e.stopPropagation();
    onChange([label]);
  };

  return (
    <div className="relative flex-1" ref={dropdownRef}>
      <div
        className={`px-3 py-2.5 text-xs border rounded-lg shadow-sm flex justify-between items-center cursor-pointer font-semibold transition-colors ${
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
            className={`max-h-[250px] overflow-y-auto ${isDark ? 'bg-slate-800' : 'bg-white'}`}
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

export default function KelurahanTables({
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
  const [sortConfig, setSortConfig] = useState<{ key: string | null; direction: 'asc' | 'desc' }>({
    key: null,
    direction: 'asc',
  });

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

  const aggregatedData = useMemo(() => {
    if (!data || data.length === 0) return [];
    const map = new Map<
      string,
      {
        Kecamatan: string;
        Kelurahan: string;
        'Jumlah Kepling': number;
        TARGET: number;
        'JUMLAH AKUISISI': number;
        'TK AKTIF': number;
      }
    >();

    data.forEach((row) => {
      const kec = (row.kecamatan || 'TIDAK DIKETAHUI').toUpperCase().trim();
      const kel = (row.kelurahan || 'TIDAK DIKETAHUI').toUpperCase().trim();
      const uniqueKey = `${kec}_${kel}`;

      if (!map.has(uniqueKey)) {
        map.set(uniqueKey, {
          Kecamatan: kec,
          Kelurahan: kel,
          'Jumlah Kepling': 0,
          TARGET: 0,
          'JUMLAH AKUISISI': 0,
          'TK AKTIF': 0,
        });
      }

      const kelData = map.get(uniqueKey)!;
      kelData['Jumlah Kepling'] += 1;
      kelData['TARGET'] += Number(row.target) || 0;
      kelData['JUMLAH AKUISISI'] += Number(row.tk_form) || 0;
      kelData['TK AKTIF'] += Number(row.tk_rekap) || 0;
    });

    const formatNum = (num: number) => new Intl.NumberFormat('id-ID').format(num);
    const formatPerc = (num: number) =>
      new Intl.NumberFormat('id-ID', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(num) + '%';

    return Array.from(map.values()).map((kelData) => {
      const target = kelData['TARGET'];
      const akuisisi = kelData['JUMLAH AKUISISI'];
      const tkAktif = kelData['TK AKTIF'];

      const gap = akuisisi - target;
      const percent = target > 0 ? (akuisisi / target) * 100 : 0;

      return {
        Kecamatan: kelData['Kecamatan'],
        Kelurahan: kelData['Kelurahan'],
        'Jumlah Kepling': formatNum(kelData['Jumlah Kepling']),
        TARGET: formatNum(target),
        'JUMLAH AKUISISI': formatNum(akuisisi),
        'TK AKTIF': formatNum(tkAktif),
        GAP: formatNum(gap),
        '%': formatPerc(percent),
      } as Record<string, string>;
    });
  }, [data]);

  const getVal = (row: Record<string, string>, targetKey: string) => {
    const foundKey = Object.keys(row).find(
      (k) => k.trim().toLowerCase() === targetKey.toLowerCase()
    );
    return foundKey ? String(row[foundKey]) : '';
  };

  const parseNum = (val: string) => {
    const num = parseFloat((val || '0').replace(/\./g, '').replace(/,/g, '.'));
    return isNaN(num) ? 0 : num;
  };

  const parsePercent = (val: string) => parseNum(String(val).replace('%', ''));

  const getSharedColor = (val: string) => {
    const percent = parsePercent(val);
    const hue = Math.max(0, Math.min((percent / 100) * 120, 120));
    return `hsl(${hue}, 85%, 42%)`;
  };

  const filteredData = aggregatedData.filter((row) => {
    const kec = row.Kecamatan;
    const kel = row.Kelurahan;
    const matchKec = filterKec.includes('ALL') || filterKec.includes(kec);

    const expectedLabel =
      (kelKecMap.get(kel)?.size ?? 0) > 1 ? `${kel} (${kec})` : kel;

    const matchKel = filterKel.includes('ALL') || filterKel.includes(expectedLabel);
    return matchKec && matchKel;
  });

  const handleSort = (key: string) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') direction = 'desc';
    setSortConfig({ key, direction });
  };

  const displayData = useMemo(() => {
    const sortableItems: Record<string, string>[] = [...filteredData];
    if (sortConfig.key !== null) {
      sortableItems.sort((a, b) => {
        const valA = getVal(a, sortConfig.key!);
        const valB = getVal(b, sortConfig.key!);

        const cleanValue = (val: string | number | unknown) => {
          if (!val) return 0;
          const strVal = String(val);
          const cleanStr = strVal.replace(/\./g, '').replace(/,/g, '.').replace('%', '');
          const num = parseFloat(cleanStr);
          return isNaN(num) ? strVal : num;
        };

        const cleanedA = cleanValue(valA);
        const cleanedB = cleanValue(valB);

        if (typeof cleanedA === 'number' && typeof cleanedB === 'number') {
          return sortConfig.direction === 'asc' ? cleanedA - cleanedB : cleanedB - cleanedA;
        }

        const strA = String(valA).toLowerCase();
        const strB = String(valB).toLowerCase();
        if (strA < strB) return sortConfig.direction === 'asc' ? -1 : 1;
        if (strA > strB) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    } else {
      sortableItems.sort((a, b) => parsePercent(getVal(b, '%')) - parsePercent(getVal(a, '%')));
    }
    return sortableItems;
  }, [filteredData, sortConfig]);

  if (!data || data.length === 0) {
    return (
      <div className="w-full h-[500px] flex items-center justify-center">
        <div
          className={`font-bold text-xl animate-pulse ${
            isDark ? 'text-sky-400' : 'text-[#1b75d8]'
          }`}
        >
          Menyiapkan Data Kelurahan...
        </div>
      </div>
    );
  }

  const getSortIcon = (key: string) => {
    if (sortConfig.key !== key)
      return (
        <span className="text-white/30 opacity-0 group-hover:opacity-100 transition-opacity ml-1 text-[10px]">
          ↕
        </span>
      );
    return sortConfig.direction === 'asc' ? (
      <span className="text-white ml-1 text-[10px]">▲</span>
    ) : (
      <span className="text-white ml-1 text-[10px]">▼</span>
    );
  };

  const kecOptionsMap = new Map<string, number>();
  aggregatedData.forEach((row) => {
    const kec = getVal(row, 'Kecamatan').toUpperCase();
    if (!kec) return;
    kecOptionsMap.set(kec, (kecOptionsMap.get(kec) || 0) + parseNum(getVal(row, 'JUMLAH AKUISISI')));
  });
  const kecOptions = Array.from(kecOptionsMap.entries())
    .map(([label, metric]) => ({ label, metric }))
    .sort((a, b) => b.metric - a.metric);

  const availableKelData = filterKec.includes('ALL')
    ? aggregatedData
    : aggregatedData.filter((r) => filterKec.includes(r.Kecamatan));
  const kelOptionsMap = new Map<string, number>();
  availableKelData.forEach((row) => {
    const kec = row.Kecamatan;
    const kel = row.Kelurahan;
    const label = (kelKecMap.get(kel)?.size ?? 0) > 1 ? `${kel} (${kec})` : kel;
    kelOptionsMap.set(label, (kelOptionsMap.get(label) || 0) + parseNum(row['JUMLAH AKUISISI']));
  });
  const kelOptions = Array.from(kelOptionsMap.entries())
    .map(([label, metric]) => ({ label, metric }))
    .sort((a, b) => b.metric - a.metric);

  const sortedDataDesc = [...filteredData].sort(
    (a, b) => parsePercent(getVal(b, '%')) - parsePercent(getVal(a, '%'))
  );
  const sortedDataAsc = [...filteredData].sort(
    (a, b) => parsePercent(getVal(a, '%')) - parsePercent(getVal(b, '%'))
  );

  const top10Data = sortedDataDesc.slice(0, 10);
  const worst10Data = sortedDataAsc.slice(0, 10);

  return (
    <div className="flex gap-4 w-full h-full items-stretch">
      {/* Kolom Tengah: Rekap Kelurahan (diperketat agar tidak banyak ruang kosong) */}
      <div className="flex-1 min-w-0 relative min-h-full">
        <div
          className={`absolute inset-0 p-3.5 rounded-xl shadow-sm border flex flex-col gap-2.5 transition-colors ${
            isDark ? 'bg-slate-900 border-slate-700' : 'bg-[#f8faeb] border-gray-200'
          }`}
        >
          <h2 className={`font-bold text-[16px] px-1 flex-none ${isDark ? 'text-white' : 'text-black'}`}>
            Rekap Kelurahan
          </h2>
          <div
            className={`overflow-auto flex-1 rounded-lg border shadow-inner transition-colors ${
              isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'
            }`}
          >
            <table className="w-full text-xs text-left border-collapse">
              <thead className="bg-[#2F97FF] text-white font-bold sticky top-0 z-10 shadow-sm whitespace-nowrap">
                <tr>
                  <th className="px-2 py-2.5 w-9 text-center border-r border-blue-600/30">No.</th>
                  <th
                    onClick={() => handleSort('Kecamatan')}
                    className="px-2.5 py-2.5 cursor-pointer group hover:bg-[#1565c0] transition-colors select-none border-r border-blue-600/30"
                  >
                    <div className="flex items-center">Kecamatan {getSortIcon('Kecamatan')}</div>
                  </th>
                  <th
                    onClick={() => handleSort('Kelurahan')}
                    className="px-2.5 py-2.5 cursor-pointer group hover:bg-[#1565c0] transition-colors select-none border-r border-blue-600/30"
                  >
                    <div className="flex items-center">Kelurahan {getSortIcon('Kelurahan')}</div>
                  </th>
                  <th
                    onClick={() => handleSort('Jumlah Kepling')}
                    className="px-1.5 py-2.5 w-[58px] cursor-pointer group hover:bg-[#1565c0] transition-colors select-none border-r border-blue-600/30"
                  >
                    <div className="flex items-center justify-center text-center leading-tight text-[11px]">
                      Jml
                      <br />
                      Kepling {getSortIcon('Jumlah Kepling')}
                    </div>
                  </th>
                  <th
                    onClick={() => handleSort('TARGET')}
                    className="px-1.5 py-2.5 w-[60px] cursor-pointer group hover:bg-[#1565c0] transition-colors select-none border-r border-blue-600/30"
                  >
                    <div className="flex items-center justify-center text-center">
                      Target {getSortIcon('TARGET')}
                    </div>
                  </th>
                  <th
                    onClick={() => handleSort('JUMLAH AKUISISI')}
                    className="px-1.5 py-2.5 w-[68px] cursor-pointer group hover:bg-[#1565c0] transition-colors select-none border-r border-blue-600/30"
                  >
                    <div className="flex items-center justify-center text-center uppercase leading-tight text-[11px]">
                      Jumlah
                      <br />
                      Akuisisi {getSortIcon('JUMLAH AKUISISI')}
                    </div>
                  </th>
                  <th
                    onClick={() => handleSort('TK AKTIF')}
                    className="px-1.5 py-2.5 w-[62px] cursor-pointer group hover:bg-[#1565c0] transition-colors select-none border-r border-blue-600/30"
                  >
                    <div className="flex items-center justify-center text-center uppercase leading-tight text-[11px]">
                      TK
                      <br />
                      Aktif {getSortIcon('TK AKTIF')}
                    </div>
                  </th>
                  <th
                    onClick={() => handleSort('GAP')}
                    className="px-1.5 py-2.5 w-[58px] cursor-pointer group hover:bg-[#1565c0] transition-colors select-none border-r border-blue-600/30"
                  >
                    <div className="flex items-center justify-center text-center uppercase">
                      GAP {getSortIcon('GAP')}
                    </div>
                  </th>
                  <th
                    onClick={() => handleSort('%')}
                    className="px-2 py-2.5 w-[72px] cursor-pointer group hover:bg-[#1565c0] transition-colors select-none"
                  >
                    <div className="flex items-center justify-center text-center">
                      % {getSortIcon('%')}
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody>
                {displayData.map((row, index) => (
                  <tr
                    key={index}
                    className={`border-b transition-colors ${
                      isDark
                        ? 'border-slate-700/70 even:bg-slate-800/70 odd:bg-slate-900 hover:bg-slate-700/60'
                        : 'border-gray-100 even:bg-[#eef5e1] odd:bg-white hover:bg-blue-50'
                    }`}
                  >
                    <td
                      className={`px-2 py-2 text-center tabular-nums ${
                        isDark ? 'text-slate-400' : 'text-gray-500'
                      }`}
                    >
                      {index + 1}.
                    </td>
                    <td
                      className={`px-2.5 py-2 uppercase font-bold whitespace-nowrap ${
                        isDark ? 'text-slate-100' : 'text-gray-800'
                      }`}
                    >
                      {getVal(row, 'Kecamatan')}
                    </td>
                    <td
                      className={`px-2.5 py-2 uppercase font-medium ${
                        isDark ? 'text-slate-200' : 'text-gray-700'
                      }`}
                    >
                      {getVal(row, 'Kelurahan')}
                    </td>
                    <td
                      className={`px-1.5 py-2 text-center tabular-nums ${
                        isDark ? 'text-slate-300' : 'text-gray-600'
                      }`}
                    >
                      {getVal(row, 'Jumlah Kepling')}
                    </td>
                    <td
                      className={`px-1.5 py-2 text-center tabular-nums ${
                        isDark ? 'text-slate-300' : 'text-gray-600'
                      }`}
                    >
                      {getVal(row, 'TARGET')}
                    </td>
                    <td
                      className={`px-1.5 py-2 text-center font-bold tabular-nums ${
                        isDark ? 'text-white' : 'text-gray-900'
                      }`}
                    >
                      {getVal(row, 'JUMLAH AKUISISI')}
                    </td>
                    <td
                      className={`px-1.5 py-2 text-center font-bold tabular-nums ${
                        isDark ? 'text-teal-300' : 'text-teal-700'
                      }`}
                    >
                      {getVal(row, 'TK AKTIF')}
                    </td>
                    <td
                      className={`px-1.5 py-2 text-center tabular-nums ${
                        isDark ? 'text-slate-300' : 'text-gray-600'
                      }`}
                    >
                      {getVal(row, 'GAP')}
                    </td>
                    <td
                      className="px-2 py-2 text-center font-bold text-white border-l border-white/20 tabular-nums whitespace-nowrap"
                      style={{ backgroundColor: getSharedColor(getVal(row, '%')) }}
                    >
                      {getVal(row, '%')}
                    </td>
                  </tr>
                ))}
                {displayData.length === 0 && (
                  <tr>
                    <td colSpan={9} className="text-center py-10 text-gray-400 font-bold">
                      Data tidak ditemukan
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Kolom Kanan: Diperlebar agar nama Kecamatan di Top & Worst 10 tampil penuh */}
      <div className="w-[600px] 2xl:w-[650px] flex flex-col gap-3 shrink-0">
        <div className="flex gap-3">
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

        <div
          className={`flex-1 rounded-xl shadow-sm border overflow-hidden flex flex-col transition-colors ${
            isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-gray-200'
          }`}
        >
          <div
            className={`px-4 py-2 border-b ${
              isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-gray-200'
            }`}
          >
            <h2 className={`font-bold text-[14.5px] ${isDark ? 'text-white' : 'text-black'}`}>
              Top 10 Kelurahan
            </h2>
          </div>
          <table className="w-full flex-1 text-[11px] text-left table-fixed border-collapse">
            <thead className="bg-[#06AF00] text-white font-bold whitespace-nowrap">
              <tr>
                <th className="px-1 py-2 w-[30px] text-center">No.</th>
                <th className="px-2 py-2 w-[142px]">Kecamatan</th>
                <th className="px-2 py-2">Kelurahan</th>
                <th className="px-1 py-2 w-[52px] text-center uppercase">TARGET</th>
                <th className="px-1 py-2 w-[58px] text-center uppercase leading-tight">
                  JUMLAH
                  <br />
                  AKUISISI
                </th>
                <th className="px-1 py-2 w-[50px] text-center uppercase leading-tight">
                  TK
                  <br />
                  AKTIF
                </th>
                <th className="px-1 py-2 w-[50px] text-center uppercase">GAP</th>
                <th className="px-1 py-2 w-[64px] text-center">%</th>
              </tr>
            </thead>
            <tbody>
              {top10Data.map((row, index) => (
                <tr
                  key={index}
                  className={`border-b transition-colors ${
                    isDark
                      ? 'border-slate-700/70 even:bg-slate-800/70 odd:bg-slate-900 hover:bg-slate-700/60'
                      : 'border-gray-100 even:bg-[#eef5e1] odd:bg-white hover:bg-green-50'
                  }`}
                >
                  <td
                    className={`px-1 py-2 text-center font-bold tabular-nums ${
                      isDark ? 'text-slate-400' : 'text-gray-500'
                    }`}
                  >
                    {index + 1}.
                  </td>
                  <td
                    className={`px-2 py-2 uppercase font-bold whitespace-nowrap ${
                      isDark ? 'text-slate-100' : 'text-gray-800'
                    }`}
                  >
                    {getVal(row, 'Kecamatan')}
                  </td>
                  <td
                    className={`px-2 py-2 uppercase font-medium truncate ${
                      isDark ? 'text-slate-200' : 'text-gray-700'
                    }`}
                  >
                    {getVal(row, 'Kelurahan')}
                  </td>
                  <td
                    className={`px-1 py-2 text-center tabular-nums ${
                      isDark ? 'text-slate-300' : 'text-gray-600'
                    }`}
                  >
                    {getVal(row, 'TARGET')}
                  </td>
                  <td
                    className={`px-1 py-2 text-center font-bold tabular-nums ${
                      isDark ? 'text-white' : 'text-gray-900'
                    }`}
                  >
                    {getVal(row, 'JUMLAH AKUISISI')}
                  </td>
                  <td
                    className={`px-1 py-2 text-center font-bold tabular-nums ${
                      isDark ? 'text-teal-300' : 'text-teal-700'
                    }`}
                  >
                    {getVal(row, 'TK AKTIF')}
                  </td>
                  <td
                    className={`px-1 py-2 text-center tabular-nums ${
                      isDark ? 'text-slate-300' : 'text-gray-600'
                    }`}
                  >
                    {getVal(row, 'GAP')}
                  </td>
                  <td
                    className="px-1 py-2 text-center font-bold text-white border-l border-white/20 tabular-nums whitespace-nowrap"
                    style={{ backgroundColor: getSharedColor(getVal(row, '%')) }}
                  >
                    {getVal(row, '%')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div
          className={`flex-1 rounded-xl shadow-sm border overflow-hidden flex flex-col transition-colors ${
            isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-gray-200'
          }`}
        >
          <div
            className={`px-4 py-2 border-b ${
              isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-gray-200'
            }`}
          >
            <h2 className={`font-bold text-[14.5px] ${isDark ? 'text-white' : 'text-black'}`}>
              Worst 10 Kelurahan
            </h2>
          </div>
          <table className="w-full flex-1 text-[11px] text-left table-fixed border-collapse">
            <thead className="bg-[#FF0000] text-white font-bold whitespace-nowrap">
              <tr>
                <th className="px-1 py-2 w-[30px] text-center">No.</th>
                <th className="px-2 py-2 w-[142px]">Kecamatan</th>
                <th className="px-2 py-2">Kelurahan</th>
                <th className="px-1 py-2 w-[52px] text-center uppercase">TARGET</th>
                <th className="px-1 py-2 w-[58px] text-center uppercase leading-tight">
                  JUMLAH
                  <br />
                  AKUISISI
                </th>
                <th className="px-1 py-2 w-[50px] text-center uppercase leading-tight">
                  TK
                  <br />
                  AKTIF
                </th>
                <th className="px-1 py-2 w-[50px] text-center uppercase">GAP</th>
                <th className="px-1 py-2 w-[64px] text-center">%</th>
              </tr>
            </thead>
            <tbody>
              {worst10Data.map((row, index) => (
                <tr
                  key={index}
                  className={`border-b transition-colors ${
                    isDark
                      ? 'border-slate-700/70 even:bg-slate-800/70 odd:bg-slate-900 hover:bg-slate-700/60'
                      : 'border-gray-100 even:bg-red-50 odd:bg-white hover:bg-red-100'
                  }`}
                >
                  <td
                    className={`px-1 py-2 text-center font-bold tabular-nums ${
                      isDark ? 'text-slate-400' : 'text-gray-500'
                    }`}
                  >
                    {index + 1}.
                  </td>
                  <td
                    className={`px-2 py-2 uppercase font-bold whitespace-nowrap ${
                      isDark ? 'text-slate-100' : 'text-gray-800'
                    }`}
                  >
                    {getVal(row, 'Kecamatan')}
                  </td>
                  <td
                    className={`px-2 py-2 uppercase font-medium truncate ${
                      isDark ? 'text-slate-200' : 'text-gray-700'
                    }`}
                  >
                    {getVal(row, 'Kelurahan')}
                  </td>
                  <td
                    className={`px-1 py-2 text-center tabular-nums ${
                      isDark ? 'text-slate-300' : 'text-gray-600'
                    }`}
                  >
                    {getVal(row, 'TARGET')}
                  </td>
                  <td
                    className={`px-1 py-2 text-center font-bold tabular-nums ${
                      isDark ? 'text-white' : 'text-gray-900'
                    }`}
                  >
                    {getVal(row, 'JUMLAH AKUISISI')}
                  </td>
                  <td
                    className={`px-1 py-2 text-center font-bold tabular-nums ${
                      isDark ? 'text-teal-300' : 'text-teal-700'
                    }`}
                  >
                    {getVal(row, 'TK AKTIF')}
                  </td>
                  <td
                    className={`px-1 py-2 text-center tabular-nums ${
                      isDark ? 'text-slate-300' : 'text-gray-600'
                    }`}
                  >
                    {getVal(row, 'GAP')}
                  </td>
                  <td
                    className="px-1 py-2 text-center font-bold text-white border-l border-white/20 tabular-nums whitespace-nowrap"
                    style={{ backgroundColor: getSharedColor(getVal(row, '%')) }}
                  >
                    {getVal(row, '%')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}