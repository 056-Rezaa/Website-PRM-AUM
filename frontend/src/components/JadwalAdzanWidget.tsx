import { useEffect, useMemo, useState } from "react";
import { Clock, MapPin } from "lucide-react";
import { apiFetch } from "../lib/api";
import type { JadwalAdzanResponse } from "../types";

const PRAYER_ORDER: Array<{ key: keyof JadwalAdzanResponse["jadwal"]; label: string; isWajib: boolean }> = [
  { key: "Imsak", label: "Imsak", isWajib: false },
  { key: "Subuh", label: "Subuh", isWajib: true },
  { key: "Terbit", label: "Terbit", isWajib: false },
  { key: "Dzuhur", label: "Dzuhur", isWajib: true },
  { key: "Ashar", label: "Ashar", isWajib: true },
  { key: "Maghrib", label: "Maghrib", isWajib: true },
  { key: "Isya", label: "Isya", isWajib: true },
];

function getNextPrayer(jadwal: JadwalAdzanResponse["jadwal"], now: Date) {
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const currentSeconds = currentMinutes * 60 + now.getSeconds();
  const wajib = PRAYER_ORDER.filter((p) => p.isWajib);

  for (const p of wajib) {
    const [hh, mm] = jadwal[p.key].split(":").map(Number);
    if (Number.isNaN(hh) || Number.isNaN(mm)) continue;
    const targetSeconds = (hh * 60 + mm) * 60;
    if (targetSeconds > currentSeconds) {
      const diff = targetSeconds - currentSeconds;
      const hrs = Math.floor(diff / 3600);
      const mins = Math.floor((diff % 3600) / 60);
      const secs = diff % 60;
      return {
        key: p.key,
        label: p.label,
        time: jadwal[p.key],
        countdown: `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`,
      };
    }
  }

  // After Isya -> next is Subuh tomorrow
  const [hh, mm] = jadwal.Subuh.split(":").map(Number);
  const targetSeconds = (hh * 60 + mm + 24 * 60) * 60;
  const diff = targetSeconds - currentSeconds;
  const hrs = Math.floor(diff / 3600);
  const mins = Math.floor((diff % 3600) / 60);
  const secs = diff % 60;
  return {
    key: "Subuh" as const,
    label: "Subuh",
    time: jadwal.Subuh,
    countdown: `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`,
  };
}

export function JadwalAdzanWidget() {
  const [data, setData] = useState<JadwalAdzanResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let active = true;
    apiFetch<JadwalAdzanResponse>("/api/jadwal-adzan/")
      .then((res) => {
        if (active) {
          setData(res);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Gagal memuat jadwal adzan.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const nextPrayer = useMemo(() => {
    if (!data) return null;
    return getNextPrayer(data.jadwal, now);
  }, [data, now]);

  if (loading) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-950/95 p-6 text-white shadow-lg">
        <p className="text-sm text-emerald-200">Memuat jadwal adzan Banyudono, Boyolali...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
        Jadwal adzan belum dapat dimuat ({error}).
      </div>
    );
  }

  return (
    <section
      aria-label="Jadwal Adzan dan Waktu Shalat"
      className="rounded-2xl border border-emerald-800/30 bg-linear-to-br from-emerald-900 via-emerald-950 to-slate-900 p-6 text-white shadow-xl"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-800/70 px-3 py-1 text-xs font-medium text-emerald-100">
            <MapPin className="h-3.5 w-3.5 text-amber-400" />
            {data.lokasi}
          </div>
          <h2 className="mt-2 text-lg font-bold tracking-tight sm:text-xl">
            Jadwal Adzan & Waktu Shalat Hari Ini
          </h2>
          <p className="text-xs text-emerald-200/90">
            {new Intl.DateTimeFormat("id-ID", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            }).format(now)}
            {data.tanggal_hijriah ? ` • ${data.tanggal_hijriah}` : ""}
          </p>
        </div>

        {nextPrayer && (
          <div className="rounded-xl border border-amber-400/30 bg-emerald-900/60 px-4 py-2.5 text-left sm:text-right">
            <div className="flex items-center gap-1.5 text-xs text-amber-300 sm:justify-end">
              <Clock className="h-3.5 w-3.5" />
              Menuju Adzan {nextPrayer.label} ({nextPrayer.time} WIB)
            </div>
            <div className="mt-0.5 font-mono text-2xl font-bold tracking-wider text-white">
              {nextPrayer.countdown}
            </div>
          </div>
        )}
      </div>

      <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-7">
        {PRAYER_ORDER.map((item) => {
          const isNext = nextPrayer?.key === item.key;
          return (
            <div
              key={item.key}
              className={`rounded-xl border px-3 py-3 text-center transition ${
                isNext
                  ? "border-amber-400 bg-amber-400/15 shadow-md"
                  : "border-white/10 bg-white/5"
              }`}
            >
              <div className="text-xs font-medium uppercase tracking-wider text-emerald-200">
                {item.label}
              </div>
              <div className="mt-1 font-mono text-lg font-bold text-white">
                {data.jadwal[item.key]}
              </div>
              <div className="text-[11px] text-emerald-300/80">WIB</div>
            </div>
          );
        })}
      </div>

      <p className="mt-3 text-[11px] text-emerald-300/80">
        Sumber: {data.sumber} • Zona waktu {data.zona_waktu}
      </p>
    </section>
  );
}
