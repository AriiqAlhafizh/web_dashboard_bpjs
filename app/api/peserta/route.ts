import { NextRequest, NextResponse } from 'next/server';
import { RowDataPacket } from 'mysql2';
import { queryWithRetry } from '@/lib/db';

interface PesertaRow extends RowDataPacket {
  nik: string;
  nama_tk: string;
  status_tk: string;
}

export async function GET(req: NextRequest) {
  // Baca searchParams di luar try-catch agar sinyal bailout Next.js tidak tertangkap catch
  const wilayah = req.nextUrl.searchParams.get('wilayah')?.trim();

  if (!wilayah) {
    return NextResponse.json(
      { status: 'error', error: 'Parameter wilayah wajib diisi' },
      { status: 400 }
    );
  }

  try {
    const rows = await queryWithRetry<PesertaRow[]>(
      `SELECT nik, nama_tk, status_tk
       FROM rekap_peserta
       WHERE wilayah = ?
       ORDER BY
         CASE WHEN UPPER(TRIM(status_tk)) = 'AKTIF' THEN 0 ELSE 1 END,
         nama_tk ASC`,
      [wilayah]
    );

    return NextResponse.json(
      {
        status: 'ok',
        wilayah,
        total: rows.length,
        data: rows,
      },
      {
        headers: { 'Cache-Control': 'no-store' },
      }
    );
  } catch (err: unknown) {
    console.error('Fetch peserta error:', err);
    const message = err instanceof Error ? err.message : 'Gagal mengambil daftar peserta';
    return NextResponse.json({ status: 'error', error: message }, { status: 500 });
  }
}