import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Calendar, MapPin, Newspaper } from "lucide-react";
import { JadwalAdzanWidget } from "../components/JadwalAdzanWidget";
import { ErrorState, LoadingState } from "../components/StateBox";
import { apiFetch, formatTanggalIndonesia } from "../lib/api";
import { usePageMeta } from "../lib/usePageMeta";
import type { Agenda, Berita, Layanan, PaginatedResponse, Profil } from "../types";

export function BerandaPage() {
  usePageMeta(
    "Beranda",
    "Beranda website Masjid Al Mujahidin Ketaon, Banyudono, Boyolali — Jadwal Adzan, Program, Berita, dan Agenda."
  );

  const [profil, setProfil] = useState<Profil | null>(null);
  const [layanan, setLayanan] = useState<Layanan[]>([]);
  const [berita, setBerita] = useState<Berita[]>([]);
  const [agenda, setAgenda] = useState<Agenda[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [p, l, b, a] = await Promise.all([
        apiFetch<Profil>("/api/profil/"),
        apiFetch<Layanan[]>("/api/layanan/"),
        apiFetch<PaginatedResponse<Berita>>("/api/berita/?page=1"),
        apiFetch<Agenda[]>("/api/agenda/?waktu=akan-datang"),
      ]);
      setProfil(p);
      setLayanan(l.slice(0, 3));
      setBerita(b.results.slice(0, 3));
      setAgenda(a.slice(0, 3));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat data beranda.");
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
        <LoadingState text="Memuat beranda Masjid Al Mujahidin..." />
      </div>
    );
  }

  if (error || !profil) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <ErrorState message={error || "Profil tidak ditemukan."} onRetry={loadData} />
      </div>
    );
  }

  return (
    <div className="space-y-12">
      {/* Hero */}
      <section className="relative overflow-hidden bg-emerald-950 text-white">
        {profil.gambar_utama && (
          <img
            src={profil.gambar_utama}
            alt={profil.nama}
            className="absolute inset-0 h-full w-full object-cover opacity-35"
          />
        )}
        <div className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <span className="inline-block rounded-full bg-amber-400/20 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-amber-300">
            {profil.jenis} • {profil.organisasi_induk}
          </span>
          <h1 className="mt-4 max-w-3xl text-3xl font-extrabold tracking-tight sm:text-5xl">
            {profil.nama}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-emerald-100 sm:text-lg">
            {profil.tagline}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/profil"
              className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-sm font-semibold text-emerald-950 shadow-sm transition hover:bg-amber-300"
            >
              Profil Masjid
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/kontak"
              className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-xs transition hover:bg-white/20"
            >
              Hubungi Sekretariat
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-14 px-4 sm:px-6">
        {/* Jadwal Adzan */}
        <JadwalAdzanWidget />

        {/* Tiga Angka Penting */}
        <section aria-label="Angka Penting">
          <div className="grid gap-4 sm:grid-cols-3">
            {profil.angka_penting.map((item, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-emerald-900/10 bg-white p-6 text-center shadow-xs"
              >
                <div className="text-3xl font-extrabold text-emerald-800">{item.nilai}</div>
                <div className="mt-1 text-sm font-medium text-slate-600">{item.label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* 3 Layanan / Program */}
        <section>
          <div className="flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Layanan &amp; Program Utama</h2>
              <p className="mt-1 text-sm text-slate-600">
                Program dakwah, pendidikan, dan pemberdayaan umat di Desa Ketaon.
              </p>
            </div>
            <Link
              to="/layanan"
              className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-800 hover:text-emerald-950"
            >
              Semua Layanan
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {layanan.map((item) => (
              <Link
                key={item.id}
                to={`/layanan/${item.slug}`}
                className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition hover:-translate-y-0.5 hover:shadow-md"
              >
                {item.gambar && (
                  <img
                    src={item.gambar}
                    alt={item.nama}
                    className="h-44 w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                )}
                <div className="p-5">
                  <h3 className="font-bold text-slate-900 group-hover:text-emerald-800">
                    {item.nama}
                  </h3>
                  <p className="mt-2 line-clamp-3 text-sm text-slate-600">{item.ringkasan}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* 3 Berita Terbaru */}
        <section>
          <div className="flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Berita &amp; Pengumuman Terbaru</h2>
              <p className="mt-1 text-sm text-slate-600">
                Informasi kegiatan, kajian, dan perkembangan pembangunan masjid.
              </p>
            </div>
            <Link
              to="/berita"
              className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-800 hover:text-emerald-950"
            >
              Semua Berita
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {berita.map((b) => (
              <Link
                key={b.id}
                to={`/berita/${b.slug}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition hover:-translate-y-0.5 hover:shadow-md"
              >
                {b.gambar_sampul ? (
                  <img
                    src={b.gambar_sampul}
                    alt={b.judul}
                    className="h-44 w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-44 items-center justify-center bg-emerald-50 text-emerald-700">
                    <Newspaper className="h-10 w-10" />
                  </div>
                )}
                <div className="flex flex-1 flex-col p-5">
                  <span className="text-xs font-medium text-emerald-700">
                    {formatTanggalIndonesia(b.tanggal_terbit)}
                  </span>
                  <h3 className="mt-1.5 font-bold text-slate-900 group-hover:text-emerald-800">
                    {b.judul}
                  </h3>
                  <p className="mt-2 line-clamp-3 text-sm text-slate-600">{b.ringkasan}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* 3 Agenda Mendatang */}
        <section>
          <div className="flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Agenda Mendatang</h2>
              <p className="mt-1 text-sm text-slate-600">
                Jadwal kegiatan terdekat Masjid Al Mujahidin Ketaon.
              </p>
            </div>
            <Link
              to="/agenda"
              className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-800 hover:text-emerald-950"
            >
              Lihat Semua Agenda
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {agenda.length === 0 ? (
              <p className="text-sm text-slate-500">Belum ada agenda mendatang.</p>
            ) : (
              agenda.map((ag) => (
                <div
                  key={ag.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                >
                  <div className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800">
                    <Calendar className="h-3.5 w-3.5" />
                    {formatTanggalIndonesia(ag.waktu_mulai, true)} WIB
                  </div>
                  <h3 className="mt-3 font-bold text-slate-900">{ag.nama_kegiatan}</h3>
                  <p className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-600">
                    <MapPin className="h-3.5 w-3.5 text-emerald-700" />
                    {ag.tempat}
                  </p>
                  {ag.keterangan && (
                    <p className="mt-2 text-sm text-slate-600">{ag.keterangan}</p>
                  )}
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
