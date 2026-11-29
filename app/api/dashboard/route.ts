import { NextResponse } from 'next/server';
import { RowDataPacket } from 'mysql2';
import { queryWithRetry } from '@/lib/db';

interface DataBpjsRow extends RowDataPacket {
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

export async function GET() {
  try {
    const rows = await queryWithRetry<DataBpjsRow[]>(
      `SELECT
         doc_id,
         wilayah,
         kecamatan,
         kelurahan,
         lingkungan,
         target,
         tk_rekap,
         tk_form,
         last_update_rekap,
         last_update_form
       FROM data_bpjs
       ORDER BY kecamatan ASC, kelurahan ASC, doc_id ASC`
    );

    const lastUpdate = rows.reduce<string | null>((latest, row) => {
      const current = row.last_update_rekap ? String(row.last_update_rekap) : null;
      if (!current) return latest;
      if (!latest || new Date(current) > new Date(latest)) return current;
      return latest;
    }, null);

    return NextResponse.json(
      {
        status: 'ok',
        total: rows.length,
        lastUpdate,
        data: rows,
      },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (err: unknown) {
    console.error('Fetch dashboard error:', err);
    const message = err instanceof Error ? err.message : 'Gagal mengambil data dari TiDB Cloud';
    return NextResponse.json({ status: 'error', error: message }, { status: 500 });
  }
}