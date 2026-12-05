'use client';

export default function EndpointError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-6 text-slate-100">
      <div className="max-w-md rounded-xl border border-rose-500/30 bg-slate-900 p-6 text-center">
        <h2 className="text-lg font-semibold text-rose-400">
          Telemetry Probe Failed
        </h2>
        <p className="mt-2 text-sm text-slate-400">
          {error.message || 'An unexpected error occurred while running diagnostics.'}
        </p>
        <button
          type="button"
          onClick={() => reset()}
          className="mt-5 rounded-lg bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-white"
        >
          Retry Diagnostics
        </button>
      </div>
    </main>
  );
}