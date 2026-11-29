"use client";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

interface KeplingRow {
  id?: string;
  kecamatan?: string;
  kelurahan?: string;
  lingkungan?: string;
  target?: number;
  tk_aktif?: number;
  tk_form?: number;
  tk_rekap?: number;
}

interface AggregatedRow {
  name: string;
  fullName: string;
  target: number;
  akuisisi: number;
  tkAktif: number;
  percent?: number;
}

interface PieLabelProps {
  cx?: number;
  cy?: number;
  midAngle?: number;
  innerRadius?: number;
  outerRadius?: number;
  percent?: number;
}

export default function KpiCards({
  data = [],
  activeTab = 'KEC',
  filterKec = ['ALL'],
  filterKel = ['ALL'],
  isDark = false,
}: {
  data?: KeplingRow[];
  activeTab?: string;
  filterKec?: string[];
  filterKel?: string[];
  isDark?: boolean;
}) {
  if (!data || data.length === 0) {
    return (
      <div
        className={`flex flex-col gap-3 w-[390px] h-full items-center justify-center rounded-xl shadow font-bold border min-h-[600px] transition-colors ${
          isDark
            ? 'bg-slate-900 border-slate-700 text-sky-400'
            : 'bg-white border-gray-100 text-blue-500'
        }`}
      >
        Memuat Indikator & Grafik...
      </div>
    );
  }

  const isKel = activeTab === 'KEL';
  const isKep = activeTab === 'KEPLING';

  const kelKecMap = new Map<string, Set<string>>();
  data.forEach((item) => {
    const kec = (item.kecamatan || '').toUpperCase().trim();
    const kel = (item.kelurahan || '').toUpperCase().trim();
    if (kel) {
      if (!kelKecMap.has(kel)) kelKecMap.set(kel, new Set());
      kelKecMap.get(kel)!.add(kec);
    }
  });

  const filteredData = data.filter((row) => {
    if (!isKel && !isKep) return true;
    const kec = (row.kecamatan || '').toUpperCase().trim();
    const kel = (row.kelurahan || '').toUpperCase().trim();

    const matchKec = filterKec.includes('ALL') || filterKec.includes(kec);
    const expectedLabel =
      (kelKecMap.get(kel)?.size ?? 0) > 1 ? `${kel} (${kec})` : kel;
    const matchKel = filterKel.includes('ALL') || filterKel.includes(expectedLabel);
    return matchKec && matchKel;
  });

  const jmlKecamatan = new Set(filteredData.map((r) => r.kecamatan).filter(Boolean)).size;
  const jmlKelurahan = new Set(
    filteredData.map((r) => `${r.kecamatan}_${r.kelurahan}`).filter(Boolean)
  ).size;
  const jmlKepling = filteredData.length;

  const target = filteredData.reduce((acc, row) => acc + (Number(row.target) || 0), 0);
  const totalAkuisisi = filteredData.reduce((acc, row) => acc + (Number(row.tk_form) || 0), 0);
  const totalTkAktif = filteredData.reduce((acc, row) => acc + (Number(row.tk_rekap) || 0), 0);

  let sisaTarget = totalAkuisisi - target;
  if (sisaTarget > 0) sisaTarget = 0;

  const percentAkuisisi = target > 0 ? (totalAkuisisi / target) * 100 : 0;
  const percentTkAktif = target > 0 ? (totalTkAktif / target) * 100 : 0;

  const formatNum = (num: number) => num.toLocaleString('id-ID');
  const formatPercent = (num: number) =>
    num.toLocaleString('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '%';

  const pieData = [
    { name: 'Akuisisi', value: totalAkuisisi },
    { name: 'Belum Tercapai', value: Math.abs(sisaTarget) },
  ];

  const PIE_COLORS = ['#06AF00', '#FF0000'];

  const renderCustomizedLabel = ({
    cx = 0,
    cy = 0,
    midAngle = 0,
    innerRadius = 0,
    outerRadius = 0,
    percent = 0,
  }: PieLabelProps) => {
    if (percent <= 0) return null;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos((-midAngle * Math.PI) / 180);
    const y = cy + radius * Math.sin((-midAngle * Math.PI) / 180);
    return (
      <text
        x={x}
        y={y}
        fill="white"
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={13}
        fontWeight="bold"
      >
        {`${(percent * 100).toFixed(1).replace('.', ',')}%`}
      </text>
    );
  };

  let aggregatedData: AggregatedRow[] = [];

  if (activeTab === 'KEC') {
    const mapKec = new Map<string, AggregatedRow>();
    filteredData.forEach((row) => {
      const key = row.kecamatan || '';
      if (!mapKec.has(key)) {
        mapKec.set(key, { name: key, fullName: key, target: 0, akuisisi: 0, tkAktif: 0 });
      }
      const item = mapKec.get(key)!;
      item.target += Number(row.target) || 0;
      item.akuisisi += Number(row.tk_form) || 0;
      item.tkAktif += Number(row.tk_rekap) || 0;
    });
    aggregatedData = Array.from(mapKec.values());
  } else if (activeTab === 'KEL') {
    const mapKel = new Map<string, AggregatedRow>();
    filteredData.forEach((row) => {
      const kec = (row.kecamatan || '').toUpperCase().trim();
      const kel = (row.kelurahan || '').toUpperCase().trim();
      const label = (kelKecMap.get(kel)?.size ?? 0) > 1 ? `${kel} (${kec})` : kel;

      if (!mapKel.has(label)) {
        mapKel.set(label, { name: label, fullName: label, target: 0, akuisisi: 0, tkAktif: 0 });
      }
      const item = mapKel.get(label)!;
      item.target += Number(row.target) || 0;
      item.akuisisi += Number(row.tk_form) || 0;
      item.tkAktif += Number(row.tk_rekap) || 0;
    });
    aggregatedData = Array.from(mapKel.values());
  } else {
    aggregatedData = filteredData.map((row) => ({
      name: `${row.kelurahan || ''} - ${row.lingkungan || ''}`,
      fullName: `Lingkungan ${row.lingkungan || ''}, ${row.kelurahan || ''}`,
      target: Number(row.target) || 0,
      akuisisi: Number(row.tk_form) || 0,
      tkAktif: Number(row.tk_rekap) || 0,
    }));
  }

  aggregatedData = aggregatedData.map((item) => ({
    ...item,
    percent: item.target > 0 ? (item.akuisisi / item.target) * 100 : 0,
  }));

  if (activeTab === 'KEC') {
    aggregatedData.sort((a, b) => a.fullName.localeCompare(b.fullName));
  } else {
    aggregatedData.sort((a, b) => (b.percent ?? 0) - (a.percent ?? 0));
    aggregatedData = aggregatedData.slice(0, 10);
  }

  const barData = aggregatedData.map((row) => {
    let nama = row.fullName;
    if (isKep && nama.length > 32) nama = nama.substring(0, 31) + '...';
    else if (!isKep && nama.length > 13) nama = nama.substring(0, 12) + '...';
    return {
      name: nama,
      fullName: row.fullName,
      'JUMLAH AKUISISI': row.akuisisi,
      'TK AKTIF': row.tkAktif,
      TARGET: row.target,
    };
  });

  const axisColor = isDark ? '#cbd5e1' : '#475569';
  const gridColor = isDark ? '#334155' : '#e2e8f0';
  const legendTextColor = isDark ? '#e2e8f0' : '#1e293b';
  const tooltipStyle = {
    fontSize: '12px',
    borderRadius: '8px',
    backgroundColor: isDark ? '#0f172a' : '#ffffff',
    border: isDark ? '1px solid #334155' : '1px solid #e5e7eb',
    color: isDark ? '#f1f5f9' : '#37474f',
    maxWidth: '300px',
    whiteSpace: 'normal' as const,
  };

  const renderLegendText = (value: string) => (
    <span style={{ color: legendTextColor, fontWeight: 600 }}>{value}</span>
  );

  return (
    <div className="flex flex-col gap-3 w-[390px] h-full relative z-50">
      {/* Baris 1: Jumlah Wilayah */}
      <div className="grid grid-cols-3 gap-2.5 shrink-0">
        <div className="bg-[#06AF00] text-white px-3.5 py-2.5 rounded-lg shadow transition-colors">
          <p className="text-xs font-semibold leading-snug opacity-95">
            Jumlah
            <br />
            Kecamatan
          </p>
          <p className="text-[34px] font-bold leading-tight mt-1 tabular-nums">
            {formatNum(jmlKecamatan)}
          </p>
        </div>
        <div className="bg-[#06AF00] text-white px-3.5 py-2.5 rounded-lg shadow transition-colors">
          <p className="text-xs font-semibold leading-snug opacity-95">
            Jumlah
            <br />
            Kelurahan
          </p>
          <p className="text-[34px] font-bold leading-tight mt-1 tabular-nums">
            {formatNum(jmlKelurahan)}
          </p>
        </div>
        <div className="bg-[#06AF00] text-white px-3.5 py-2.5 rounded-lg shadow transition-colors">
          <p className="text-xs font-semibold leading-snug opacity-95">
            Jumlah
            <br />
            Kepling
          </p>
          <p className="text-[34px] font-bold leading-tight mt-1 tabular-nums">
            {formatNum(jmlKepling)}
          </p>
        </div>
      </div>

      {/* Baris 2: Target, Akuisisi, dan TK Aktif */}
      <div className="grid grid-cols-3 gap-2.5 shrink-0">
        <div className="bg-[#1681db] text-white px-3 py-3 rounded-lg shadow flex flex-col justify-between min-h-[96px] transition-colors">
          <p className="text-xs font-semibold leading-snug opacity-95">
            Jumlah Target
            <br />
            (50 x Kepling)
          </p>
          <p className="text-[22px] font-bold mt-1.5 tracking-tight tabular-nums">
            {formatNum(target)}
          </p>
        </div>
        <div className="bg-[#1681db] text-white px-3 py-3 rounded-lg shadow flex flex-col justify-between min-h-[96px] transition-colors">
          <p className="text-xs font-semibold leading-snug opacity-95">
            Jumlah
            <br />
            Akuisisi
          </p>
          <p className="text-[22px] font-bold mt-1.5 tracking-tight tabular-nums">
            {formatNum(totalAkuisisi)}
          </p>
        </div>
        <div className="bg-[#0f766e] text-white px-3 py-3 rounded-lg shadow flex flex-col justify-between min-h-[96px] transition-colors">
          <p className="text-xs font-semibold leading-snug opacity-95">
            Jumlah
            <br />
            TK Aktif
          </p>
          <div>
            <p className="text-[22px] font-bold mt-1 tracking-tight tabular-nums">
              {formatNum(totalTkAktif)}
            </p>
            <p className="text-[11px] font-medium text-teal-100 mt-0.5 tabular-nums">
              {formatPercent(percentTkAktif)} target
            </p>
          </div>
        </div>
      </div>

      {/* Baris 3: Donut Chart + Sisa Target & % Akuisisi */}
      <div className="flex gap-2.5 h-[215px] shrink-0">
        <div
          className={`border rounded-lg shadow flex-[1.45] flex flex-col items-center justify-center pt-2 transition-colors ${
            isDark ? 'bg-slate-900 border-slate-700' : 'bg-white border-gray-200'
          }`}
        >
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="52%"
                labelLine={false}
                label={renderCustomizedLabel}
                innerRadius={32}
                outerRadius={76}
                dataKey="value"
                stroke="none"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value) => formatNum(Number(value) || 0)}
                contentStyle={tooltipStyle}
                itemStyle={{ color: isDark ? '#e2e8f0' : '#455a64', fontWeight: '600' }}
              />
              <Legend
                verticalAlign="top"
                iconType="circle"
                formatter={renderLegendText}
                wrapperStyle={{ fontSize: '11px', paddingBottom: '2px' }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="flex flex-col gap-2.5 flex-1">
          <div className="bg-[#1681db] text-white px-4 py-2.5 rounded-lg shadow flex-1 flex flex-col justify-center transition-colors">
            <p className="text-xs font-semibold opacity-95">Sisa Target</p>
            <p className="text-[28px] font-bold leading-tight mt-1 tabular-nums">
              {formatNum(sisaTarget)}
            </p>
          </div>
          <div className="bg-[#06AF00] text-white px-4 py-2.5 rounded-lg shadow flex-1 flex flex-col justify-center transition-colors">
            <p className="text-xs font-semibold opacity-95">% Akuisisi</p>
            <p className="text-[28px] font-bold leading-tight mt-1 tabular-nums">
              {formatPercent(percentAkuisisi)}
            </p>
          </div>
        </div>
      </div>

      {/* Baris 4: Bar Chart */}
      <div
        className={`border flex-1 min-h-[340px] rounded-lg shadow p-2.5 transition-colors ${
          isDark ? 'bg-slate-900 border-slate-700' : 'bg-[#f8faeb] border-blue-100'
        }`}
      >
        <ResponsiveContainer width="100%" height="100%">
          {isKep ? (
            <BarChart layout="vertical" data={barData} margin={{ top: 8, right: 16, left: 6, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke={gridColor} />
              <XAxis type="number" tick={{ fontSize: 10, fill: axisColor }} stroke={axisColor} />
              <YAxis
                type="category"
                dataKey="name"
                tick={{ fontSize: 9.5, fill: axisColor }}
                stroke={axisColor}
                interval={0}
                width={155}
              />
              <Tooltip
                cursor={{ fill: isDark ? 'rgba(148,163,184,0.12)' : 'transparent' }}
                wrapperStyle={{ zIndex: 100 }}
                contentStyle={tooltipStyle}
                labelStyle={{
                  fontWeight: '900',
                  marginBottom: '6px',
                  wordWrap: 'break-word',
                  color: isDark ? '#f8fafc' : '#37474f',
                }}
                itemStyle={{ fontWeight: '600' }}
                labelFormatter={(label, payload) => {
                  const first = payload?.[0]?.payload as { fullName?: string } | undefined;
                  return first?.fullName || String(label);
                }}
              />
              <Legend
                verticalAlign="top"
                iconType="square"
                formatter={renderLegendText}
                wrapperStyle={{ fontSize: '10px', paddingBottom: '6px' }}
              />
              <Bar dataKey="JUMLAH AKUISISI" fill="#06AF00" barSize={6} radius={[0, 2, 2, 0]} />
              <Bar dataKey="TK AKTIF" fill="#F59E0B" barSize={6} radius={[0, 2, 2, 0]} />
              <Bar dataKey="TARGET" fill="#0077E6" barSize={6} radius={[0, 2, 2, 0]} />
            </BarChart>
          ) : (
            <BarChart layout="horizontal" data={barData} margin={{ top: 8, right: 8, left: -16, bottom: 52 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
              <XAxis
                dataKey="name"
                tick={{ fontSize: activeTab === 'KEC' ? 8.5 : 9.5, fill: axisColor }}
                angle={-45}
                textAnchor="end"
                interval={0}
                stroke={axisColor}
              />
              <YAxis
                tick={{ fontSize: 10, fill: axisColor }}
                tickFormatter={(value) => (value >= 1000 ? `${value / 1000} rb` : String(value))}
                stroke={axisColor}
              />
              <Tooltip
                cursor={{ fill: isDark ? 'rgba(148,163,184,0.12)' : 'transparent' }}
                wrapperStyle={{ zIndex: 100 }}
                contentStyle={tooltipStyle}
                labelStyle={{
                  fontWeight: '900',
                  marginBottom: '6px',
                  wordWrap: 'break-word',
                  color: isDark ? '#f8fafc' : '#37474f',
                }}
                itemStyle={{ fontWeight: '600' }}
                labelFormatter={(label, payload) => {
                  const first = payload?.[0]?.payload as { fullName?: string } | undefined;
                  return first?.fullName || String(label);
                }}
              />
              <Legend
                verticalAlign="top"
                iconType="square"
                formatter={renderLegendText}
                wrapperStyle={{ fontSize: '10px', paddingBottom: '6px' }}
              />
              <Bar dataKey="JUMLAH AKUISISI" fill="#06AF00" barSize={7} radius={[2, 2, 0, 0]} />
              <Bar dataKey="TK AKTIF" fill="#F59E0B" barSize={7} radius={[2, 2, 0, 0]} />
              <Bar dataKey="TARGET" fill="#0077E6" barSize={7} radius={[2, 2, 0, 0]} />
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
}