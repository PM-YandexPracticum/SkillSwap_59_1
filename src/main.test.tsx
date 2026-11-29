import { waitFor } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { store } from './store'

vi.mock('./app/App', () => ({ App: () => null }))
vi.mock('react-dom/client', () => ({ createRoot: () => ({ render: vi.fn() }) }))

afterEach(() => {
  vi.unstubAllGlobals()
  document.body.innerHTML = ''
})

it('загружает все справочники и данные один раз при запуске', async () => {
  document.body.innerHTML = '<div id="root"></div>'
  const fetchMock = vi.fn((_url: string) => Promise.resolve({ ok: true, json: async () => [] }))
  vi.stubGlobal('fetch', fetchMock)

  await import('./main')

  await waitFor(() => {
    const state = store.getState()
    expect([state.categories.status, state.cities.status, state.users.status, state.skills.status])
      .toEqual(['succeeded', 'succeeded', 'succeeded', 'succeeded'])
  })
  expect(fetchMock).toHaveBeenCalledTimes(4)
  expect(fetchMock.mock.calls.map(([url]) => url).sort()).toEqual([
    '/db/categories.json', '/db/cities.json', '/db/skills.json', '/db/users.json',
  ])
})
