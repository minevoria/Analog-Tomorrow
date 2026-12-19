import { useEffect, useState } from 'react'
import { MyQuestions } from './Questions'
import { Account } from './Account'
import Drawer from '@mui/material/Drawer'
import TextField from '@mui/material/TextField'
import { ArrowLeft, ArrowRight, Check, Printer, ReceiptText, ShoppingBag, Trash2, X } from 'lucide-react'
import { Empty, Quantity, ShopLink } from './Controls'
import { money, orderLimit, total } from './store'

export function Cart({ shop }) {
  const close = () => shop.setCartOpen(false)
  return (
    <Drawer anchor="right" open={shop.cartOpen} onClose={close}
      slotProps={{ paper: { role: 'dialog', 'aria-label': 'Shopping cart' } }}>
      <div className="cart">
        <div className="row">
          <h2>Your cart</h2>
          <button className="icon" aria-label="Close cart" onClick={close}><X /></button>
        </div>
        {shop.changes.length > 0 && (
          <div className="cart-changes">
            <strong>Updated quantities</strong>
            {shop.changes.map(change => (
              <p key={change.id}>{change.name} · {change.before} → {change.after || 'Removed'}</p>
            ))}
            <button className="link" onClick={shop.acceptChanges}>Accept changes</button>
          </div>
        )}
        {shop.items.length ? (
          <>
            <div className="cart-lines">
              {shop.items.map(item => (
                <div key={item.id} className="cart-line">
                  <a href={'#product/' + item.id} onClick={close}>
                    <img src={item.imageUrl} alt={item.name} />
                  </a>
                  <div>
                    <div className="row">
                      <a href={'#product/' + item.id} onClick={close}>{item.name}</a>
                      <strong>{money(item.price * item.quantity)}</strong>
                    </div>
                    <div className="row">
                      <Quantity value={item.quantity} max={orderLimit(item)} name={item.name}
                        onChange={value => shop.changeQuantity(item, value)} />
                      <button className="icon" aria-label={'Remove ' + item.name} onClick={() => shop.changeQuantity(item, 0)}>
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="cart-bottom">
              <div className="row"><strong>Subtotal</strong><strong>{money(total(shop.items))}</strong></div>
              <a className="button" href="#checkout" onClick={close}>Checkout <ArrowRight size={18} /></a>
              <button className="link" onClick={close}>Continue shopping</button>
            </div>
          </>
        ) : (
          <div className="empty">
            <ShoppingBag size={36} /><h3>Your cart is empty</h3>
            <a href="#shop" className="button" onClick={close}>Explore the shop <ArrowRight size={18} /></a>
          </div>
        )}
      </div>
    </Drawer>
  )
}

function Summary({ items, amount }) {
  return (
    <>
      {items.map(item => (
        <div key={item.id} className="summary-line">
          <img src={item.imageUrl} alt="" />
          <div><a href={'#product/' + item.id}>{item.name}</a><div className="muted">Qty {item.quantity}</div></div>
          <span>{money(item.price * item.quantity)}</span>
        </div>
      ))}
      <div className="row total"><strong>Total (USD)</strong><strong>{money(amount)}</strong></div>
    </>
  )
}

function DeliveryField({ maxLength, ...props }) {
  return <TextField {...props} required slotProps={{ htmlInput: {
    maxLength, pattern: '.*\\S.*', title: 'Include at least one visible character.',
  } }} />
}

export function Checkout({ shop }) {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')

  async function submit(event) {
    event.preventDefault()
    if (pending) return
    setPending(true)
    setError('')
    try {
      await shop.checkout(Object.fromEntries(new FormData(event.currentTarget)))
    } catch (error) {
      setError(error.message)
    } finally {
      setPending(false)
    }
  }

  if (!shop.items.length) return <Empty title="Your cart is empty">Add a product to begin checkout.</Empty>
  return (
    <div className="wrap page">
      <button className="text-link" onClick={() => shop.setCartOpen(true)}><ArrowLeft size={17} /> Edit cart</button>
      <h1>Checkout</h1>
      <div className="checkout">
        <form onSubmit={submit}>
          <h2>Delivery details</h2>
          <p>Use sample details. We'll save them with this demo order. Nothing will be shipped or charged.</p>
          <DeliveryField label="Full name" name="fullName" autoComplete="name" maxLength={120} />
          <TextField label="Email" value={shop.session.user.email} slotProps={{ input: { readOnly: true } }} />
          <DeliveryField label="Street address" name="street" autoComplete="street-address" maxLength={200} />
          <DeliveryField label="City" name="city" autoComplete="address-level2" maxLength={100} />
          <DeliveryField label="Postal code" name="postalCode" autoComplete="postal-code" maxLength={24} />
          <DeliveryField label="Country" name="country" autoComplete="country-name" maxLength={100} />
          {error && <p role="alert">{error}</p>}
          <button className="button" type="submit" disabled={pending}>
            {pending ? 'Placing order…' : 'Place demo order'} <ArrowRight size={18} />
          </button>
        </form>
        <aside className="panel">
          <h2>Order summary</h2>
          <Summary items={shop.items} amount={total(shop.items)} />
          <p className="muted">Standard delivery included.</p>
        </aside>
      </div>
    </div>
  )
}

function Order({ order, receipt = false }) {
  const date = new Date(order.date)
  return (
    <article className="panel">
      <div className="row order-title">
        <b>Order #{order.id.slice(0, 8).toUpperCase()}</b>
        <time dateTime={order.date}>{date.toLocaleDateString('en-US', { dateStyle: 'medium' })}</time>
      </div>
      <Summary items={order.items} amount={order.total} />
      {receipt ? (
        <button className="text-link receipt-action" onClick={() => window.print()}>
          <Printer size={16} /> Print receipt
        </button>
      ) : (
        <a className="text-link receipt-action" href={'#receipt/' + order.id}>
          <ReceiptText size={16} /> View receipt
        </a>
      )}
    </article>
  )
}

function Receipt({ order }) {
  return (
    <div className="wrap page orders receipt">
      <span className="success"><Check size={32} /></span>
      <h1>Order confirmed</h1>
      <p>Your demo purchase is saved to your account. No payment was taken.</p>
      <Order order={order} receipt />
      <div className="row"><ShopLink>Continue shopping</ShopLink><a className="link" href="#orders">Order history</a></div>
    </div>
  )
}

export function Orders({ shop, receiptId }) {
  const { read } = shop.session
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    setError('')
    const path = receiptId ? '/orders/' + encodeURIComponent(receiptId) : '/orders'
    read(path, controller.signal).then(setResult).catch(error => {
      if (!controller.signal.aborted) setError(error.message)
    })
    return () => controller.abort()
  }, [read, receiptId, attempt])

  if (error) return (
    <div className="empty" role="alert">
      <h2>{error}</h2>
      {receiptId ? <a className="link" href="#orders">Order history</a>
        : <button className="button" onClick={() => setAttempt(attempt + 1)}>Try again</button>}
    </div>
  )
  if (!result) return <div className="empty" role="status">Loading orders…</div>
  if (receiptId) return <Receipt order={result} />
  return (
    <section className="wrap page orders">
      <Account shop={shop} />
      <h1>Order history</h1>
      {result.length ? result.map(order => <Order order={order} key={order.id} />)
        : <Empty title="No orders yet">Your completed demo purchases will appear here.</Empty>}
      <MyQuestions session={shop.session} />
    </section>
  )
}
