import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Calendar } from "lucide-react";
import { ErrorState, LoadingState } from "../components/StateBox";
import { ApiError, apiFetch, formatTanggalIndonesia } from "../lib/api";
import { usePageMeta } from "../lib/usePageMeta";
import type { Berita, PaginatedResponse } from "../types";
import { NotFoundPage } from "./NotFoundPage";

export function BeritaDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [item, setItem] = useState<Berita | null>(null);
  const [lainnya, setLainnya] = useState<Berita[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);

  usePageMeta(item?.judul || "Detail Berita", item?.ringkasan);

  const loadData = useCallback(async () => {
    if (!slug) return;
    setLoading(true);
    setNotFound(false);
    setError(null);
    try {
      const [detail, list] = await Promise.all([
        apiFetch<Berita>(`/api/berita/${slug}/`),
        apiFetch<PaginatedResponse<Berita>>("/api/berita/?page=1"),
      ]);
      setItem(detail);
      setLainnya(list.results.filter((b) => b.slug !== slug).slice(0, 3));
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) {
        setNotFound(true);
      } else {
        setError(err instanceof Error ? err.message : "Gagal memuat berita.");
      }
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (notFound) return <NotFoundPage />;
  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <LoadingState text="Memuat detail berita..." />
      </div>
    );
  }
  if (error || !item) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <ErrorState message={error || "Berita tidak ditemukan."} onRetry={loadData} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <Link
        to="/berita"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-800 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Daftar Berita
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-3">
        <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs lg:col-span-2">
          {item.gambar_sampul && (
            <img
              src={item.gambar_sampul}
              alt={item.judul}
              className="max-h-96 w-full object-cover"
            />
          )}
          <div className="p-6 sm:p-8">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
              <Calendar className="h-4 w-4" />
              {formatTanggalIndonesia(item.tanggal_terbit)}
            </div>
            <h1 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
              {item.judul}
            </h1>
            <p className="mt-3 text-base font-medium text-slate-600">{item.ringkasan}</p>
            <div className="mt-6 whitespace-pre-line text-sm leading-relaxed text-slate-700">
              {item.isi}
            </div>
          </div>
        </article>

        <aside className="space-y-4">
          <h2 className="text-lg font-bold text-slate-900">Berita Lainnya</h2>
          {lainnya.map((b) => (
            <Link
              key={b.id}
              to={`/berita/${b.slug}`}
              className="block rounded-xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-emerald-700/40"
            >
              <span className="text-xs text-emerald-700">
                {formatTanggalIndonesia(b.tanggal_terbit)}
              </span>
              <h3 className="mt-1 font-semibold text-slate-900">{b.judul}</h3>
            </Link>
          ))}
        </aside>
      </div>
    </div>
  );
}
