import { FormEvent, useEffect, useState } from "react";
import { CheckCircle2, Clock, Landmark, Mail, MapPin, Phone, Send } from "lucide-react";
import { ApiError, apiFetch } from "../lib/api";
import { usePageMeta } from "../lib/usePageMeta";
import type { Profil } from "../types";

export function KontakPage() {
  usePageMeta("Kontak & Layanan Jamaah", "Alamat, jam layanan, rekening ZIS, dan formulir pesan Masjid Al Mujahidin Ketaon.");

  const [profil, setProfil] = useState<Profil | null>(null);
  const [nama, setNama] = useState("");
  const [email, setEmail] = useState("");
  const [subjek, setSubjek] = useState("");
  const [pesan, setPesan] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  useEffect(() => {
    apiFetch<Profil>("/api/profil/").then(setProfil).catch(() => {});
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSuccessMsg(null);
    setGeneralError(null);
    setFieldErrors({});

    try {
      await apiFetch("/api/pesan/", {
        method: "POST",
        body: JSON.stringify({ nama, email, subjek, pesan }),
      });
      setNama("");
      setEmail("");
      setSubjek("");
      setPesan("");
      setSuccessMsg("Alhamdulillah, pesan Anda berhasil dikirim kepada pengurus DKM.");
    } catch (err) {
      if (err instanceof ApiError && err.status === 400) {
        const errs: Record<string, string[]> = {};
        for (const [k, v] of Object.entries(err.data)) {
          if (Array.isArray(v)) errs[k] = v.map(String);
        }
        setFieldErrors(errs);
      } else if (err instanceof ApiError && err.status === 429) {
        setGeneralError("Terlalu banyak pengiriman pesan. Silakan coba beberapa saat lagi.");
      } else {
        setGeneralError(err instanceof Error ? err.message : "Gagal mengirim pesan.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="border-b border-slate-200 pb-6">
        <h1 className="text-3xl font-extrabold text-slate-900">Kontak &amp; Sekretariat</h1>
        <p className="mt-2 text-slate-600">
          Hubungi pengurus DKM Masjid Al Mujahidin Ketaon untuk informasi kajian, TPA, maupun ZIS.
        </p>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="text-lg font-bold text-slate-900">Informasi Sekretariat</h2>
            <ul className="mt-4 space-y-3 text-sm text-slate-700">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
                <span>
                  {profil?.alamat ||
                    "Desa Ketaon, Kecamatan Banyudono, Kabupaten Boyolali, Jawa Tengah 57373"}
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-5 w-5 shrink-0 text-emerald-700" />
                <span>{profil?.telepon || "08161351040"} (Telepon / WhatsApp Resmi)</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-5 w-5 shrink-0 text-emerald-700" />
                <span>{profil?.email || "Masjidalmujahidinketaon@gmail.com"}</span>
              </li>
              <li className="flex items-start gap-3">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
                <span>
                  {profil?.jam_layanan ||
                    "Terbuka setiap hari 04.00 – 21.00 WIB"}
                </span>
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border border-emerald-900/15 bg-emerald-50/70 p-6">
            <h2 className="flex items-center gap-2 text-lg font-bold text-emerald-950">
              <Landmark className="h-5 w-5 text-emerald-800" />
              Rekening Resmi Infaq &amp; Pembangunan
            </h2>
            <p className="mt-2 text-sm text-emerald-900">
              <strong>Bank Jateng Syariah</strong>
              <br />
              No. Rekening: <span className="font-mono font-bold">5022133277</span>
              <br />
              a.n. <strong>MASJID MUJAHIDIN KETAON TENGAH</strong>
            </p>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
            <iframe
              title="Peta Lokasi Desa Ketaon Banyudono Boyolali"
              src="https://www.openstreetmap.org/export/embed.html?bbox=110.665%2C-7.555%2C110.695%2C-7.530&layer=mapnik&marker=-7.5425%2C110.6789"
              className="h-60 w-full border-0"
              loading="lazy"
            />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
          <h2 className="text-xl font-bold text-slate-900">Kirim Pesan ke Pengurus</h2>
          <p className="mt-1 text-sm text-slate-600">
            Sampaikan pertanyaan, saran, atau konfirmasi infaq Anda melalui formulir berikut.
          </p>

          {successMsg && (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-700" />
              <span>{successMsg}</span>
            </div>
          )}

          {generalError && (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {generalError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            <div>
              <label htmlFor="nama" className="block text-sm font-medium text-slate-700">
                Nama Lengkap
              </label>
              <input
                id="nama"
                type="text"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                required
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-700 focus:outline-hidden"
                placeholder="Contoh: Ahmad Fauzi"
              />
              {fieldErrors.nama && (
                <p className="mt-1 text-xs text-red-600">{fieldErrors.nama.join(" ")}</p>
              )}
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-700">
                Alamat Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-700 focus:outline-hidden"
                placeholder="nama@contoh.com"
              />
              {fieldErrors.email && (
                <p className="mt-1 text-xs text-red-600">{fieldErrors.email.join(" ")}</p>
              )}
            </div>

            <div>
              <label htmlFor="subjek" className="block text-sm font-medium text-slate-700">
                Subjek
              </label>
              <input
                id="subjek"
                type="text"
                value={subjek}
                onChange={(e) => setSubjek(e.target.value)}
                required
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-700 focus:outline-hidden"
                placeholder="Contoh: Pendaftaran Santri TPA"
              />
              {fieldErrors.subjek && (
                <p className="mt-1 text-xs text-red-600">{fieldErrors.subjek.join(" ")}</p>
              )}
            </div>

            <div>
              <label htmlFor="pesan" className="block text-sm font-medium text-slate-700">
                Pesan (minimal 20 karakter)
              </label>
              <textarea
                id="pesan"
                rows={4}
                value={pesan}
                onChange={(e) => setPesan(e.target.value)}
                required
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-emerald-700 focus:outline-hidden"
                placeholder="Tuliskan pesan atau pertanyaan Anda secara jelas..."
              />
              {fieldErrors.pesan && (
                <p className="mt-1 text-xs text-red-600">{fieldErrors.pesan.join(" ")}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-800 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-900 disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              {submitting ? "Mengirim..." : "Kirim Pesan"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
