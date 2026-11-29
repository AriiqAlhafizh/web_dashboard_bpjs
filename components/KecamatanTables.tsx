"use client";
import React, { useState, useMemo } from 'react';

interface KeplingData {
  kecamatan?: string;
  kelurahan?: string;
  target?: number;
  tk_form?: number;
  tk_rekap?: number;
  [key: string]: unknown;
}

export default function KecamatanTables({
  data = [],
  isDark = false,
}: {
  data?: KeplingData[];
  isDark?: boolean;
}) {
  const [sortConfig, setSortConfig] = useState<{ key: string | null; direction: 'asc' | 'desc' }>({
    key: null,
    direction: 'asc',
  });

  const aggregatedData = useMemo(() => {
    if (!data || data.length === 0) return [];

    const map = new Map<
      string,
      {
        Kecamatan: string;
        'Jumlah Kelurahan': number;
        'Jumlah Kepling': number;
        TARGET: number;
        'JUMLAH AKUISISI': number;
        'TK AKTIF': number;
      }
    >();
    const kelurahanSetMap = new Map<string, Set<string>>();

    data.forEach((row) => {
      const kec = (row.kecamatan || 'TIDAK DIKETAHUI').toUpperCase().trim();
      const kel = (row.kelurahan || 'TIDAK DIKETAHUI').toUpperCase().trim();

      if (!map.has(kec)) {
        map.set(kec, {
          Kecamatan: kec,
          'Jumlah Kelurahan': 0,
          'Jumlah Kepling': 0,
          TARGET: 0,
          'JUMLAH AKUISISI': 0,
          'TK AKTIF': 0,
        });
        kelurahanSetMap.set(kec, new Set());
      }

      const kecData = map.get(kec)!;
      kecData['Jumlah Kepling'] += 1;
      kecData['TARGET'] += Number(row.target) || 0;
      kecData['JUMLAH AKUISISI'] += Number(row.tk_form) || 0;
      kecData['TK AKTIF'] += Number(row.tk_rekap) || 0;
      kelurahanSetMap.get(kec)!.add(kel);
    });

    const formatNum = (num: number) => new Intl.NumberFormat('id-ID').format(num);
    const formatPerc = (num: number) =>
      new Intl.NumberFormat('id-ID', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(num) + '%';

    return Array.from(map.values()).map((kecData) => {
      const kec = kecData['Kecamatan'];
      const target = kecData['TARGET'];
      const akuisisi = kecData['JUMLAH AKUISISI'];
      const tkAktif = kecData['TK AKTIF'];

      const gap = akuisisi - target;
      const percent = target > 0 ? (akuisisi / target) * 100 : 0;

      return {
        Kecamatan: kec,
        'Jumlah Kelurahan': formatNum(kelurahanSetMap.get(kec)?.size ?? 0),
        'Jumlah Kepling': formatNum(kecData['Jumlah Kepling']),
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

  const parsePercent = (val: string) => parseFloat((val || '0').replace(',', '.').replace('%', ''));

  const getSharedColor = (val: string) => {
    const percent = parsePercent(val);
    const hue = Math.max(0, Math.min((percent / 100) * 120, 120));
    return `hsl(${hue}, 85%, 42%)`;
  };

  const handleSort = (key: string) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') direction = 'desc';
    setSortConfig({ key, direction });
  };

  const sortedTableData = useMemo(() => {
    const sortableItems: Record<string, string>[] = [...aggregatedData];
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
    }
    return sortableItems;
  }, [aggregatedData, sortConfig]);

  if (!data || data.length === 0) {
    return (
      <div
        className={`flex-1 flex justify-center items-center font-bold ${
          isDark ? 'text-sky-400' : 'text-blue-500'
        }`}
      >
        Menyiapkan Data Kecamatan...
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

  const sortedDataDesc = [...aggregatedData].sort(
    (a, b) => parsePercent(getVal(b, '%')) - parsePercent(getVal(a, '%'))
  );
  const top10Data = sortedDataDesc.slice(0, 10);
  const worst10Data = [...sortedDataDesc].reverse().slice(0, 10);

  return (
    <div className="flex gap-4 flex-1 w-full h-full items-stretch">
      {/* Kolom Tengah: Rekap 21 Kecamatan */}
      <div
        className={`flex-1 min-w-0 p-3.5 rounded-xl shadow-sm border flex flex-col gap-2.5 transition-colors ${
          isDark ? 'bg-slate-900 border-slate-700' : 'bg-[#f8faeb] border-gray-200'
        }`}
      >
        <h2 className={`font-bold text-[16px] px-1 flex-none ${isDark ? 'text-white' : 'text-black'}`}>
          Rekap Kecamatan
        </h2>
        <div
          className={`flex-1 overflow-auto rounded-lg border shadow-inner transition-colors flex flex-col ${
            isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'
          }`}
        >
          <table className="w-full h-full text-[12.5px] text-left border-collapse">
            <thead className="bg-[#2F97FF] text-white font-bold sticky top-0 shadow-sm z-10 whitespace-nowrap">
              <tr>
                <th className="px-2 py-2.5 w-[42px] text-center border-r border-blue-600/30">No.</th>
                <th
                  onClick={() => handleSort('Kecamatan')}
                  className="px-3 py-2.5 cursor-pointer group hover:bg-[#1565c0] transition-colors select-none border-r border-blue-600/30"
                >
                  <div className="flex items-center">Kecamatan {getSortIcon('Kecamatan')}</div>
                </th>
                <th
                  onClick={() => handleSort('Jumlah Kelurahan')}
                  className="px-2 py-2.5 w-[66px] cursor-pointer group hover:bg-[#1565c0] transition-colors select-none border-r border-blue-600/30"
                >
                  <div className="flex items-center justify-center text-center leading-tight text-[11.5px]">
                    Jml
                    <br />
                    Kel. {getSortIcon('Jumlah Kelurahan')}
                  </div>
                </th>
                <th
                  onClick={() => handleSort('Jumlah Kepling')}
                  className="px-2 py-2.5 w-[72px] cursor-pointer group hover:bg-[#1565c0] transition-colors select-none border-r border-blue-600/30"
                >
                  <div className="flex items-center justify-center text-center leading-tight text-[11.5px]">
                    Jml
                    <br />
                    Kepling {getSortIcon('Jumlah Kepling')}
                  </div>
                </th>
                <th
                  onClick={() => handleSort('TARGET')}
                  className="px-2 py-2.5 w-[74px] cursor-pointer group hover:bg-[#1565c0] transition-colors select-none border-r border-blue-600/30"
                >
                  <div className="flex items-center justify-center text-center">
                    Target {getSortIcon('TARGET')}
                  </div>
                </th>
                <th
                  onClick={() => handleSort('JUMLAH AKUISISI')}
                  className="px-2 py-2.5 w-[82px] cursor-pointer group hover:bg-[#1565c0] transition-colors select-none border-r border-blue-600/30"
                >
                  <div className="flex items-center justify-center text-center leading-tight text-[11.5px]">
                    Jumlah
                    <br />
                    Akuisisi {getSortIcon('JUMLAH AKUISISI')}
                  </div>
                </th>
                <th
                  onClick={() => handleSort('TK AKTIF')}
                  className="px-2 py-2.5 w-[76px] cursor-pointer group hover:bg-[#1565c0] transition-colors select-none border-r border-blue-600/30"
                >
                  <div className="flex items-center justify-center text-center leading-tight text-[11.5px]">
                    TK
                    <br />
                    Aktif {getSortIcon('TK AKTIF')}
                  </div>
                </th>
                <th
                  onClick={() => handleSort('GAP')}
                  className="px-2 py-2.5 w-[72px] cursor-pointer group hover:bg-[#1565c0] transition-colors select-none border-r border-blue-600/30"
                >
                  <div className="flex items-center justify-center text-center">
                    GAP {getSortIcon('GAP')}
                  </div>
                </th>
                <th
                  onClick={() => handleSort('%')}
                  className="px-2 py-2.5 w-[82px] cursor-pointer group hover:bg-[#1565c0] transition-colors select-none"
                >
                  <div className="flex items-center justify-center text-center">
                    % {getSortIcon('%')}
                  </div>
                </th>
              </tr>
            </thead>
            <tbody>
              {sortedTableData.map((row, index) => (
                <tr
                  key={index}
                  className={`border-b transition-colors ${
                    isDark
                      ? 'border-slate-700/70 even:bg-slate-800/70 odd:bg-slate-900 hover:bg-slate-700/60'
                      : 'border-gray-100 even:bg-[#eef5e1] odd:bg-white hover:bg-blue-50'
                  }`}
                >
                  <td
                    className={`px-2 py-2 text-center font-bold tabular-nums ${
                      isDark ? 'text-slate-300' : 'text-gray-900'
                    }`}
                  >
                    {index + 1}.
                  </td>
                  <td
                    className={`px-3 py-2 font-semibold uppercase whitespace-nowrap ${
                      isDark ? 'text-slate-100' : 'text-gray-800'
                    }`}
                  >
                    {getVal(row, 'Kecamatan')}
                  </td>
                  <td
                    className={`px-2 py-2 text-center tabular-nums ${
                      isDark ? 'text-slate-300' : 'text-gray-600'
                    }`}
                  >
                    {getVal(row, 'Jumlah Kelurahan')}
                  </td>
                  <td
                    className={`px-2 py-2 text-center tabular-nums ${
                      isDark ? 'text-slate-300' : 'text-gray-600'
                    }`}
                  >
                    {getVal(row, 'Jumlah Kepling')}
                  </td>
                  <td
                    className={`px-2 py-2 text-center tabular-nums ${
                      isDark ? 'text-slate-300' : 'text-gray-600'
                    }`}
                  >
                    {getVal(row, 'TARGET')}
                  </td>
                  <td
                    className={`px-2 py-2 text-center font-bold tabular-nums ${
                      isDark ? 'text-white' : 'text-gray-900'
                    }`}
                  >
                    {getVal(row, 'JUMLAH AKUISISI')}
                  </td>
                  <td
                    className={`px-2 py-2 text-center font-bold tabular-nums ${
                      isDark ? 'text-teal-300' : 'text-teal-700'
                    }`}
                  >
                    {getVal(row, 'TK AKTIF')}
                  </td>
                  <td
                    className={`px-2 py-2 text-center tabular-nums ${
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
            </tbody>
          </table>
        </div>
      </div>

      {/* Kolom Kanan: Top 10 & Worst 10 */}
      <div className="w-[515px] flex flex-col gap-3.5 shrink-0">
        <div
          className={`flex-1 rounded-xl shadow-sm border flex flex-col overflow-hidden transition-colors ${
            isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-gray-200'
          }`}
        >
          <div
            className={`px-4 py-2.5 border-b ${
              isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-gray-200'
            }`}
          >
            <h2 className={`font-bold text-[15px] ${isDark ? 'text-white' : 'text-black'}`}>
              Top 10 Kecamatan
            </h2>
          </div>
          <table className="w-full flex-1 text-[11.5px] text-left table-fixed border-collapse">
            <thead className="bg-[#06AF00] text-white font-bold whitespace-nowrap">
              <tr>
                <th className="px-1.5 py-2 w-[34px] text-center">No.</th>
                <th className="px-2 py-2">Kecamatan</th>
                <th className="px-1 py-2 w-[58px] text-center">TARGET</th>
                <th className="px-1 py-2 w-[66px] text-center leading-tight">
                  JUMLAH
                  <br />
                  AKUISISI
                </th>
                <th className="px-1 py-2 w-[58px] text-center leading-tight">
                  TK
                  <br />
                  AKTIF
                </th>
                <th className="px-1 py-2 w-[56px] text-center">GAP</th>
                <th className="px-1.5 py-2 w-[70px] text-center">%</th>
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
                    className={`px-1.5 py-2 text-center font-bold tabular-nums ${
                      isDark ? 'text-slate-300' : 'text-gray-900'
                    }`}
                  >
                    {index + 1}.
                  </td>
                  <td
                    className={`px-2 py-2 font-bold uppercase truncate ${
                      isDark ? 'text-slate-100' : 'text-gray-800'
                    }`}
                  >
                    {getVal(row, 'Kecamatan')}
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
                    className="px-1.5 py-2 text-center font-bold text-white border-l border-white/20 whitespace-nowrap tabular-nums"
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
          className={`flex-1 rounded-xl shadow-sm border flex flex-col overflow-hidden transition-colors ${
            isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-gray-200'
          }`}
        >
          <div
            className={`px-4 py-2.5 border-b ${
              isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-gray-200'
            }`}
          >
            <h2 className={`font-bold text-[15px] ${isDark ? 'text-white' : 'text-black'}`}>
              Worst 10 Kecamatan
            </h2>
          </div>
          <table className="w-full flex-1 text-[11.5px] text-left table-fixed border-collapse">
            <thead className="bg-[#FF0000] text-white font-bold whitespace-nowrap">
              <tr>
                <th className="px-1.5 py-2 w-[34px] text-center">No.</th>
                <th className="px-2 py-2">Kecamatan</th>
                <th className="px-1 py-2 w-[58px] text-center">TARGET</th>
                <th className="px-1 py-2 w-[66px] text-center leading-tight">
                  JUMLAH
                  <br />
                  AKUISISI
                </th>
                <th className="px-1 py-2 w-[58px] text-center leading-tight">
                  TK
                  <br />
                  AKTIF
                </th>
                <th className="px-1 py-2 w-[56px] text-center">GAP</th>
                <th className="px-1.5 py-2 w-[70px] text-center">%</th>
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
                    className={`px-1.5 py-2 text-center font-bold tabular-nums ${
                      isDark ? 'text-slate-300' : 'text-gray-900'
                    }`}
                  >
                    {index + 1}.
                  </td>
                  <td
                    className={`px-2 py-2 font-bold uppercase truncate ${
                      isDark ? 'text-slate-100' : 'text-gray-800'
                    }`}
                  >
                    {getVal(row, 'Kecamatan')}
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
                    className="px-1.5 py-2 text-center font-bold text-white border-l border-white/20 whitespace-nowrap tabular-nums"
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