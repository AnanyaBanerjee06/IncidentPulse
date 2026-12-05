'use client';

import { useOptimistic, useTransition } from 'react';
import { Endpoint } from '@/lib/types';
import { EndpointCard } from './EndpointCard';
import { deleteEndpointAction } from '@/actions/endpoints';

interface EndpointListProps {
  initialEndpoints: Endpoint[];
}

export function EndpointList({ initialEndpoints }: EndpointListProps) {
  const [, startTransition] = useTransition();
  const [optimisticEndpoints, removeOptimisticEndpoint] = useOptimistic(
    initialEndpoints,
    (currentList, deletedId: string) =>
      currentList.filter((ep) => ep.id !== deletedId)
  );

  function handleDelete(id: string) {
    startTransition(async () => {
      removeOptimisticEndpoint(id);
      await deleteEndpointAction(id);
    });
  }

  if (optimisticEndpoints.length === 0) {
    return (
      <div className="mt-8 rounded-xl border border-dashed border-slate-800 p-10 text-center text-sm text-slate-400">
        No endpoints monitored yet. Add a URL above to begin telemetry checks.
      </div>
    );
  }

  return (
    <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {optimisticEndpoints.map((endpoint) => (
        <div key={endpoint.id} className="group relative">
          <EndpointCard endpoint={endpoint} />
          <button
            type="button"
            onClick={() => handleDelete(endpoint.id)}
            aria-label={`Remove ${endpoint.name}`}
            className="absolute top-3 right-3 hidden rounded-md border border-slate-700 bg-slate-900/90 px-2 py-0.5 text-xs text-slate-400 transition hover:border-rose-500/50 hover:text-rose-400 group-hover:block"
          >
            Remove
          </button>
        </div>
      ))}
    </section>
  );
}