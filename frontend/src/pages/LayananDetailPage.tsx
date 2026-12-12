import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { ErrorState, LoadingState } from "../components/StateBox";
import { ApiError, apiFetch } from "../lib/api";
import { usePageMeta } from "../lib/usePageMeta";
import type { Layanan } from "../types";
import { NotFoundPage } from "./NotFoundPage";

export function LayananDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [item, setItem] = useState<Layanan | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);

  usePageMeta(item?.nama || "Detail Layanan", item?.ringkasan);

  const loadData = useCallback(async () => {
    if (!slug) return;
    setLoading(true);
    setError(null);
    setNotFound(false);
    try {
      const data = await apiFetch<Layanan>(`/api/layanan/${slug}/`);
      setItem(data);
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) {
        setNotFound(true);
      } else {
        setError(err instanceof Error ? err.message : "Gagal memuat detail layanan.");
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
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <LoadingState text="Memuat detail layanan..." />
      </div>
    );
  }
  if (error || !item) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <ErrorState message={error || "Layanan tidak ditemukan."} onRetry={loadData} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <Link
        to="/layanan"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-800 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Daftar Layanan
      </Link>

      <article className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        {item.gambar && (
          <img src={item.gambar} alt={item.nama} className="h-72 w-full object-cover" />
        )}
        <div className="p-6 sm:p-8">
          <h1 className="text-3xl font-extrabold text-slate-900">{item.nama}</h1>
          <p className="mt-3 text-base font-medium text-emerald-800">{item.ringkasan}</p>
          <div className="mt-6 whitespace-pre-line text-sm leading-relaxed text-slate-700">
            {item.deskripsi}
          </div>
        </div>
      </article>
    </div>
  );
}
