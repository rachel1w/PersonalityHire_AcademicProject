export type ServerState = 'ok' | 'unreachable'

// Written by hand for now. From build step 2, API types are generated from the backend.
interface HealthResponse {
  status: string
}

/** Ask the backend whether it is running. Never throws. */
export async function checkServer(): Promise<ServerState> {
  try {
    const response = await fetch('/api/health')
    if (!response.ok) {
      return 'unreachable'
    }
    const body = (await response.json()) as HealthResponse
    return body.status === 'ok' ? 'ok' : 'unreachable'
  } catch {
    return 'unreachable'
  }
}
