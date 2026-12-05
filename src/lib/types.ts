export interface Endpoint {
  id: string;
  name: string;
  url: string;
  status: 'operational' | 'degraded' | 'down';
  latencyMs: number;
  lastChecked: string;
}