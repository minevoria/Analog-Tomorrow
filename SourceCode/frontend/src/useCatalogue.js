import { useCallback, useEffect, useState } from 'react'

async function requestProducts(path, signal) {
  const response = await fetch('/api/products' + path, { signal })
  if (path && [400, 404].includes(response.status)) return null
  if (!response.ok) throw new Error('Catalogue request failed')
  return response.json()
}

export default function useCatalogue(productId) {
  const [products, setProducts] = useState(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [loadedAttempt, setLoadedAttempt] = useState(null)
  const loaded = loadedAttempt === attempt

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller

    async function load() {
      setFailed(false)
      if (!loaded) {
        const list = await requestProducts('', signal)
        if (!Array.isArray(list)) throw new Error('Invalid catalogue')
        if (!signal.aborted) {
          setProducts(list)
          setLoadedAttempt(attempt)
        }
      } else if (productId && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(productId)) {
        // Refresh the price and stock when a shopper opens a product.
        const item = await requestProducts('/' + encodeURIComponent(productId), signal)
        if (signal.aborted) return
        setProducts(current => {
          if (!item) return current.filter(p => p.id !== productId)
          if (!current.some(p => p.id === productId)) return [...current, item]
          return current.map(p => p.id === productId ? item : p)
        })
      }
    }

    load().catch(() => {
      if (!signal.aborted) setFailed(true)
    })
    return () => controller.abort()
  }, [loaded, productId, attempt])

  const retry = useCallback(() => setAttempt(value => value + 1), [])
  return { products, failed, retry }
}
