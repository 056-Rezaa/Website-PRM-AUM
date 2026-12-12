import { FormEvent, useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check, Edit3, LogOut, Mail, Newspaper, Plus, Trash2, X } from "lucide-react";
import { ErrorState, LoadingState } from "../components/StateBox";
import { ApiError, apiFetch, clearTokens, formatTanggalIndonesia, getAccessToken } from "../lib/api";
import { usePageMeta } from "../lib/usePageMeta";
import type { Berita, PesanMasuk } from "../types";

export function KelolaPage() {
  usePageMeta("Kelola Konten", "Dashboard pengurus untuk mengelola berita dan pesan masuk.");

  const navigate = useNavigate();
  const [tab, setTab] = useState<"berita" | "pesan">("berita");
  const [beritaList, setBeritaList] = useState<Berita[]>([]);
  const [pesanList, setPesanList] = useState<PesanMasuk[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Form state for create/edit berita
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [judul, setJudul] = useState("");
  const [ringkasan, setRingkasan] = useState("");
  const [isi, setIsi] = useState("");
  const [statusTerbit, setStatusTerbit] = useState<"draf" | "terbit">("terbit");
  const [gambarFile, setGambarFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    if (!getAccessToken()) {
      navigate("/masuk", { replace: true });
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const [bRes, pRes] = await Promise.all([
        apiFetch<Berita[]>("/api/kelola/berita/", {}, true),
        apiFetch<PesanMasuk[]>("/api/kelola/pesan/", {}, true),
      ]);
      setBeritaList(bRes);
      setPesanList(pRes);
    } catch (err) {
      if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
        clearTokens();
        navigate("/masuk", { replace: true });
        return;
      }
      setError(err instanceof Error ? err.message : "Gagal memuat data dashboard.");
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleLogout = () => {
    clearTokens();
    navigate("/masuk", { replace: true });
  };

  const openCreateForm = () => {
    setEditingId(null);
    setJudul("");
    setRingkasan("");
    setIsi("");
    setStatusTerbit("terbit");
    setGambarFile(null);
    setFormError(null);
    setShowForm(true);
  };

  const openEditForm = (item: Berita) => {
    setEditingId(item.id);
    setJudul(item.judul);
    setRingkasan(item.ringkasan);
    setIsi(item.isi);
    setStatusTerbit(item.status_terbit);
    setGambarFile(null);
    setFormError(null);
    setShowForm(true);
  };

  const handleSaveBerita = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFormError(null);

    const fd = new FormData();
    fd.append("judul", judul);
    fd.append("ringkasan", ringkasan);
    fd.append("isi", isi);
    fd.append("status_terbit", statusTerbit);
    if (gambarFile) {
      fd.append("gambar_sampul", gambarFile);
    }

    try {
      if (editingId) {
        await apiFetch(`/api/kelola/berita/${editingId}/`, { method: "PATCH", body: fd }, true);
      } else {
        await apiFetch("/api/kelola/berita/", { method: "POST", body: fd }, true);
      }
      setShowForm(false);
      await loadAll();
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        clearTokens();
        navigate("/masuk", { replace: true });
        return;
      }
      setFormError(err instanceof Error ? err.message : "Gagal menyimpan berita.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteBerita = async (id: number) => {
    if (!window.confirm("Yakin ingin menghapus berita ini?")) return;
    try {
      await apiFetch(`/api/kelola/berita/${id}/`, { method: "DELETE" }, true);
      setBeritaList((prev) => prev.filter((b) => b.id !== id));
    } catch (err) {
      alert(err instanceof Error ? err.message : "Gagal menghapus berita.");
    }
  };

  const handleTandaiDibaca = async (id: number) => {
    try {
      const updated = await apiFetch<PesanMasuk>(
        `/api/kelola/pesan/${id}/tandai-dibaca/`,
        { method: "POST" },
        true
      );
      setPesanList((prev) => prev.map((p) => (p.id === id ? updated : p)));
    } catch (err) {
      alert(err instanceof Error ? err.message : "Gagal menandai pesan.");
    }
  };

  const unreadCount = pesanList.filter((p) => !p.sudah_dibaca).length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">Dashboard Pengurus</h1>
          <p className="mt-1 text-sm text-slate-600">
            Kelola berita (terbit &amp; draf) serta pesan masuk dari masyarakat.
          </p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
        >
          <LogOut className="h-4 w-4" />
          Keluar
        </button>
      </div>

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTab("berita")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
            tab === "berita"
              ? "bg-emerald-800 text-white"
              : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          }`}
        >
          <Newspaper className="h-4 w-4" />
          Kelola Berita ({beritaList.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("pesan")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
            tab === "pesan"
              ? "bg-emerald-800 text-white"
              : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          }`}
        >
          <Mail className="h-4 w-4" />
          Pesan Masuk ({pesanList.length})
          {unreadCount > 0 && (
            <span className="rounded-full bg-amber-400 px-2 py-0.5 text-xs font-bold text-emerald-950">
              {unreadCount} baru
            </span>
          )}
        </button>
      </div>

      <div className="mt-6">
        {loading ? (
          <LoadingState text="Memuat data dashboard..." />
        ) : error ? (
          <ErrorState message={error} onRetry={loadAll} />
        ) : tab === "berita" ? (
          <div className="space-y-6">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={openCreateForm}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900"
              >
                <Plus className="h-4 w-4" />
                Tambah Berita
              </button>
            </div>

            {showForm && (
              <form
                onSubmit={handleSaveBerita}
                className="space-y-4 rounded-2xl border border-emerald-900/20 bg-white p-6 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-slate-900">
                    {editingId ? "Edit Berita" : "Tambah Berita Baru"}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {formError && (
                  <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                    {formError}
                  </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-sm font-medium text-slate-700">Judul</label>
                    <input
                      type="text"
                      required
                      minLength={5}
                      value={judul}
                      onChange={(e) => setJudul(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700">Status</label>
                    <select
                      value={statusTerbit}
                      onChange={(e) => setStatusTerbit(e.target.value as "draf" | "terbit")}
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    >
                      <option value="terbit">Terbit</option>
                      <option value="draf">Draf</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700">Ringkasan</label>
                  <textarea
                    rows={2}
                    required
                    value={ringkasan}
                    onChange={(e) => setRingkasan(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700">Isi Berita</label>
                  <textarea
                    rows={5}
                    required
                    value={isi}
                    onChange={(e) => setIsi(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700">
                    Gambar Sampul (opsional, maks 4 MB)
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setGambarFile(e.target.files?.[0] || null)}
                    className="mt-1 block w-full text-sm text-slate-600"
                  />
                </div>

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-xl bg-emerald-800 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-900 disabled:opacity-50"
                  >
                    {saving ? "Menyimpan..." : "Simpan Berita"}
                  </button>
                </div>
              </form>
            )}

            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-600">
                  <tr>
                    <th className="px-4 py-3">Judul</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Tanggal Terbit</th>
                    <th className="px-4 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {beritaList.map((b) => (
                    <tr key={b.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-medium text-slate-900">{b.judul}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            b.status_terbit === "terbit"
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {b.status_terbit === "terbit" ? "Terbit" : "Draf"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {formatTanggalIndonesia(b.tanggal_terbit)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex gap-2">
                          <button
                            type="button"
                            onClick={() => openEditForm(b)}
                            className="rounded-lg border border-slate-200 p-1.5 text-slate-700 hover:bg-slate-100"
                            title="Edit"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteBerita(b.id)}
                            className="rounded-lg border border-red-200 p-1.5 text-red-700 hover:bg-red-50"
                            title="Hapus"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {pesanList.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-500">
                Belum ada pesan masuk.
              </div>
            ) : (
              pesanList.map((p) => (
                <div
                  key={p.id}
                  className={`rounded-2xl border p-5 shadow-xs ${
                    p.sudah_dibaca
                      ? "border-slate-200 bg-white"
                      : "border-amber-300 bg-amber-50/60"
                  }`}
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-slate-900">{p.subjek}</h3>
                        {!p.sudah_dibaca && (
                          <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[11px] font-bold text-emerald-950">
                            Belum Dibaca
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-slate-600">
                        Dari: <strong>{p.nama}</strong> ({p.email}) •{" "}
                        {formatTanggalIndonesia(p.waktu_kirim, true)} WIB
                      </p>
                      <p className="mt-3 text-sm text-slate-800">{p.pesan}</p>
                    </div>

                    {!p.sudah_dibaca && (
                      <button
                        type="button"
                        onClick={() => handleTandaiDibaca(p.id)}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-emerald-800 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-900"
                      >
                        <Check className="h-4 w-4" />
                        Tandai Sudah Dibaca
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
