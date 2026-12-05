import { Suspense } from 'react';
import { getAllCheckedEndpoints } from '@/lib/store';
import { AddEndpointForm } from '@/components/AddEndForm';
import { EndpointList } from '@/components/EndPointList';

async function LiveTelemetrySection() {
  const endpoints = await getAllCheckedEndpoints();

  const operationalCount = endpoints.filter(
    (e) => e.status === 'operational'
  ).length;
  const avgLatency = Math.round(
    endpoints.reduce((acc, e) => acc + e.latencyMs, 0) /
      (endpoints.length || 1)
  );

  return (
    <>
      <div className="mt-4 flex gap-4 text-sm">
        <div className="rounded-lg border border-slate-800 bg-slate-900 px-4 py-2">
          <span className="text-slate-400">Healthy: </span>
          <strong className="text-emerald-400">
            {operationalCount}/{endpoints.length}
          </strong>
        </div>
        <div className="rounded-lg border border-slate-800 bg-slate-900 px-4 py-2">
          <span className="text-slate-400">Avg Latency: </span>
          <strong className="font-mono text-slate-100">{avgLatency}ms</strong>
        </div>
      </div>

      <AddEndpointForm />
      <EndpointList initialEndpoints={endpoints} />
    </>
  );
}

export default function DashboardPage() {
  return (
    <main className="min-h-screen bg-slate-950 px-6 py-10 text-slate-100">
      <div className="mx-auto max-w-5xl">
        <header className="border-b border-slate-800 pb-6">
          <h1 className="text-2xl font-bold tracking-tight">IncidentPulse</h1>
          <p className="mt-1 text-sm text-slate-400">
            Real-time API uptime &amp; latency telemetry
          </p>
        </header>

        <Suspense
          fallback={
            <div className="mt-8 animate-pulse text-sm text-slate-400">
              Running live endpoint probes...
            </div>
          }
        >
          <LiveTelemetrySection />
        </Suspense>
      </div>
    </main>
  );
}