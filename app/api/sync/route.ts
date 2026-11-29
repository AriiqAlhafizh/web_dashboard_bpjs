import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

interface KepRow {
  wilayah?: string;
  kecamatan?: string;
  kelurahan?: string;
  lingkungan?: string;
  target?: number | string;
  tk_rekap?: number | string;
  tk_form?: number | string;
}

interface RekapRow {
  wilayah?: string;
  kecamatan?: string;
  kelurahan?: string;
  nomor_lingkungan?: string;
  nik?: string;
  nama_tk?: string;
  status_tk?: string;
}

export async function POST(req: NextRequest) {
  try {
    // 1. Validasi Secret Key di header
    const apiKey = req.headers.get('x-api-key');
    if (!apiKey || apiKey !== process.env.SYNC_SECRET_KEY) {
      return NextResponse.json({ error: 'Unauthorized: Token tidak valid' }, { status: 401 });
    }

    const body = (await req.json()) as { type?: string; rows?: unknown[] };
    const { type, rows } = body;

    if (!Array.isArray(rows) || rows.length === 0) {
      return NextResponse.json({ error: 'Payload rows kosong' }, { status: 400 });
    }

    // // Debug sementara (hapus setelah sinkronisasi berhasil)
    // console.log('DEBUG TIDB:', {
    //   host: process.env.TIDB_HOST,
    //   port: process.env.TIDB_PORT,
    //   user: process.env.TIDB_USER,
    //   db: process.env.TIDB_DATABASE,
    //   passLength: process.env.TIDB_PASSWORD?.length,
    // });

    // 2. Sinkronisasi data rekap wilayah (dari sheet KEP)
    if (type === 'kep') {
      const kepRows = rows as KepRow[];
      const values = kepRows.map((r) => [
        String(r.wilayah || '').trim(),
        String(r.kecamatan || '').trim(),
        String(r.kelurahan || '').trim(),
        String(r.lingkungan || '').trim(),
        Number(r.target || 0),
        Number(r.tk_rekap || 0),
        Number(r.tk_form || 0),
      ]);

      // Gunakan db.query (bukan execute) agar bulk INSERT VALUES ? berjalan lancar
      await db.query(
        `INSERT INTO data_bpjs
           (wilayah, kecamatan, kelurahan, lingkungan, target, tk_rekap, tk_form)
         VALUES ?
         ON DUPLICATE KEY UPDATE
           kecamatan = VALUES(kecamatan),
           kelurahan = VALUES(kelurahan),
           lingkungan = VALUES(lingkungan),
           target = VALUES(target),
           tk_rekap = VALUES(tk_rekap),
           tk_form = VALUES(tk_form),
           last_update_rekap = CURRENT_TIMESTAMP`,
        [values]
      );

      return NextResponse.json({ status: 'ok', synced_kep: values.length });
    }

    // 3. Sinkronisasi rincian peserta (dari sheet REKAP / REKAP_DUMMY)
    if (type === 'rekap') {
      const rekapRows = rows as RekapRow[];
      const values = rekapRows.map((r) => [
        String(r.wilayah || '').trim(),
        String(r.kecamatan || '').trim(),
        String(r.kelurahan || '').trim(),
        String(r.nomor_lingkungan || '').trim(),
        String(r.nik || '').trim(),
        String(r.nama_tk || '').trim(),
        String(r.status_tk || '').trim(),
      ]);

      await db.query(
        `INSERT INTO rekap_peserta
           (wilayah, kecamatan, kelurahan, nomor_lingkungan, nik, nama_tk, status_tk)
         VALUES ?
         ON DUPLICATE KEY UPDATE
           wilayah = VALUES(wilayah),
           kecamatan = VALUES(kecamatan),
           kelurahan = VALUES(kelurahan),
           nomor_lingkungan = VALUES(nomor_lingkungan),
           nama_tk = VALUES(nama_tk),
           status_tk = VALUES(status_tk)`,
        [values]
      );

      return NextResponse.json({ status: 'ok', synced_rekap: values.length });
    }

    return NextResponse.json({ error: 'Tipe payload tidak dikenali (gunakan kep/rekap)' }, { status: 400 });
  } catch (err: unknown) {
    console.error('Sync error:', err);
    const message = err instanceof Error ? err.message : 'Internal Server Error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}