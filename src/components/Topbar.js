"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Icon from "./Icon";

function inisialDari(nama) {
  return (nama || "P").split(" ").map((s) => s[0]).slice(0, 2).join("").toUpperCase();
}

function useSekarang() {
  const [now, setNow] = useState(null);
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return now;
}

export default function Topbar({ user, onOpenSidebar }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  const now = useSekarang();
  const tanggal = now?.toLocaleDateString("id-ID", {
    weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta",
  });
  const jam = now
    ?.toLocaleTimeString("id-ID", {
      hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false, timeZone: "Asia/Jakarta",
    })
    .replaceAll(".", ":");

  // Tutup dropdown saat klik di luar
  useEffect(() => {
    const tutup = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", tutup);
    return () => document.removeEventListener("mousedown", tutup);
  }, []);

  const logout = async () => {
    await fetch("/api/logout", { method: "POST" });
    router.replace("/login");
    router.refresh();
  };

  return (
    <header className="sticky top-0 h-16 bg-surface-card border-b border-border-subtle z-30
                       flex items-center justify-between px-space-md sm:px-space-lg gap-space-md no-print">
      <button onClick={onOpenSidebar} className="lg:hidden p-2 -ml-2 rounded-lg text-on-surface hover:bg-surface-canvas" aria-label="Buka menu">
        <Icon name="menu" size={24} />
      </button>

      {now && (
        <div className="flex flex-col leading-tight">
          <span className="text-label-md font-semibold tabular-nums">{jam} WIB</span>
          <span className="text-label-sm text-tertiary">{tanggal}</span>
        </div>
      )}

      <div className="relative ml-auto" ref={ref}>
        <button
          onClick={() => setOpen(!open)}
          className="flex items-center gap-space-sm pl-1.5 pr-3 py-1.5 rounded-full border border-border-subtle
                     bg-surface-card hover:bg-surface-canvas transition-colors"
        >
          <div className="w-8 h-8 rounded-full bg-brand-gradient flex items-center justify-center text-white text-label-sm font-bold">
            {inisialDari(user?.name)}
          </div>
          <span className="hidden sm:block text-label-md font-semibold">{user?.name || "Pengguna"}</span>
          <Icon
            name="expand_more"
            size={18}
            className={`text-tertiary transition-transform ${open ? "rotate-180" : ""}`}
          />
        </button>

        {open && (
          <div className="absolute right-0 mt-2 w-56 card shadow-lg p-space-xs z-50">
            <div className="px-space-md py-space-sm border-b border-border-subtle">
              <p className="text-label-md font-semibold">{user?.name || "Pengguna"}</p>
              <p className="text-label-sm text-tertiary capitalize">{user?.role || "kasir"}</p>
            </div>
            <button
              onClick={logout}
              className="w-full flex items-center gap-space-sm px-space-md py-space-sm mt-space-xs rounded-lg
                         text-status-danger hover:bg-error-container transition-colors"
            >
              <Icon name="logout" size={18} />
              <span className="text-label-md font-medium">Keluar</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
}