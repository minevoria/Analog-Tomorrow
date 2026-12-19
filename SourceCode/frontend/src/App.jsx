import { useEffect, useState } from 'react'
import { Header, Footer } from './Navigation'
import { Home, Catalogue, ProductDetails, Saved, Story } from './Catalogue'
import { Cart, Checkout, Receipt, Orders } from './Orders'
import { Empty } from './Controls'
import useShop from './useShop'

function currentRoute() {
  const [path, query] = window.location.hash.slice(1).split('?')
  const [page, id] = path.split('/')
  return { page: page || 'home', id, filters: Object.fromEntries(new URLSearchParams(query)) }
}

function Page({ route, shop, updateFilters }) {
  const { page, id, filters } = route
  switch (page) {
    case 'home': return <Home shop={shop} />
    case 'story': return <Story />
    case 'search':
    case 'shop':
      return <Catalogue key={page} shop={shop} filters={filters} searching={page === 'search'} updateFilters={updateFilters} />
    case 'saved': return <Saved shop={shop} />
    case 'orders': return <Orders shop={shop} />
    case 'checkout': return <Checkout shop={shop} />
    case 'receipt': {
      const order = shop.orders.find(o => o.id === id)
      if (order) return <Receipt order={order} />
      break
    }
    case 'product': {
      const product = shop.inventory.find(p => p.id === id)
      if (product) return <ProductDetails key={id} product={product} shop={shop} />
      break
    }
  }
  return <Empty title="Page not found">This page is unavailable.</Empty>
}

export default function App() {
  const [route, setRoute] = useState(currentRoute)
  const shop = useShop()
  const { setCartOpen } = shop

  useEffect(() => {
    function navigate() {
      setCartOpen(false)
      setRoute(currentRoute())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [setCartOpen])

  useEffect(() => {
    const heading = document.querySelector('main h1')?.textContent
    document.title = heading && route.page !== 'home' ? heading + ' | Analog Tomorrow' : 'Analog Tomorrow'
  }, [route.page, route.id])

  // Keep a shareable filtered catalogue without adding a history entry per keystroke.
  function updateFilters(filters) {
    const params = new URLSearchParams()
    for (const [name, value] of Object.entries(filters)) {
      if (value) params.set(name, value)
    }
    history.replaceState(null, '', '#' + route.page + (params.size ? '?' + params : ''))
    setRoute(currentRoute())
  }

  return (
    <>
      <Header shop={shop} page={route.page} />
      {shop.temporary && <div role="alert">Browser storage is unavailable. Changes will only last until you reload.</div>}
      <main data-page={[route.page, route.id].filter(Boolean).join('/')}>
        <Page route={route} shop={shop} updateFilters={updateFilters} />
      </main>
      <Footer />
      <Cart shop={shop} />
    </>
  )
}
