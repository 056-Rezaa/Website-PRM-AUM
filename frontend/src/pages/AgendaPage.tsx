import { useCallback, useEffect, useState } from "react";
import { Calendar, CheckCircle2, MapPin } from "lucide-react";
import { ErrorState, LoadingState } from "../components/StateBox";
import { apiFetch, formatTanggalIndonesia } from "../lib/api";
import { usePageMeta } from "../lib/usePageMeta";
import type { Agenda } from "../types";

export function AgendaPage() {
  usePageMeta("Agenda Kegiatan", "Jadwal agenda akan datang dan yang sudah terlaksana di Masjid Al Mujahidin Ketaon.");

  const [akanDatang, setAkanDatang] = useState<Agenda[]>([]);
  const [selesai, setSelesai] = useState<Agenda[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [upcoming, past] = await Promise.all([
        apiFetch<Agenda[]>("/api/agenda/?waktu=akan-datang"),
        apiFetch<Agenda[]>("/api/agenda/?waktu=selesai"),
      ]);
      setAkanDatang(upcoming);
      setSelesai(past);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat agenda.");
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
        <h1 className="text-3xl font-extrabold text-slate-900">Agenda Kegiatan</h1>
        <p className="mt-2 text-slate-600">
          Jadwal kegiatan Masjid Al Mujahidin Ketaon yang akan datang dan telah terlaksana.
        </p>
      </div>

      <div className="mt-8">
        {loading ? (
          <LoadingState text="Memuat agenda kegiatan..." />
        ) : error ? (
          <ErrorState message={error} onRetry={loadData} />
        ) : (
          <div className="space-y-12">
            <section>
              <h2 className="flex items-center gap-2 text-xl font-bold text-emerald-950">
                <Calendar className="h-5 w-5 text-emerald-700" />
                Agenda Akan Datang
              </h2>
              {akanDatang.length === 0 ? (
                <p className="mt-4 text-sm text-slate-500">Belum ada agenda mendatang.</p>
              ) : (
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  {akanDatang.map((ag) => (
                    <div
                      key={ag.id}
                      className="rounded-2xl border border-emerald-900/15 bg-white p-5 shadow-xs"
                    >
                      <span className="inline-block rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800">
                        {formatTanggalIndonesia(ag.waktu_mulai, true)} WIB
                      </span>
                      <h3 className="mt-3 text-lg font-bold text-slate-900">
                        {ag.nama_kegiatan}
                      </h3>
                      <p className="mt-1.5 flex items-center gap-1.5 text-sm text-slate-600">
                        <MapPin className="h-4 w-4 text-emerald-700" />
                        {ag.tempat}
                      </p>
                      {ag.keterangan && (
                        <p className="mt-2 text-sm text-slate-600">{ag.keterangan}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section>
              <h2 className="flex items-center gap-2 text-xl font-bold text-slate-800">
                <CheckCircle2 className="h-5 w-5 text-slate-500" />
                Agenda Sudah Terlaksana
              </h2>
              {selesai.length === 0 ? (
                <p className="mt-4 text-sm text-slate-500">Belum ada arsip agenda selesai.</p>
              ) : (
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  {selesai.map((ag) => (
                    <div
                      key={ag.id}
                      className="rounded-2xl border border-slate-200 bg-slate-50 p-5"
                    >
                      <span className="inline-block rounded-lg bg-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700">
                        {formatTanggalIndonesia(ag.waktu_mulai, true)} WIB
                      </span>
                      <h3 className="mt-3 text-lg font-bold text-slate-800">
                        {ag.nama_kegiatan}
                      </h3>
                      <p className="mt-1.5 flex items-center gap-1.5 text-sm text-slate-600">
                        <MapPin className="h-4 w-4 text-slate-500" />
                        {ag.tempat}
                      </p>
                      {ag.keterangan && (
                        <p className="mt-2 text-sm text-slate-600">{ag.keterangan}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
