"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Icon from "@/components/Icon";

export default function LoginPage() {
  const router = useRouter();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.email.trim() || !form.password) {
      setError("Email dan password wajib diisi.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Gagal masuk.");
      router.replace("/dashboard");
      router.refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex flex-col bg-brand-gradient">
      <div className="relative flex-1 flex flex-col lg:items-center lg:justify-center lg:py-space-lg">
        {/* Ornamen dekoratif */}
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
          {/* lingkaran transparan */}
          <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-white/10" />
          <div className="absolute top-40 -left-20 w-56 h-56 rounded-full bg-white/10" />

          {/* pola titik, memudar ke bawah */}
          <div
            className="absolute inset-x-0 top-0 h-80 opacity-60"
            style={{
              backgroundImage: "radial-gradient(rgba(255,255,255,0.25) 1.5px, transparent 1.5px)",
              backgroundSize: "22px 22px",
              maskImage: "linear-gradient(to bottom, black, transparent)",
              WebkitMaskImage: "linear-gradient(to bottom, black, transparent)",
            }}
          />
        </div>

        {/* Bagian atas: logo + teks di atas gambar */}
        <header className="px-space-lg pt-14 pb-12 lg:pt-0 lg:pb-space-lg text-center text-white">
          <div className="inline-flex items-center gap-space-sm">
            <div className="w-11 h-11 rounded-xl bg-white/20 flex items-center justify-center">
              <Icon name="restaurant" size={26} />
            </div>
            <span className="text-headline-md font-bold">POS Lalapan</span>
          </div>
          <h1 className="mt-space-lg text-headline-lg drop-shadow-md">Selamat Datang</h1>
          <p className="mt-1 text-body-sm text-white/90 max-w-xs mx-auto drop-shadow">
            Masuk untuk mencatat transaksi dan memantau pemasukan warung.
          </p>
        </header>

        {/* Bagian bawah: kolom login (sheet putih di mobile, card di desktop) */}
        <main className="flex-1 lg:flex-none w-full lg:max-w-md bg-white rounded-t-[28px] lg:rounded-3xl px-space-lg pt-space-xl pb-space-xl lg:shadow-2xl">
          <div className="w-full max-w-sm mx-auto">
            <h2 className="text-headline-md">Masuk</h2>
            <p className="text-body-sm text-tertiary mt-1">Gunakan akun kasir atau pemilik warung.</p>

            <form onSubmit={submit} className="mt-space-lg flex flex-col gap-space-md">
              {error && (
                <div className="flex items-start gap-space-sm bg-error-container text-on-error-container px-space-md py-3 rounded-lg text-body-sm">
                  <Icon name="error" size={18} />
                  <span>{error}</span>
                </div>
              )}

              <div className="flex flex-col gap-1.5">
                <label className="text-label-md text-on-surface" htmlFor="email">Email</label>
                <input
                  id="email" type="email" autoComplete="email" className="input-field"
                  placeholder="Masukkan Email Anda"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-label-md text-on-surface" htmlFor="password">Password</label>
                <div className="relative">
                  <input
                    id="password" type={showPass ? "text" : "password"} autoComplete="current-password"
                    className="input-field pr-11" placeholder="Masukkan Password Anda"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                  />
                  <button
                    type="button" onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-tertiary hover:text-on-surface"
                    aria-label="Tampilkan password"
                  >
                    <Icon name={showPass ? "visibility_off" : "visibility"} />
                  </button>
                </div>
              </div>

              <button type="submit" className="btn-primary h-11 w-full mt-space-xs" disabled={loading}>
                {loading ? "Memproses..." : "Masuk"}
              </button>
            </form>

            <p className="mt-space-lg text-center text-label-sm text-tertiary">
              © {new Date().getFullYear()} POS Lalapan
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}