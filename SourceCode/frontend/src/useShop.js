import { useState } from 'react'
import { cartItems, checkoutRequest, setQuantity } from './store'

const guestKey = 'analog-tomorrow:demo-v1'
// Preserve the cart across the sign-in screen even if the browser blocks storage.
const temporaryCarts = new Map()

function readCart(key) {
  if (temporaryCarts.has(key)) return temporaryCarts.get(key)
  try {
    const { cart, saved, requestId } = JSON.parse(localStorage.getItem(key)) ?? {}
    return { cart: cart ?? {}, saved: saved ?? [], requestId }
  } catch {
    return { cart: {}, saved: [] }
  }
}

function writeCart(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data))
    temporaryCarts.delete(key)
    return true
  } catch {
    temporaryCarts.set(key, data)
    return false
  }
}

// Move guest selections into this account once, keeping its previous saved items.
function claimCart(userId, guest) {
  const key = 'analog-tomorrow:' + userId
  const previous = readCart(key)
  const next = {
    cart: { ...previous.cart, ...guest.cart },
    saved: [...new Set([...previous.saved, ...guest.saved])],
    requestId: Object.keys(guest.cart).length ? crypto.randomUUID() : previous.requestId,
  }
  writeCart(key, next)
  writeCart(guestKey, { cart: {}, saved: [] })
}

export default function useShop(inventory, session, refreshProducts) {
  const storageKey = session.user ? 'analog-tomorrow:' + session.user.id : guestKey
  const [data, setData] = useState(() => readCart(storageKey))
  const [temporary, setTemporary] = useState(() => temporaryCarts.has(storageKey))
  const [cartOpen, setCartOpen] = useState(false)
  const { saved } = data
  const categories = [...new Set(inventory.map(p => p.category)), 'Archive']
  const items = cartItems(data.cart, inventory)
  const cart = Object.fromEntries(items.map(item => [item.id, item.quantity]))
  const changes = Object.keys(data.cart).filter(id => cart[id] !== data.cart[id]).map(id => ({
    id,
    name: inventory.find(product => product.id === id)?.name ?? 'Unavailable item',
    before: data.cart[id],
    after: cart[id] ?? 0,
  }))

  function update(changes) {
    const next = { ...data, ...changes }
    setData(next)
    setTemporary(!writeCart(storageKey, next))
  }

  async function authenticate(action, credentials) {
    const user = await session.post('/auth/' + action, credentials)
    if (user) claimCart(user.id, data)
    // Login and logout change both the session cookie and its CSRF token.
    await session.sessionChanged()
  }

  function toggleSaved(id) {
    update({ saved: saved.includes(id) ? saved.filter(item => item !== id) : [...saved, id] })
  }

  function changeQuantity(product, quantity) {
    update({ cart: setQuantity(cart, product, quantity), requestId: crypto.randomUUID() })
  }

  function acceptChanges() {
    update({ cart })
  }

  function add(product, quantity = 1) {
    changeQuantity(product, (cart[product.id] ?? 0) + quantity)
    setCartOpen(true)
  }

  async function checkout(delivery) {
    const requestId = data.requestId ?? crypto.randomUUID()
    if (!data.requestId) update({ requestId })
    try {
      const order = await session.post('/orders', checkoutRequest(items, delivery, requestId))
      update({ cart: {}, requestId: undefined })
      window.location.hash = 'receipt/' + order.id
      refreshProducts()
    } catch (error) {
      if (error.status === 409) refreshProducts()
      throw error
    }
  }

  return {
    inventory, categories, saved, cart, items, changes, acceptChanges, cartOpen, setCartOpen,
    toggleSaved, changeQuantity, add, checkout, temporary, session, authenticate, refreshProducts,
  }
}
