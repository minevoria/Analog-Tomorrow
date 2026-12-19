export const money = cents => (cents / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' })

export function filterProducts(products, { q = '', category, sort, available }) {
  const words = q.toLowerCase().trim().split(/\s+/)
  const matches = products.filter(product => {
    const text = [product.name, product.category, product.year, product.detail, product.condition, product.id].join(' ').toLowerCase()
    const categoryMatch = category === 'Archive' ? product.archive : !category || product.category === category
    return categoryMatch &&
      (!available || product.stock > 0) && words.every(word => text.includes(word))
  })
  if (sort === 'low') matches.sort((a, b) => a.price - b.price)
  if (sort === 'high') matches.sort((a, b) => b.price - a.price)
  if (sort === 'year') matches.sort((a, b) => parseInt(a.year) - parseInt(b.year))
  return matches
}

export function remainingInventory(products, orders) {
  const sold = {}
  for (const order of orders) {
    for (const { id, quantity } of order.items) sold[id] = (sold[id] ?? 0) + quantity
  }
  return products.map(p => ({ ...p, stock: Math.max(0, p.stock - (sold[p.id] ?? 0)) }))
}

export function setQuantity(cart, product, quantity) {
  const next = { ...cart }
  if (quantity <= 0) delete next[product.id]
  else if (Number.isInteger(quantity) && quantity <= product.stock) next[product.id] = quantity
  return next
}

export function cartItems(cart, inventory) {
  // A cart saved on an earlier visit can exceed today's available stock.
  return inventory
    .filter(p => p.stock > 0 && Number.isInteger(cart[p.id]) && cart[p.id] > 0)
    .map(p => ({ ...p, quantity: Math.min(cart[p.id], p.stock) }))
}

export const total = items => items.reduce((sum, item) => sum + item.price * item.quantity, 0)

export function createOrder(items) {
  if (!items.length || items.some(item => !Number.isInteger(item.quantity) ||
    item.quantity < 1 || item.quantity > item.stock)) {
    throw new Error('Check the quantities in your cart.')
  }
  // Keep a snapshot so later product edits cannot change order history.
  return {
    id: crypto.randomUUID().slice(0, 8).toUpperCase(),
    date: new Date().toISOString(),
    items: items.map(({ id, name, price, quantity }) => ({ id, name, price, quantity })),
    total: total(items),
  }
}
