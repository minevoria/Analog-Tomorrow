import { useState } from 'react'
import { cartItems, createOrder, remainingInventory, setQuantity } from './store'

const storageKey = 'analog-tomorrow:demo-v1'
const initialData = { cart: {}, saved: [], orders: [] }

function readDemo() {
  try {
    return JSON.parse(localStorage.getItem(storageKey)) ?? initialData
  } catch {
    return initialData
  }
}

export default function useShop(products) {
  const [data, setData] = useState(readDemo)
  const [temporary, setTemporary] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)
  const { saved, orders } = data
  const inventory = remainingInventory(products, orders)
  const categories = [...new Set(products.map(p => p.category)), 'Archive']
  const items = cartItems(data.cart, inventory)
  const cart = Object.fromEntries(items.map(item => [item.id, item.quantity]))
  const cartAdjusted = Object.keys(data.cart).some(id => cart[id] !== data.cart[id])

  function update(changes) {
    const next = { ...data, ...changes }
    setData(next)
    try {
      localStorage.setItem(storageKey, JSON.stringify(next))
    } catch {
      setTemporary(true)
    }
  }

  function toggleSaved(id) {
    update({ saved: saved.includes(id) ? saved.filter(item => item !== id) : [...saved, id] })
  }

  function changeQuantity(product, quantity) {
    update({ cart: setQuantity(cart, product, quantity) })
  }

  function add(product, quantity = 1) {
    changeQuantity(product, (cart[product.id] ?? 0) + quantity)
    setCartOpen(true)
  }

  function checkout() {
    const order = createOrder(items)
    update({ orders: [order, ...orders], cart: {} })
    window.location.hash = 'receipt/' + order.id
  }

  return {
    inventory, categories, saved, orders, cart, items, cartAdjusted, cartOpen, setCartOpen,
    toggleSaved, changeQuantity, add, checkout, temporary,
  }
}
