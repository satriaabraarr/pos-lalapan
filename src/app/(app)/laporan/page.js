"use client";
import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Icon from "@/components/Icon";
import StatCard from "@/components/StatCard";
import EmptyState from "@/components/EmptyState";
import LaporanCetak from "@/components/Report";
import { rupiah, jam } from "@/lib/format";

function bulanIni() {
  return new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Jakarta" }).slice(0, 7);
}

function namaBulan(bulanStr) {
  const [y, m] = bulanStr.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString("id-ID", { month: "long", year: "numeric" });
}

const NAMA_BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];

const selectClass =
  "h-10 px-3 rounded-lg border border-border-subtle bg-surface-card text-title-sm font-semibold cursor-pointer hover:bg-surface-canvas focus:outline-none";

export default function LaporanBulananPage() {
  return (
    <Suspense fallback={null}>
      <LaporanBulanan />
    </Suspense>
  );
}

function LaporanBulanan() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Bulan disimpan di URL (?bulan=2026-09) supaya tetap terpilih saat kembali dari halaman detail
  const param = searchParams.get("bulan");
  const bulan = /^\d{4}-(0[1-9]|1[0-2])$/.test(param || "") ? param : bulanIni();
  const setBulan = (b) => router.replace(`${pathname}?bulan=${b}`, { scroll: false });

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/reports/monthly?month=${bulan}`)
      .then((r) => r.json())
      .then((d) => setData(d.data))
      .finally(() => setLoading(false));
  }, [bulan]);

  const [tahunDipilih, bulanDipilih] = bulan.split("-").map(Number);
  const [tahunSekarang, bulanSekarang] = bulanIni().split("-").map(Number);
  const daftarTahun = Array.from({ length: 5 }, (_, i) => tahunSekarang - i);

  const pilihBulan = (m) => setBulan(`${tahunDipilih}-${String(m).padStart(2, "0")}`);
  const pilihTahun = (y) => {
    const m = y === tahunSekarang ? Math.min(bulanDipilih, bulanSekarang) : bulanDipilih; // jangan sampai bulan di masa depan
    setBulan(`${y}-${String(m).padStart(2, "0")}`);
  };

  const rataRataHarian = data?.daysInMonth ? Math.round(data.totalPemasukan / data.daysInMonth) : 0;
  const transaksiBulanIni = data?.transaksi || [];

  // Menu terlaris bulan ini: dijumlahkan per nama menu dari semua item transaksi
  const menuTerlaris = useMemo(() => {
    const peta = new Map();
    for (const t of transaksiBulanIni) {
      for (const it of t.items || []) {
        const nama = it.menuName || it.menu?.name || "Menu";
        const cur = peta.get(nama) || { nama, qty: 0, total: 0 };
        cur.qty += it.quantity;
        cur.total += it.subtotal ?? it.price * it.quantity;
        peta.set(nama, cur);
      }
    }
    return [...peta.values()].sort((a, b) => b.qty - a.qty).slice(0, 5);
  }, [transaksiBulanIni]);

  // Export PDF = cetak khusus bagian laporan (#area-laporan) lewat "Save as PDF"
  // bawaan browser. @page 80mm (dipakai untuk struk) dioverride sementara jadi
  // ukuran kertas normal, lalu dikembalikan lagi setelah selesai print.
  const exportPdf = () => {
    const style = document.createElement("style");
    style.id = "print-override-laporan";
    style.textContent = `@page { size: auto; margin: 14mm; }`;
    document.head.appendChild(style);

    const bersihkan = () => {
      style.remove();
      window.removeEventListener("afterprint", bersihkan);
    };
    window.addEventListener("afterprint", bersihkan);

    window.print();
  };

  return (
    <div className="p-space-md sm:p-space-lg flex flex-col gap-space-lg max-w-7xl mx-auto w-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-md">
        <div>
          <h1 className="text-headline-lg tracking-tight">Laporan Bulanan</h1>
          <p className="text-body-sm text-tertiary">Tren pemasukan warung dari bulan ke bulan</p>
        </div>

        <div className="flex items-center gap-space-sm no-print">
          <select value={bulanDipilih} onChange={(e) => pilihBulan(Number(e.target.value))} className={selectClass} aria-label="Pilih bulan">
            {NAMA_BULAN.map((nama, i) => (
              <option key={i} value={i + 1} disabled={tahunDipilih === tahunSekarang && i + 1 > bulanSekarang}>
                {nama}
              </option>
            ))}
          </select>
          <select value={tahunDipilih} onChange={(e) => pilihTahun(Number(e.target.value))} className={selectClass} aria-label="Pilih tahun">
            {daftarTahun.map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
          <button onClick={exportPdf} disabled={loading} className="btn-outline">
            <Icon name="picture_as_pdf" /> Export PDF
          </button>
        </div>
      </div>

      <div id="area-laporan" className="flex flex-col gap-space-lg">
        {/* ===== Tampilan layar (dashboard) — disembunyikan saat export PDF ===== */}
        <div className="print:hidden flex flex-col gap-space-lg">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-space-md">
            <StatCard label="Total Pemasukan" value={loading ? "…" : rupiah(data?.totalPemasukan)} icon="payments" />
            <StatCard label="Jumlah Transaksi" value={loading ? "…" : data?.jumlahTransaksi ?? 0} icon="receipt_long" />
            <StatCard label="Rata-rata per Hari" value={loading ? "…" : rupiah(rataRataHarian)} icon="trending_up" />
          </div>

          <div className="card p-space-md sm:p-space-lg">
            <h2 className="text-headline-md">Menu Terlaris</h2>
            <p className="text-label-sm text-tertiary capitalize mb-space-md">{namaBulan(bulan)}</p>

            {loading ? (
              <p className="text-body-sm text-tertiary">Memuat data…</p>
            ) : menuTerlaris.length === 0 ? (
              <p className="text-body-sm text-tertiary">Belum ada penjualan pada bulan ini.</p>
            ) : (
              <ol className="flex flex-col gap-space-md">
                {menuTerlaris.map((m, i) => (
                  <li key={m.nama} className="flex items-center gap-space-md">
                    <span className="w-7 h-7 shrink-0 flex items-center justify-center rounded-lg bg-brand-gradient text-on-primary text-label-md font-semibold">
                      {i + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-baseline justify-between gap-space-sm">
                        <span className="text-title-sm truncate">{m.nama}</span>
                        <span className="text-body-sm text-tertiary shrink-0">{m.qty} porsi</span>
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </div>

          <div className="card overflow-hidden">
            <div className="px-space-md py-space-md border-b border-border-subtle">
              <h2 className="text-headline-md">Riwayat Transaksi Bulan Ini</h2>
              <p className="text-label-sm text-tertiary capitalize">{namaBulan(bulan)}</p>
            </div>

            {loading ? (
              <p className="p-space-lg text-body-sm text-tertiary">Memuat data…</p>
            ) : transaksiBulanIni.length === 0 ? (
              <EmptyState icon="receipt_long" title="Belum ada transaksi" description={`Belum ada transaksi pada ${namaBulan(bulan)}.`} />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-body-sm">
                  <thead className="bg-surface-canvas text-label-md text-tertiary">
                    <tr>
                      <th className="text-left px-space-md py-3 font-semibold">No. Transaksi</th>
                      <th className="text-left px-space-md py-3 font-semibold">Tanggal</th>
                      <th className="text-left px-space-md py-3 font-semibold hidden md:table-cell">Item</th>
                      <th className="text-right px-space-md py-3 font-semibold">Total</th>
                      <th className="px-space-md py-3"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {transaksiBulanIni.map((t) => (
                      <tr key={t.id} className="border-t border-border-subtle hover:bg-surface-canvas">
                        <td className="px-space-md py-3 font-semibold">{t.transactionNumber}</td>
                        <td className="px-space-md py-3 text-tertiary">
                          {new Date(t.createdAt).toLocaleDateString("id-ID", { timeZone: "Asia/Jakarta", day: "2-digit", month: "short" })} · {jam(t.createdAt)}
                        </td>
                        <td className="px-space-md py-3 text-tertiary hidden md:table-cell">
                          {t.items.reduce((a, i) => a + i.quantity, 0)} item
                        </td>
                        <td className="px-space-md py-3 text-right font-semibold">{rupiah(t.totalAmount)}</td>
                        <td className="px-space-md py-3 text-right">
                          <Link href={`/riwayat/${t.id}`} className="text-primary-container hover:underline text-label-md font-semibold">
                            Detail
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* ===== Template dokumen laporan — hanya muncul saat Export PDF ===== */}
        <div className="hidden print:block">
          <LaporanCetak bulan={bulan} data={data} />
        </div>
      </div>
    </div>
  );
}