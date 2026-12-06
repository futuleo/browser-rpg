import type { HealthResponse } from '@browser-rpg/shared';
import { env } from '../config/env';

export async function getHealth(signal: AbortSignal): Promise<HealthResponse> {
  const response = await fetch(`${env.apiBaseUrl}/health`, { signal });
  if (!response.ok) {
    throw new Error(`Health request returned HTTP ${response.status}`);
  }

  const body: unknown = await response.json();
  if (
    typeof body !== 'object' ||
    body === null ||
    !('status' in body) ||
    body.status !== 'ok' ||
    !('service' in body) ||
    body.service !== 'browser-rpg-api'
  ) {
    throw new Error('Invalid API health response');
  }

  return { status: body.status, service: body.service };
}
