import type { GenerateRequest, GenerateResponse } from '../types';

export async function generatePost(data: GenerateRequest): Promise<GenerateResponse> {
  const response = await fetch('/api/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });

  const json = await response.json();

  if (!response.ok) {
    throw new Error(json.error || 'Something went wrong.');
  }

  return json as GenerateResponse;
}
