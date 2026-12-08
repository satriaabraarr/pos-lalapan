"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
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
  "h-10 px-3 rounded-lg border border-border-subtle bg-surface-card text-title-sm cursor-pointer hover:bg-surface-canvas focus:outline-none";

export default function LaporanBulananPage() {
  const [bulan, setBulan] = useState(bulanIni());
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