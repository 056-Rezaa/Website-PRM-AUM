import { useCallback, useEffect, useState } from "react";
import { User } from "lucide-react";
import { ErrorState, LoadingState } from "../components/StateBox";
import { apiFetch } from "../lib/api";
import { usePageMeta } from "../lib/usePageMeta";
import type { Pengurus, Profil } from "../types";

export function ProfilPage() {
  usePageMeta("Profil & Pengurus", "Tentang, sejarah, visi, misi, dan susunan pengurus Masjid Al Mujahidin Ketaon.");

  const [profil, setProfil] = useState<Profil | null>(null);
  const [pengurus, setPengurus] = useState<Pengurus[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [p, pg] = await Promise.all([
        apiFetch<Profil>("/api/profil/"),
        apiFetch<Pengurus[]>("/api/pengurus/"),
      ]);
      setProfil(p);
      setPengurus(pg);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat profil.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <LoadingState text="Memuat profil dan susunan pengurus..." />
      </div>
    );
  }

  if (error || !profil) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <ErrorState message={error || "Profil tidak tersedia."} onRetry={loadData} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-12 px-4 py-10 sm:px-6">
      <div className="border-b border-slate-200 pb-6">
        <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
          {profil.jenis} • {profil.organisasi_induk}
        </span>
        <h1 className="mt-2 text-3xl font-extrabold text-slate-900">{profil.nama}</h1>
        <p className="mt-2 text-slate-600">{profil.tagline}</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="text-xl font-bold text-emerald-950">Tentang Kami</h2>
          <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-700">
            {profil.tentang}
          </p>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="text-xl font-bold text-emerald-950">Sejarah &amp; Pembangunan</h2>
          <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-700">
            {profil.sejarah}
          </p>
        </section>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <section className="rounded-2xl border border-emerald-900/15 bg-emerald-50/70 p-6">
          <h2 className="text-xl font-bold text-emerald-950">Visi</h2>
          <p className="mt-3 text-sm leading-relaxed text-emerald-950">{profil.visi}</p>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="text-xl font-bold text-emerald-950">Misi</h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-slate-700">
            {profil.misi_list.map((misi, index) => (
              <li key={index}>{misi}</li>
            ))}
          </ol>
        </section>
      </div>

      <section>
        <h2 className="text-2xl font-bold text-slate-900">Susunan Pengurus &amp; Panitia</h2>
        <p className="mt-1 text-sm text-slate-600">
          Pengurus Masjid &amp; Panitia Pembangunan Masjid Al Mujahidin Ketaon.
        </p>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {pengurus.map((item) => (
            <div
              key={item.id}
              className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              {item.foto ? (
                <img
                  src={item.foto}
                  alt={item.nama}
                  className="h-14 w-14 shrink-0 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-800">
                  <User className="h-6 w-6" />
                </div>
              )}
              <div>
                <h3 className="font-bold text-slate-900">{item.nama}</h3>
                <p className="text-sm font-medium text-emerald-700">{item.jabatan}</p>
                <p className="text-xs text-slate-500">Periode {item.periode}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
