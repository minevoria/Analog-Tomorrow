import { test, expect } from '@playwright/test'

const button = (parent, name) => parent.getByRole('button', { name, exact: true })
const link = (parent, name) => parent.getByRole('link', { name, exact: true })

test('shop, filter, sort, reload, reset and return from details', async ({ page }) => {
  await page.goto('/')
  await link(page, 'Shop the collection').click()
  const products = page.locator('.product')
  await expect(products).toHaveCount(28)
  await button(page, 'Computers').click()
  await expect(products).toHaveCount(6)
  await expect(products.getByText('Commodore VIC-20')).toBeVisible()
  await expect(products.getByText('Commodore 64')).toBeVisible()
  await page.getByLabel('In stock only').check()
  await expect(products).toHaveCount(5)
  await page.getByLabel('Sort by').selectOption('low')
  await expect(products.first()).toContainText('Sharp')
  await page.reload()
  await expect(products.first()).toContainText('Sharp')
  await products.first().getByRole('link').click()
  await expect(page.locator('h1')).toHaveText('Sharp Pocket Computer')
  await page.goBack()
  await expect(products).toHaveCount(5)
  await page.getByRole('searchbox').fill('missing')
  await expect(page.getByText('No matches')).toBeVisible()
  await button(page, 'Reset filters').click()
  await expect(products).toHaveCount(28)
  await page.getByRole('searchbox').fill('thinkpad')
  await products.first().getByRole('link').click()
  await expect(button(page, 'Sold out')).toBeDisabled()
})

test('keyboard navigation, collections, search and saved products', async ({ page, isMobile }) => {
  await page.goto('/')
  await page.keyboard.press('Tab')
  if (isMobile) {
    await expect(button(page, 'Open menu')).toBeFocused()
    await page.keyboard.press('Enter')
    await link(page, 'Future Gadget Lab').click()
  } else {
    await expect(page.locator('header .logo')).toBeFocused()
    await button(page, 'Collections').focus()
    await page.keyboard.press('Enter')
    await page.getByRole('menuitem', { name: 'Future Gadget Lab' }).click()
  }
  await expect(page.locator('.product')).toHaveCount(5)
  await link(page, 'Search products').click()
  await expect(page.getByRole('searchbox')).toBeFocused()
  await page.keyboard.type('phonewave')
  await expect(page.locator('.product')).toHaveCount(1)
  const save = button(page, 'Save PhoneWave (name subject to change)')
  await save.click()
  await page.reload()
  await expect(save).toHaveAttribute('aria-pressed', 'true')
  await link(page.locator('footer'), 'Saved items').click()
  await save.click()
  await expect(page.getByText('Nothing saved yet')).toBeVisible()
})

test('change quantity, enforce limits, remove item and restore cart', async ({ page }) => {
  await page.goto('/#product/macintosh')
  await expect(button(page, 'Increase quantity')).toBeDisabled()
  await button(page, 'Add to cart').click()
  const dialog = page.getByRole('dialog')
  await expect(button(dialog, 'Increase quantity')).toBeDisabled()
  await page.keyboard.press('Escape')
  await expect(button(page, 'All units in cart')).toBeDisabled()
  await page.reload()
  await button(page, 'Cart, 1 item').click()
  await button(dialog, 'Remove Macintosh 128K').click()
  await expect(dialog.getByText('Your cart is empty')).toBeVisible()
  await button(dialog, 'Close cart').click()
  await expect(button(page, 'Add to cart')).toBeEnabled()
})

test('complete a demo purchase and verify dated history and sold-out item', async ({ page }) => {
  await page.goto('/')
  await button(page, 'Add Walnut Nixie Clock to cart').click()
  const dialog = page.getByRole('dialog')
  await button(dialog, 'Increase quantity').click()
  await expect(dialog).toContainText('$378.00')
  await button(dialog, 'Continue shopping').click()
  await button(page, 'Add Macintosh 128K to cart').click()
  await expect(dialog).toContainText('$927.00')
  await link(dialog, 'Checkout').click()
  await button(page, 'Place demo order').click()
  await expect(page.locator('form :invalid').first()).toBeVisible()
  for (const [field, value] of Object.entries({
    'Full name': 'Test Shopper', Email: 'demo@example.com', 'Street address': '1 Test St',
    City: 'Testville', 'Postal code': '12345', Country: 'Testland',
  })) await page.getByLabel(field).fill(value)
  await button(page, 'Place demo order').click()
  await expect(page.locator('h1')).toHaveText('Order confirmed')
  await link(page.locator('main'), 'Order history').click()
  await page.reload()
  await expect(page.locator('time')).toHaveAttribute('datetime', /^\d{4}-\d{2}-\d{2}T/)
  await expect(page.locator('.panel')).toContainText('$927.00')
  await expect(button(page, 'Cart, 0 items')).toBeVisible()
  await link(page, 'Macintosh 128K').click()
  await expect(button(page, 'Sold out')).toBeDisabled()
})

test('open the featured PhoneWave, then browse all five lab gadgets', async ({ page }) => {
  await page.goto('/')
  await page.locator('.lab-pick').click()
  await expect(page.locator('h1')).toHaveText('PhoneWave (name subject to change)')
  await expect(page.locator('.details')).toContainText('messages to the past')
  await button(page, 'Add to cart').click()
  await expect(page.getByRole('dialog')).toContainText('$120.00')
  await button(page, 'Close cart').click()
  await link(page.locator('.breadcrumbs'), 'Future Gadget Lab').click()
  await expect(page.locator('.product')).toHaveCount(5)
  await expect(page.locator('.grid')).toContainText('Darling you Idiot!')
  await expect(page.locator('.grid')).toContainText('Bit Particle Gun')
})

test('all images load locally and pages fit the viewport', async ({ page }) => {
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  for (const route of ['home', 'shop', 'story', 'product/phonewave', 'product/time-machine', 'saved', 'orders', 'checkout']) {
    await page.goto('/#' + route)
    await page.waitForFunction(route => document.querySelector('main')?.dataset.page === route, route)
    await page.evaluate(async () => {
      await document.fonts.ready
      await Promise.all([...document.images].map(img => {
        img.loading = 'eager'
        return img.decode()
      }))
    })
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), route).toBe(true)
  }
  expect(errors).toEqual([])
})
