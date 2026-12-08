"use client";
import { useId } from "react";

/**
 * Bar chart SVG murni (tanpa library).
 * data: [{ label: string, value: number }, ...]
 * highlightIndex: indeks batang yang disorot (batang lain dipudarkan). Kosongkan jika tidak perlu.
 */
export default function BarChart({ data, formatValue = (v) => v, height = 220, highlightIndex = null }) {
  const gid = useId().replace(/:/g, "");
  if (!data || data.length === 0) return null;

  const width = 640;
  const padLeft = 68;
  const padRight = 16;
  const padTop = 16;
  const padBottom = 32;
  const chartW = width - padLeft - padRight;
  const chartH = height - padTop - padBottom;
  const dasar = padTop + chartH;

  const maxValue = Math.max(...data.map((d) => d.value), 1);
  const slot = chartW / data.length;
  const barW = Math.min(slot * 0.6, 40);

  const yTicks = [0, 0.5, 1].map((f) => ({ y: dasar - f * chartH, value: maxValue * f }));

  const tampilkanLabel = (label, i) => {
    if (data.length <= 12) return true; // data sedikit (mis. 12 bulan): tampilkan semua
    const angka = Number(label);
    if (!Number.isNaN(angka)) return angka === 1 || angka % 5 === 0; // tanggal: 1, 5, 10, ...
    return i % 5 === 0 || i === data.length - 1;
  };

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto" role="img" aria-label="Grafik pemasukan">
      <defs>
        <linearGradient id={`bar-${gid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#EE5A12" />
          <stop offset="1" stopColor="#C2410C" />
        </linearGradient>
      </defs>

      {yTicks.map((t, i) => (
        <g key={i}>
          <line x1={padLeft} y1={t.y} x2={width - padRight} y2={t.y} stroke="#E5E7EB" strokeWidth="1" />
          <text x={padLeft - 8} y={t.y + 5} textAnchor="end" fontSize="12" fill="#6B7280">
            {formatValue(t.value)}
          </text>
        </g>
      ))}

      {data.map((d, i) => {
        const h = (d.value / maxValue) * chartH;
        const slotX = padLeft + i * slot;
        const pudar = highlightIndex !== null && i !== highlightIndex;

        return (
          <g key={i}>
            {/* area hover transparan seukuran satu slot, supaya batang kecil pun mudah disentuh */}
            <rect x={slotX} y={padTop} width={slot} height={chartH} fill="transparent">
              <title>{`${d.tooltip ?? d.label}: ${formatValue(d.value)}`}</title>
            </rect>

            {d.value > 0 && (
              <rect
                x={slotX + (slot - barW) / 2}
                y={dasar - Math.max(h, 2)}
                width={barW}
                height={Math.max(h, 2)}
                rx="3"
                fill={`url(#bar-${gid})`}
                opacity={pudar ? 0.45 : 1}
                pointerEvents="none"
              />
            )}

            {tampilkanLabel(d.label, i) && (
              <text x={slotX + slot / 2} y={height - 9} textAnchor="middle" fontSize="12" fill="#6B7280">
                {d.label}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}