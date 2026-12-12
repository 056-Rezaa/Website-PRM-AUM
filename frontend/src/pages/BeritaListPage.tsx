import { FormEvent, useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ChevronLeft, ChevronRight, Newspaper, Search } from "lucide-react";
import { ErrorState, LoadingState } from "../components/StateBox";
import { apiFetch, formatTanggalIndonesia } from "../lib/api";
import { usePageMeta } from "../lib/usePageMeta";
import type { Berita, PaginatedResponse } from "../types";

export function BeritaListPage() {
  usePageMeta("Berita & Pengumuman", "Berita dan pengumuman terbaru dari Masjid Al Mujahidin Ketaon.");

  const [searchParams, setSearchParams] = useSearchParams();
  const page = Math.max(1, Number(searchParams.get("page") || "1") || 1);
  const query = searchParams.get("q") || "";

  const [inputQuery, setInputQuery] = useState(query);
  const [data, setData] = useState<PaginatedResponse<Berita> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setInputQuery(query);
  }, [query]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ page: String(page) });
      if (query.trim()) params.set("search", query.trim());
      const res = await apiFetch<PaginatedResponse<Berita>>(`/api/berita/?${params.toString()}`);
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat berita.");
    } finally {
      setLoading(false);
    }
  }, [page, query]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const next = new URLSearchParams();
    next.set("page", "1");
    if (inputQuery.trim()) next.set("q", inputQuery.trim());
    setSearchParams(next);
  };

  const goToPage = (targetPage: number) => {
    const next = new URLSearchParams();
    next.set("page", String(targetPage));
    if (query.trim()) next.set("q", query.trim());
    setSearchParams(next);
  };

  const totalPages = data ? Math.max(1, Math.ceil(data.count / 6)) : 1;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">Berita &amp; Pengumuman</h1>
          <p className="mt-2 text-slate-600">
            Kabar terbaru kegiatan dakwah, TPA, kajian, dan pembangunan masjid.
          </p>
        </div>

        <form onSubmit={handleSearch} className="flex w-full max-w-sm gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={inputQuery}
              onChange={(e) => setInputQuery(e.target.value)}
              placeholder="Cari berita atau kajian..."
              className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-3 pl-9 text-sm focus:border-emerald-700 focus:outline-hidden"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900"
          >
            Cari
          </button>
        </form>
      </div>

      <div className="mt-8">
        {loading ? (
          <LoadingState text="Memuat daftar berita..." />
        ) : error || !data ? (
          <ErrorState message={error || "Gagal memuat berita."} onRetry={loadData} />
        ) : data.results.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-500">
            Tidak ada berita yang cocok dengan pencarian &ldquo;{query}&rdquo;.
          </div>
        ) : (
          <>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {data.results.map((b) => (
                <Link
                  key={b.id}
                  to={`/berita/${b.slug}`}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  {b.gambar_sampul ? (
                    <img
                      src={b.gambar_sampul}
                      alt={b.judul}
                      className="h-48 w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-48 items-center justify-center bg-emerald-50 text-emerald-700">
                      <Newspaper className="h-10 w-10" />
                    </div>
                  )}
                  <div className="flex flex-1 flex-col p-5">
                    <span className="text-xs font-medium text-emerald-700">
                      {formatTanggalIndonesia(b.tanggal_terbit)}
                    </span>
                    <h2 className="mt-1.5 font-bold text-slate-900 group-hover:text-emerald-800">
                      {b.judul}
                    </h2>
                    <p className="mt-2 line-clamp-3 text-sm text-slate-600">{b.ringkasan}</p>
                  </div>
                </Link>
              ))}
            </div>

            {totalPages > 1 && (
              <div className="mt-10 flex items-center justify-center gap-2">
                <button
                  type="button"
                  disabled={!data.previous}
                  onClick={() => goToPage(page - 1)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Sebelumnya
                </button>
                <span className="px-3 text-sm font-medium text-slate-600">
                  Halaman {page} dari {totalPages}
                </span>
                <button
                  type="button"
                  disabled={!data.next}
                  onClick={() => goToPage(page + 1)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 disabled:opacity-40"
                >
                  Berikutnya
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
