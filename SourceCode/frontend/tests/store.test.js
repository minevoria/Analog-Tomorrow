import test from 'node:test'
import assert from 'node:assert/strict'
import { filterProducts, cartItems, createOrder, remainingInventory, setQuantity, total } from '../src/store.js'

// Small fixtures keep price and stock tests independent of the database.
const products = [
  { id: 'nixie', name: 'Walnut Nixie Clock', category: 'Clocks', price: 18900, stock: 6, year: '2025' },
  { id: 'steel', name: 'Steel Nixie Clock', category: 'Clocks', price: 29900, stock: 3, year: '2020' },
  { id: 'macintosh', stock: 1, year: '1984' },
  { id: 'thinkpad', stock: 0, year: '1992' },
  { id: 'radio', year: '1973' },
  { id: 'vic20', archive: true, year: '1981' },
  { id: 'bit', price: 2499, stock: 8, year: '2010' },
  { id: 'floppy', price: 1450, stock: 12, year: '1996' },
]

test('filters combine words, category, availability and price without reordering the original', () => {
  const first = products[0]
  const results = filterProducts(products, { category: 'Clocks', q: '  NiXiE   ', sort: 'high' })
  assert.deepEqual(results.map(p => p.id), ['steel', 'nixie'])
  assert.equal(first, products[0])
  assert.deepEqual(filterProducts(products, { available: true, q: 'ThinkPad' }), [])
  const archive = filterProducts(products, { category: 'Archive' })
  assert.equal(archive.length, 1)
  assert.deepEqual(filterProducts(archive, { q: 'vic20' }).map(p => p.id), ['vic20'])
  assert.equal(filterProducts(products, { sort: 'year' })[0].year, '1973')
})

test('only valid quantities can enter the cart and zero removes a line', () => {
  const product = products.find(p => p.id === 'macintosh')
  const cart = setQuantity({}, product, 1)
  assert.deepEqual(setQuantity(cart, product, 2), cart)
  assert.deepEqual(setQuantity(cart, product, 0.5), cart)
  assert.deepEqual(setQuantity(cart, product, 0), {})
  assert.deepEqual(setQuantity({}, { ...product, stock: 0 }, 1), {})
})

test('a saved cart respects current stock and drops unavailable products', () => {
  const items = cartItems({ macintosh: 3, thinkpad: 1, discontinued: 2 }, products)
  assert.deepEqual(items.map(p => [p.id, p.quantity]), [['macintosh', 1]])
})

test('checkout rejects empty carts, overselling and fractional quantities', () => {
  assert.throws(() => createOrder([]))
  for (const quantity of [0, 1.5, -1, 10]) {
    assert.throws(() => createOrder([{ ...products[0], quantity }]))
  }
})

test('totals are exact in cents and orders preserve prices, dates and inventory changes', () => {
  const items = cartItems({ bit: 2, floppy: 1 }, products)
  assert.equal(total(items), 6448)
  const order = createOrder(items)
  items[0].price = 1
  assert.equal(order.total, total(order.items))
  assert.equal(order.total, 6448)
  assert.ok(Number.isFinite(Date.parse(order.date)))
  const inventory = remainingInventory(products, [order, order])
  assert.equal(inventory.find(p => p.id === 'bit').stock, 4)
  assert.equal(inventory.find(p => p.id === 'floppy').stock, 10)
})
