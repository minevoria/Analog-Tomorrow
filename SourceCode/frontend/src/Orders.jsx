import Drawer from '@mui/material/Drawer'
import TextField from '@mui/material/TextField'
import { ArrowLeft, ArrowRight, Check, ShoppingBag, Trash2, X } from 'lucide-react'
import { Empty, Quantity, ShopLink } from './Controls'
import { money, total } from './store'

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
        {shop.items.length ? (
          <>
            <div className="cart-lines">
              {shop.items.map(item => (
                <div key={item.id} className="cart-line">
                  <a href={'#product/' + item.id} onClick={close}>
                    <img src={'/images/' + item.id + '.webp'} alt={item.name} />
                  </a>
                  <div>
                    <div className="row">
                      <a href={'#product/' + item.id} onClick={close}>{item.name}</a>
                      <strong>{money(item.price * item.quantity)}</strong>
                    </div>
                    <div className="row">
                      <Quantity value={item.quantity} max={item.stock} name={item.name}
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
          <img src={'/images/' + item.id + '.webp'} alt="" />
          <div><a href={'#product/' + item.id}>{item.name}</a><div className="muted">Qty {item.quantity}</div></div>
          <span>{money(item.price * item.quantity)}</span>
        </div>
      ))}
      <div className="row total"><strong>Total (USD)</strong><strong>{money(amount)}</strong></div>
    </>
  )
}

export function Checkout({ shop }) {
  if (!shop.items.length) return <Empty title="Your cart is empty">Add a product to begin checkout.</Empty>
  return (
    <div className="wrap page">
      <button className="text-link" onClick={() => shop.setCartOpen(true)}><ArrowLeft size={17} /> Edit cart</button>
      <h1>Checkout</h1>
      <div className="checkout">
        <form onSubmit={event => { event.preventDefault(); shop.checkout() }}>
          <h2>Delivery details</h2>
          <p>This is a demo. Use sample details. Nothing will be shipped, and no payment will be taken.</p>
          <TextField label="Full name" autoComplete="name" required />
          <TextField label="Email" type="email" autoComplete="email" required />
          <TextField label="Street address" autoComplete="street-address" required />
          <TextField label="City" autoComplete="address-level2" required />
          <TextField label="Postal code" autoComplete="postal-code" required />
          <TextField label="Country" autoComplete="country-name" required />
          <button className="button" type="submit">Place demo order <ArrowRight size={18} /></button>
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

function Order({ order }) {
  const date = new Date(order.date)
  return (
    <article className="panel">
      <div className="row order-title">
        <b>Order #{order.id}</b>
        <time dateTime={order.date}>{date.toLocaleDateString('en-US', { dateStyle: 'medium' })}</time>
      </div>
      <Summary items={order.items} amount={order.total} />
    </article>
  )
}

export function Receipt({ order }) {
  return (
    <div className="wrap page orders receipt">
      <span className="success"><Check size={32} /></span>
      <h1>Order confirmed</h1>
      <p>Your demo purchase is saved in this browser. No payment was taken.</p>
      <Order order={order} />
      <div className="row"><ShopLink>Continue shopping</ShopLink><a className="link" href="#orders">Order history</a></div>
    </div>
  )
}

export function Orders({ shop }) {
  return (
    <section className="wrap page orders">
      <h1>Order history</h1>
      {shop.orders.length ? (
        <>
          <p>Demo purchases made in this browser.</p>
          {shop.orders.map(order => <Order order={order} key={order.id} />)}
        </>
      ) : <Empty title="No orders yet">Your completed demo purchases will appear here.</Empty>}
    </section>
  )
}
