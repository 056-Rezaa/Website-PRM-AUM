import { AlertCircle, Loader2, RefreshCw } from "lucide-react";

export function LoadingState({ text = "Memuat data..." }: { text?: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-10 text-slate-600 shadow-xs">
      <Loader2 className="h-8 w-8 animate-spin text-emerald-700" />
      <p className="mt-3 text-sm font-medium">{text}</p>
    </div>
  );
}

export function ErrorState({
  message = "Gagal memuat data dari server API.",
  onRetry,
}: {
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-red-200 bg-red-50 p-8 text-center text-red-800">
      <AlertCircle className="h-8 w-8 text-red-600" />
      <p className="mt-2 font-semibold">Terjadi Kendala Koneksi</p>
      <p className="mt-1 text-sm text-red-700">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-red-700 px-4 py-2 text-sm font-medium text-white hover:bg-red-800"
        >
          <RefreshCw className="h-4 w-4" />
          Coba Lagi
        </button>
      )}
    </div>
  );
}
