import { Endpoint } from './types';

// In-memory store (persists across server requests in dev/single-instance runtime)
const initialEndpoints: Endpoint[] = [
  {
    id: '1',
    name: 'GitHub Public API',
    url: 'https://api.github.com',
    status: 'operational',
    latencyMs: 0,
    lastChecked: new Date().toISOString(),
  },
  {
    id: '2',
    name: 'JSONPlaceholder Posts',
    url: 'https://jsonplaceholder.typicode.com/posts/1',
    status: 'operational',
    latencyMs: 0,
    lastChecked: new Date().toISOString(),
  },
  {
    id: '3',
    name: 'Simulated Slow Service',
    url: 'https://httpbin.org/delay/1',
    status: 'degraded',
    latencyMs: 0,
    lastChecked: new Date().toISOString(),
  },
];

// Attach to globalThis so hot-reloading in Next.js dev mode doesn't wipe added endpoints
const globalForStore = globalThis as unknown as { endpoints?: Endpoint[] };
export const endpointsStore = globalForStore.endpoints ?? initialEndpoints;
if (process.env.NODE_ENV !== 'production') {
  globalForStore.endpoints = endpointsStore;
}

export async function checkEndpointHealth(endpoint: Endpoint): Promise<Endpoint> {
  const start = performance.now();

  try {
    const response = await fetch(endpoint.url, {
      method: 'GET',
      cache: 'no-store', // Always bypass cache for real-time monitoring
      signal: AbortSignal.timeout(5000), // Fail fast after 5 seconds
      headers: {
        'User-Agent': 'IncidentPulse-Monitor/1.0',
      },
    });

    const latencyMs = Math.round(performance.now() - start);

    let status: Endpoint['status'] = 'operational';
    if (!response.ok) {
      status = 'down';
    } else if (latencyMs > 800) {
      status = 'degraded';
    }

    return {
      ...endpoint,
      status,
      latencyMs,
      lastChecked: new Date().toISOString(),
    };
  } catch {
    return {
      ...endpoint,
      status: 'down',
      latencyMs: Math.round(performance.now() - start),
      lastChecked: new Date().toISOString(),
    };
  }
}

export async function getAllCheckedEndpoints(): Promise<Endpoint[]> {
  const results = await Promise.all(
    endpointsStore.map((ep) => checkEndpointHealth(ep))
  );

  // Sync latest results back into our store
  results.forEach((updated, index) => {
    endpointsStore[index] = updated;
  });

  return results;
}

export interface EndpointDiagnostics {
  endpoint: Endpoint;
  samples: { attempt: number; latencyMs: number; ok: boolean }[];
  minLatency: number;
  avgLatency: number;
  maxLatency: number;
}

export async function getEndpointDiagnostics(
  id: string
): Promise<EndpointDiagnostics | null> {
  const endpoint = endpointsStore.find((ep) => ep.id === id);
  if (!endpoint) return null;

  // Run 3 sequential probes to measure latency variance (jitter)
  const samples: { attempt: number; latencyMs: number; ok: boolean }[] = [];

  for (let attempt = 1; attempt <= 3; attempt++) {
    const result = await checkEndpointHealth(endpoint);
    samples.push({
      attempt,
      latencyMs: result.latencyMs,
      ok: result.status !== 'down',
    });
  }

  const latencies = samples.map((s) => s.latencyMs);
  const minLatency = Math.min(...latencies);
  const maxLatency = Math.max(...latencies);
  const avgLatency = Math.round(
    latencies.reduce((sum, val) => sum + val, 0) / latencies.length
  );

  // Sync latest probe status back to store
  const latest = await checkEndpointHealth(endpoint);
  const idx = endpointsStore.findIndex((ep) => ep.id === id);
  if (idx !== -1) endpointsStore[idx] = latest;

  return {
    endpoint: latest,
    samples,
    minLatency,
    avgLatency,
    maxLatency,
  };
}