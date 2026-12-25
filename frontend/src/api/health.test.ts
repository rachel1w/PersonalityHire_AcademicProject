import { afterEach, describe, expect, it, vi } from 'vitest'
import { checkServer } from './health'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('checkServer', () => {
  it('reports ok when the server answers ok', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({ status: 'ok' })))

    expect(await checkServer()).toBe('ok')
  })

  it('reports unreachable when the server answers with an error', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 500 })))

    expect(await checkServer()).toBe('unreachable')
  })

  it('reports unreachable when the request fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))

    expect(await checkServer()).toBe('unreachable')
  })
})
