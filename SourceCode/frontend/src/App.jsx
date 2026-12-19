import { useEffect, useState } from 'react'
import { Header, Footer } from './Navigation'
import { Home, Catalogue, ProductDetails, Saved, Story } from './Catalogue'
import { Cart, Checkout, Orders } from './Orders'
import Admin from './Admin'
import { SignIn } from './Account'
import useSession from './useSession'
import { Empty } from './Controls'
import useShop from './useShop'
import useCatalogue from './useCatalogue'

function currentRoute() {
  const [path, query] = window.location.hash.slice(1).split('?')
  const [page, id] = path.split('/')
  return { page: page || 'home', id, filters: Object.fromEntries(new URLSearchParams(query)) }
}

function Page({ route, shop, updateFilters }) {
  const { page, id, filters } = route
  if (['orders', 'checkout', 'receipt', 'ask', 'admin'].includes(page) && !shop.session.user) {
    if (shop.session.failed) return (
      <div className="empty" role="alert">
        <h2>We couldn't load your account</h2>
        <button className="button" onClick={() => shop.session.refresh()}>Try again</button>
      </div>
    )
    return <SignIn shop={shop} checkout={page === 'checkout'} asking={page === 'ask'} />
  }
  switch (page) {
    case 'home': return <Home shop={shop} />
    case 'story': return <Story />
    case 'search':
    case 'shop':
      return <Catalogue key={page} shop={shop} filters={filters} searching={page === 'search'} updateFilters={updateFilters} />
    case 'saved': return <Saved shop={shop} />
    case 'orders': return <Orders shop={shop} />
    case 'checkout': return <Checkout shop={shop} />
    case 'receipt':
      if (id && /^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id)) {
        return <Orders key={id} shop={shop} receiptId={id} />
      }
      break
    case 'admin':
      return shop.session.user.role === 'ADMIN' ? <Admin shop={shop} tab={filters.tab} />
        : <Empty title="Administrator access required">Only shop administrators can manage products and messages.</Empty>
    case 'ask':
    case 'product': {
      const product = shop.inventory.find(p => p.id === id)
      if (product) return <ProductDetails key={id} product={product} shop={shop} asking={page === 'ask'} />
      break
    }
  }
  return <Empty title="Page not found">This page is unavailable.</Empty>
}

export default function App() {
  const session = useSession()
  const [route, setRoute] = useState(currentRoute)
  const catalogue = useCatalogue(['product', 'ask'].includes(route.page) ? route.id : null)
  return <Store key={session.user?.id ?? 'guest'} session={session} catalogue={catalogue}
    route={route} setRoute={setRoute} />
}

function Store({ session, catalogue, route, setRoute }) {
  const { products, failed, retry } = catalogue
  const ready = products && !failed && !session.loading
  const shop = useShop(products ?? [], session, retry)
  const { setCartOpen } = shop

  useEffect(() => {
    function navigate() {
      setCartOpen(false)
      setRoute(currentRoute())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [setCartOpen, setRoute])

  useEffect(() => {
    const accountTitle = { orders: 'Order history', receipt: 'Receipt' }[route.page]
    const heading = document.querySelector('main h1')?.textContent || accountTitle
    document.title = heading && route.page !== 'home' ? heading + ' | Analog Tomorrow' : 'Analog Tomorrow'
  }, [route.page, route.id, products, ready])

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
      {ready && shop.changes.length > 0 && (
        <div className="stock-notice" role="status">
          We adjusted your cart to the available quantities.
          <button className="link" onClick={() => setCartOpen(true)}>Review cart</button>
        </div>
      )}
      <main data-page={ready ? [route.page, route.id].filter(Boolean).join('/') : undefined}>
        {failed ? (
          <div className="empty" role="alert">
            <h2>The catalogue is unavailable</h2>
            <p>We couldn't reach the shop. Please try again.</p>
            <button className="button" onClick={retry}>Try again</button>
          </div>
        ) : ready ? (
          <Page route={route} shop={shop} updateFilters={updateFilters} />
        ) : <div className="empty" role="status">Loading the catalogue…</div>}
      </main>
      <Footer />
      <Cart shop={shop} />
    </>
  )
}
