import { Link } from "react-router-dom";
import { Home } from "lucide-react";
import { usePageMeta } from "../lib/usePageMeta";

export function NotFoundPage() {
  usePageMeta("Halaman Tidak Ditemukan (404)");

  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <div className="text-6xl font-black text-emerald-800">404</div>
      <h1 className="mt-4 text-2xl font-bold text-slate-900">Halaman Tidak Ditemukan</h1>
      <p className="mt-2 text-sm text-slate-600">
        Maaf, halaman atau konten yang Anda cari tidak tersedia atau telah dipindahkan.
      </p>
      <Link
        to="/"
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900"
      >
        <Home className="h-4 w-4" />
        Kembali ke Beranda
      </Link>
    </div>
  );
}
