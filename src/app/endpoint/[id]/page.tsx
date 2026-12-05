import { Suspense } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { endpointsStore, getEndpointDiagnostics } from '@/lib/store';

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params;
  const endpoint = endpointsStore.find((ep) => ep.id === id);

  if (!endpoint) {
    return { title: 'Endpoint Not Found | IncidentPulse' };
  }

  return {
    title: `${endpoint.name} (${endpoint.status.toUpperCase()}) | IncidentPulse`,
    description: `Live latency telemetry and uptime diagnostics for ${endpoint.url}`,
  };
}

async function DiagnosticsContent({ params }: PageProps) {
  const { id } = await params;
  const diagnostics = await getEndpointDiagnostics(id);

  if (!diagnostics) {
    notFound();
  }

  const { endpoint, samples, minLatency, avgLatency, maxLatency } = diagnostics;

  return (
    <>
      <header className="mt-6 flex flex-col justify-between gap-4 border-b border-slate-800 pb-6 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold">{endpoint.name}</h1>
          <p className="mt-1 font-mono text-xs text-slate-400">
            {endpoint.url}
          </p>
        </div>

        <span className="inline-flex w-fit items-center rounded-full border border-slate-700 bg-slate-900 px-3 py-1 text-xs font-medium uppercase tracking-wider text-slate-200">
          Status: {endpoint.status}
        </span>
      </header>

      {/* Min / Avg / Max Latency Cards */}
      <section className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
          <p className="text-xs text-slate-400">Min Latency</p>
          <p className="mt-2 font-mono text-2xl font-bold text-emerald-400">
            {minLatency}ms
          </p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
          <p className="text-xs text-slate-400">Avg Latency (3 Probes)</p>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-100">
            {avgLatency}ms
          </p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
          <p className="text-xs text-slate-400">Max Latency (Peak)</p>
          <p className="mt-2 font-mono text-2xl font-bold text-amber-400">
            {maxLatency}ms
          </p>
        </div>
      </section>

      {/* Sample Breakdown */}
      <section className="mt-6 rounded-xl border border-slate-800 bg-slate-900/60 p-6">
        <h2 className="text-sm font-semibold text-slate-200">
          Live Multi-Probe Breakdown
        </h2>
        <div className="mt-4 space-y-3">
          {samples.map((sample) => (
            <div
              key={sample.attempt}
              className="flex items-center justify-between rounded-lg border border-slate-800/80 bg-slate-950/60 px-4 py-3 text-sm"
            >
              <span className="text-slate-400">Probe #{sample.attempt}</span>
              <div className="flex items-center gap-4">
                <span className="font-mono text-slate-200">
                  {sample.latencyMs}ms
                </span>
                <span
                  className={`text-xs font-medium ${
                    sample.ok ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {sample.ok ? '200 OK' : 'FAILED'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

export default function EndpointDetailPage({ params }: PageProps) {
  return (
    <main className="min-h-screen bg-slate-950 px-6 py-10 text-slate-100">
      <div className="mx-auto max-w-4xl">
        <Link
          href="/"
          className="text-sm text-slate-400 transition hover:text-slate-200"
        >
          &larr; Back to Dashboard
        </Link>

        <Suspense
          fallback={
            <div className="mt-8 animate-pulse text-sm text-slate-400">
              Running multi-probe latency diagnostics...
            </div>
          }
        >
          <DiagnosticsContent params={params} />
        </Suspense>
      </div>
    </main>
  );
}