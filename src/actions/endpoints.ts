'use server';

import { revalidatePath } from 'next/cache';
import { endpointsStore, checkEndpointHealth } from '@/lib/store';
import { Endpoint } from '@/lib/types';

export interface ActionState {
  error?: string;
  success?: boolean;
}

export async function addEndpointAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const name = String(formData.get('name') ?? '').trim();
  const rawUrl = String(formData.get('url') ?? '').trim();

  // 1. Server-side validation (never trust client-only validation)
  if (!name || name.length < 2) {
    return { error: 'Service name must be at least 2 characters.' };
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(rawUrl);
    if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
      return { error: 'URL must start with http:// or https://' };
    }
  } catch {
    return { error: 'Please enter a valid URL (e.g., https://api.stripe.com).' };
  }

  // 2. Construct and immediately probe the new endpoint
  const draftEndpoint: Endpoint = {
    id: crypto.randomUUID(),
    name,
    url: parsedUrl.toString(),
    status: 'operational',
    latencyMs: 0,
    lastChecked: new Date().toISOString(),
  };

  const checkedEndpoint = await checkEndpointHealth(draftEndpoint);
  endpointsStore.push(checkedEndpoint);

  // 3. Purge cache and stream fresh Server Component UI
  revalidatePath('/');

  return { success: true };
}

export async function deleteEndpointAction(id: string): Promise<void> {
  const index = endpointsStore.findIndex((ep) => ep.id === id);
  if (index !== -1) {
    endpointsStore.splice(index, 1);
    revalidatePath('/');
  }
}