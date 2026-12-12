import { useEffect, useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { ExternalLink, Mail, MapPin, Menu, Phone, ShieldCheck, X } from "lucide-react";
import { apiFetch, getAccessToken } from "../lib/api";
import type { Profil, TautanTerkait } from "../types";

const NAV_ITEMS = [
  { to: "/", label: "Beranda" },
  { to: "/profil", label: "Profil" },
  { to: "/layanan", label: "Layanan" },
  { to: "/berita", label: "Berita" },
  { to: "/agenda", label: "Agenda" },
  { to: "/kontak", label: "Kontak" },
];

export function Layout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [profil, setProfil] = useState<Profil | null>(null);
  const [tautan, setTautan] = useState<TautanTerkait[]>([]);
  const isLoggedIn = Boolean(getAccessToken());

  useEffect(() => {
    apiFetch<Profil>("/api/profil/").then(setProfil).catch(() => {});
    apiFetch<TautanTerkait[]>("/api/tautan/").then(setTautan).catch(() => {});
  }, []);

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-emerald-900/10 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <Link to="/" className="flex items-center gap-3">
            <img
              src="/muhammadiyah.svg"
              alt="Logo Muhammadiyah"
              className="h-10 w-10 object-contain"
            />
            <div>
              <div className="text-base font-bold leading-tight text-emerald-950">
                {profil?.nama_singkat || "Masjid Al Mujahidin"}
              </div>
              <div className="text-xs font-medium text-emerald-700">
                {profil?.organisasi_induk || "Ketaon • Banyudono • Boyolali"}
              </div>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Navigasi Utama">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2 text-sm font-medium transition ${
                    isActive
                      ? "bg-emerald-50 text-emerald-800"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <Link
              to={isLoggedIn ? "/kelola" : "/masuk"}
              className="ml-2 inline-flex items-center gap-1.5 rounded-lg bg-emerald-800 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-emerald-900"
            >
              <ShieldCheck className="h-4 w-4" />
              {isLoggedIn ? "Kelola" : "Masuk"}
            </Link>
          </nav>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 md:hidden"
            aria-label="Toggle Menu"
          >
            {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {menuOpen && (
          <nav className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
            <div className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === "/"}
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) =>
                    `rounded-lg px-3 py-2 text-sm font-medium ${
                      isActive ? "bg-emerald-50 text-emerald-800" : "text-slate-700"
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <Link
                to={isLoggedIn ? "/kelola" : "/masuk"}
                onClick={() => setMenuOpen(false)}
                className="mt-2 inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-800 px-3 py-2 text-sm font-medium text-white"
              >
                <ShieldCheck className="h-4 w-4" />
                {isLoggedIn ? "Dashboard Kelola" : "Masuk Pengurus"}
              </Link>
            </div>
          </nav>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="mt-16 border-t border-emerald-950/10 bg-slate-900 text-slate-300">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-3">
              <img
                src="/muhammadiyah.svg"
                alt="Logo Muhammadiyah"
                className="h-10 w-10 rounded-full bg-white p-1 object-contain"
              />
              <div>
                <h3 className="font-bold text-white">
                  {profil?.nama || "Masjid Al Mujahidin Ketaon"}
                </h3>
                <p className="text-xs text-emerald-400">
                  {profil?.organisasi_induk || "PCM Banyudono / PDM Boyolali"}
                </p>
              </div>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-slate-400">
              {profil?.tagline ||
                "Pusat Ibadah, Dakwah, Pendidikan Al-Qur'an, dan Pemberdayaan Umat Desa Ketaon."}
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white">
              Kontak Sekretariat
            </h4>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-400">
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>
                  {profil?.alamat ||
                    "Desa Ketaon, Kecamatan Banyudono, Kabupaten Boyolali, Jawa Tengah 57373"}
                </span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0 text-emerald-400" />
                <span>{profil?.telepon || "08161351040"}</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-emerald-400" />
                <span>{profil?.email || "Masjidalmujahidinketaon@gmail.com"}</span>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white">
              Tautan Terkait
            </h4>
            <ul className="mt-3 space-y-2 text-sm">
              {tautan.length > 0 ? (
                tautan.map((t) => (
                  <li key={t.id}>
                    <a
                      href={t.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-slate-300 hover:text-emerald-400"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      {t.nama}
                    </a>
                  </li>
                ))
              ) : (
                <li>
                  <a
                    href="https://muhammadiyah.or.id"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-slate-300 hover:text-emerald-400"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    PP Muhammadiyah
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800 bg-slate-950/70">
          <div className="mx-auto max-w-6xl space-y-1 px-4 py-4 text-center text-xs text-slate-400 sm:px-6">
            <p className="font-medium text-slate-300">
              Website ini dibuat untuk tugas kuliah Pemrograman Web berbasis Framework (TIF1336),
              bukan website resmi Masjid Al Mujahidin Ketaon.
            </p>
            <p>
              Logo Muhammadiyah: K. H. Siradj Dahlan, vektor oleh Hibensis, via Wikimedia Commons,
              lisensi CC BY-SA 4.0. Foto &amp; data bersumber dari{" "}
              <a
                href="https://masjidalmujahidinketaon.com"
                target="_blank"
                rel="noreferrer"
                className="underline hover:text-emerald-400"
              >
                masjidalmujahidinketaon.com
              </a>
              .
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
