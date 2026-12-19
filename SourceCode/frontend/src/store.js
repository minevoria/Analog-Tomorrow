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

// CheckoutRequest and the order_items table allow up to 1,000 units per product.
export const orderLimit = product => Math.min(product.stock, 1000)

export function setQuantity(cart, product, quantity) {
  const next = { ...cart }
  if (quantity <= 0) delete next[product.id]
  else if (Number.isInteger(quantity) && quantity <= orderLimit(product)) next[product.id] = quantity
  return next
}

export function cartItems(cart, inventory) {
  // A cart saved on an earlier visit can exceed today's available stock.
  return inventory
    .filter(p => p.stock > 0 && Number.isInteger(cart[p.id]) && cart[p.id] > 0)
    .map(p => ({ ...p, quantity: Math.min(cart[p.id], orderLimit(p)) }))
}

export const total = items => items.reduce((sum, item) => sum + item.price * item.quantity, 0)

export function checkoutRequest(items, delivery, requestId) {
  return {
    ...delivery,
    requestId,
    items: items.map(({ id, quantity }) => ({ id, quantity })),
    expectedTotal: total(items),
  }
}
