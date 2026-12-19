import { useCallback, useEffect, useRef, useState } from 'react'

async function request(path, options) {
  const response = await fetch('/api' + path, options).catch(error => {
    if (error.name === 'AbortError') throw error
    throw new Error('Could not reach the shop. Check your connection and try again.')
  })
  if (!response.ok) {
    const body = await response.json().catch(() => ({}))
    const message = body.detail || (response.status === 403
      ? 'Your session changed. Please try again.'
      : 'Unable to complete this request. Please try again.')
    throw Object.assign(new Error(message), { status: response.status })
  }
  if (response.status !== 204) return response.json()
}

export default function useSession() {
  const [session, setSession] = useState(null)
  const [failed, setFailed] = useState(false)
  const otherTabs = useRef(null)

  const refresh = useCallback(async signal => {
    try {
      const info = await request('/session', { signal })
      if (signal?.aborted) return
      setSession(info)
      setFailed(false)
    } catch {
      if (!signal?.aborted) {
        setSession(null)
        setFailed(true)
      }
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    // Cookies are shared by tabs. Ask the server for the identity after a sign-in or sign-out elsewhere.
    otherTabs.current = new BroadcastChannel('analog-tomorrow:session')
    otherTabs.current.onmessage = () => refresh(controller.signal)
    refresh(controller.signal)
    return () => {
      controller.abort()
      otherTabs.current.close()
    }
  }, [refresh])

  async function sessionChanged() {
    await refresh()
    otherTabs.current.postMessage('refresh')
  }

  const read = useCallback(async (path, signal) => {
    try {
      return await request(path, { signal })
    } catch (error) {
      if (error.status === 401) await refresh()
      throw error
    }
  }, [refresh])

  async function post(path, body) {
    try {
      const multipart = body instanceof FormData
      const headers = { 'X-CSRF-TOKEN': session.csrf }
      if (!multipart) headers['Content-Type'] = 'application/json'
      return await request(path, {
        method: 'POST',
        headers,
        body: multipart ? body : JSON.stringify(body),
      })
    } catch (error) {
      if (error.status === 403 || (error.status === 401 && session.user)) await refresh()
      throw error
    }
  }

  return { ...session, loading: !session && !failed, failed, refresh, sessionChanged, read, post }
}
