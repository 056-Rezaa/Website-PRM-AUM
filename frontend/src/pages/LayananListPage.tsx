import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { ErrorState, LoadingState } from "../components/StateBox";
import { apiFetch } from "../lib/api";
import { usePageMeta } from "../lib/usePageMeta";
import type { Layanan } from "../types";

export function LayananListPage() {
  usePageMeta("Layanan & Program", "Daftar layanan ibadah, pendidikan, ZIS, dan program umat Masjid Al Mujahidin Ketaon.");

  const [items, setItems] = useState<Layanan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<Layanan[]>("/api/layanan/");
      setItems(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat daftar layanan.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="border-b border-slate-200 pb-6">
        <h1 className="text-3xl font-extrabold text-slate-900">Layanan &amp; Program</h1>
        <p className="mt-2 text-slate-600">
          Program dakwah, pendidikan Al-Qur&apos;an, ZIS, dan pemberdayaan umat di Masjid Al Mujahidin Ketaon.
        </p>
      </div>

      <div className="mt-8">
        {loading ? (
          <LoadingState text="Memuat layanan..." />
        ) : error ? (
          <ErrorState message={error} onRetry={loadData} />
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {items.map((item) => (
              <Link
                key={item.id}
                to={`/layanan/${item.slug}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition hover:-translate-y-0.5 hover:shadow-md"
              >
                {item.gambar && (
                  <img
                    src={item.gambar}
                    alt={item.nama}
                    className="h-52 w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                )}
                <div className="flex flex-1 flex-col p-6">
                  <h2 className="text-xl font-bold text-slate-900 group-hover:text-emerald-800">
                    {item.nama}
                  </h2>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
                    {item.ringkasan}
                  </p>
                  <div className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-800">
                    Selengkapnya
                    <ArrowRight className="h-4 w-4" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
