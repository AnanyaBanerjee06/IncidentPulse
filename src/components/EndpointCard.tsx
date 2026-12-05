import Link from 'next/link';
import { Endpoint } from '@/lib/types';

interface EndpointCardProps {
  endpoint: Endpoint;
}

const statusConfig: Record<
  Endpoint['status'],
  { label: string; badgeClass: string; dotClass: string }
> = {
  operational: {
    label: 'Operational',
    badgeClass: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    dotClass: 'bg-emerald-400',
  },
  degraded: {
    label: 'Degraded Latency',
    badgeClass: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    dotClass: 'bg-amber-400',
  },
  down: {
    label: 'Down / Unreachable',
    badgeClass: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
    dotClass: 'bg-rose-400',
  },
};

export function EndpointCard({ endpoint }: EndpointCardProps) {
  const config = statusConfig[endpoint.status];

  return (
    <Link
      href={`/endpoint/${endpoint.id}`}
      className="block rounded-xl border border-slate-800 bg-slate-900/60 p-5 transition hover:border-slate-700 hover:bg-slate-900"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 className="truncate text-base font-semibold text-slate-100">
            {endpoint.name}
          </h3>
          <p className="mt-1 truncate font-mono text-xs text-slate-400">
            {endpoint.url}
          </p>
        </div>

        <span
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${config.badgeClass}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${config.dotClass}`} />
          {config.label}
        </span>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-slate-800/80 pt-3 text-xs text-slate-400">
        <span>
          Latency:{' '}
          <strong className="font-mono text-slate-200">
            {endpoint.latencyMs}ms
          </strong>
        </span>
        <span>
          Checked: {new Date(endpoint.lastChecked).toLocaleTimeString()}
        </span>
      </div>
    </Link>
  );
}