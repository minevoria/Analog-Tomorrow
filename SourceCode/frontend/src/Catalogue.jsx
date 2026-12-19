import { ProductQuestions } from './Questions'
import { useState } from 'react'
import { ArrowRight, ArrowUpRight, ChevronDown, Plus, Search, ShoppingBag } from 'lucide-react'
import { filterProducts, money, orderLimit } from './store'
import { Empty, Favorite, Quantity, ShopLink } from './Controls'

function ProductGrid({ items, shop }) {
  return (
    <div className="grid">
      {items.map(product => {
        const inCart = shop.cart[product.id] ?? 0
        const atLimit = inCart >= orderLimit(product)
        return (
          <article key={product.id} className="product">
            <a href={'#product/' + product.id}>
              <div className="photo">
                <img src={product.imageUrl} alt="" width="672" height="600" loading="lazy" />
                {product.stock === 0 && <span className="sold label">Sold out</span>}
              </div>
              <div className="product-copy">
                <div className="label">{product.category === 'Future Gadget Lab' ? 'Lab' : product.category} <span>/</span> {product.year}</div>
                <h3>{product.name}</h3>
                <strong>{money(product.price)}</strong>
              </div>
            </a>
            <Favorite product={product} shop={shop} />
            {product.stock > 0 && <button className="icon quick" aria-label={'Add ' + product.name + ' to cart'}
              title={atLimit ? 'Maximum quantity in cart' : 'Add to cart'}
              disabled={atLimit} onClick={() => shop.add(product)}><Plus size={20} /></button>}
          </article>
        )
      })}
    </div>
  )
}

export function Home({ shop }) {
  const lab = shop.inventory.filter(p => p.category === 'Future Gadget Lab')
  const phonewave = lab.find(p => p.id === 'phonewave')
  return (
    <>
      <section className="hero">
        <img src="/images/desk.webp" alt="" fetchPriority="high" />
        <div className="wrap">
          <div className="hero-copy">
            <div className="eyebrow"><i aria-hidden="true" /> Retro tech store</div>
            <h1>The future,<br /><em>as we remember it.</em></h1>
            <p>Retro-futuristic gadgets, vintage electronics, and digital curiosities for your desk.</p>
            <ShopLink>Shop the collection</ShopLink>
          </div>
          <a className="pictured" href="#product/macintosh"><span /> Macintosh 128K <ArrowUpRight size={15} /></a>
        </div>
      </section>
      <section className="wrap featured">
        <div className="row section-heading">
          <h2>Featured finds</h2>
          <a href="#shop" className="text-link">View all products <ArrowRight size={18} /></a>
        </div>
        <ProductGrid items={shop.inventory.slice(0, 4)} shop={shop} />
      </section>
      <section className="wrap featured archive-section">
        <div className="row section-heading">
          <h2>From the archive</h2>
          <a href="#shop?category=Archive" className="text-link">View archive <ArrowRight size={18} /></a>
        </div>
        <ProductGrid items={shop.inventory.filter(p => p.archive).slice(0, 4)} shop={shop} />
      </section>
      <section className="wrap featured archive-section">
        <div className="row section-heading">
          <h2>Future Gadget Lab</h2>
          <a href="#shop?category=Future+Gadget+Lab" className="text-link">Visit the lab <ArrowRight size={18} /></a>
        </div>
        {phonewave && (
          <a className="lab-pick" href="#product/phonewave">
            <img src="/images/phonewave.webp" alt="" loading="lazy" width="852" height="480" />
            <div>
              <div className="eyebrow"><i aria-hidden="true" /> Future Gadget No. 8</div>
              <h3>PhoneWave <em>(name subject to change)</em></h3>
              <p>Reheat your dinner. Text your past self. Please keep bananas away from the prototype.</p>
              <span className="text-link">View prototype · {money(phonewave.price)} <ArrowRight size={18} /></span>
            </div>
          </a>
        )}
        <ProductGrid items={lab.filter(p => p !== phonewave)} shop={shop} />
      </section>
      <section className="wrap about">
        <img src="/images/workbench.webp" loading="lazy" width="1200" height="800" alt="Vintage keyboard being restored on a sunlit workbench" />
        <div>
          <div className="eyebrow"><i aria-hidden="true" /> Our story</div>
          <h2>Made to be kept.</h2>
          <p>Somewhere between a repair bench and a design shop, we collect the things that made us fall in love with technology in the first place.</p>
          <a href="#story" className="text-link">Meet Analog Tomorrow <ArrowRight size={18} /></a>
        </div>
      </section>
    </>
  )
}

export function Story() {
  return (
    <article className="wrap page story">
      <div>
        <div className="eyebrow"><i aria-hidden="true" /> Our story</div>
        <h1>Made to be kept.</h1>
        <p>Analog Tomorrow started with a broken keyboard, a tiny screwdriver and an afternoon that turned into a weekend.</p>
        <p>Under the yellowed plastic was a row of switches that could be cleaned, repaired and put back to work. That small discovery turned into a habit of taking old things apart and finding a place for them on our desks again.</p>
        <p>Today, we put vintage computers and retired silicon alongside new objects built in the same spirit. A clock with glowing glass tubes belongs next to a stack of floppies here. We hope you find something worth keeping, too.</p>
        <ShopLink />
      </div>
      <img src="/images/workbench.webp" alt="A sunny desk with coffee, keycaps and a disassembled keyboard" />
    </article>
  )
}

export function Catalogue({ shop, filters, updateFilters, searching }) {
  const result = filterProducts(shop.inventory, filters)
  const change = patch => updateFilters({ ...filters, ...patch })
  const reset = () => updateFilters({})
  return (
    <div className="wrap page">
      <h1>{searching ? 'Search the shop' : 'Shop the collection'}</h1>
      <div className="filters">
        <label className="search">
          <Search size={20} />
          <input type="search" aria-label="Search catalogue" placeholder="Search products..." autoFocus={searching}
            value={filters.q || ''} onChange={e => change({ q: e.target.value })} />
        </label>
        <label className="stock-check">
          <input type="checkbox" checked={Boolean(filters.available)} onChange={e => change({ available: e.target.checked })} />
          In stock only
        </label>
        <label className="sort">
          <select aria-label="Sort by" value={filters.sort || ''} onChange={e => change({ sort: e.target.value })}>
            <option value="">Featured</option>
            <option value="low">Price: low to high</option>
            <option value="high">Price: high to low</option>
            <option value="year">Oldest first</option>
          </select>
          <ChevronDown size={17} />
        </label>
      </div>
      <div className="categories">
        {['', ...shop.categories].map(category => (
          <button key={category} aria-pressed={(filters.category || '') === category}
            onClick={() => change({ category })}>{category || 'All items'}</button>
        ))}
      </div>
      <div className="row results">
        <span aria-live="polite">{result.length} {result.length === 1 ? 'product' : 'products'}</span>
        {Object.keys(filters).length > 0 && <button className="link" onClick={reset}>Reset filters</button>}
      </div>
      {result.length ? <ProductGrid items={result} shop={shop} /> :
        <div className="empty"><h2>No matches</h2><p>Try another search or reset your filters.</p></div>}
    </div>
  )
}

export function Saved({ shop }) {
  const items = shop.inventory.filter(product => shop.saved.includes(product.id))
  return (
    <div className="wrap page">
      <h1>Saved items</h1>
      {items.length ? <ProductGrid items={items} shop={shop} /> :
        <Empty title="Nothing saved yet">Select the heart on a product to keep it here.</Empty>}
    </div>
  )
}

export function ProductDetails({ product, shop, asking }) {
  const [quantity, setQuantity] = useState(1)
  const inCart = shop.cart[product.id] ?? 0
  const limit = orderLimit(product)
  const max = limit - inCart
  const limitLabel = product.stock > limit ? 'Order limit reached' : 'All units in cart'
  const value = Math.min(max, quantity)
  const related = shop.inventory.filter(p => p.id !== product.id && p.category === product.category)
  return (
    <div className="wrap page">
      <div className="breadcrumbs">
        <a href="#shop">Shop</a> / <a href={'#shop?category=' + product.category}>{product.category}</a> / {product.name}
      </div>
      <article className="details">
        <div className="photo">
          <img src={product.imageUrl} alt={product.name} />
          <Favorite product={product} shop={shop} />
        </div>
        <div>
          <div className="eyebrow"><i aria-hidden="true" /> {product.condition} · {product.year}</div>
          <h1>{product.name}</h1>
          <strong className="price">{money(product.price)}</strong>
          <p>{product.description}</p>
          <p className="spec">{product.detail}</p>
          <p className="stock">
            {product.stock > 0 ? product.stock + ' in stock' : 'Sold out'}
            {product.stock > limit && ' · Limit ' + limit + ' per order'}
            {inCart > 0 && ' · ' + inCart + ' in cart'}
          </p>
          <div className="buy">
            {max > 0 && <Quantity value={value} max={max} onChange={setQuantity} name={product.name} />}
            <button className="button" disabled={max <= 0} onClick={() => { shop.add(product, value); setQuantity(1) }}>
              <ShoppingBag size={19} /> {max > 0 ? 'Add to cart' : product.stock ? limitLabel : 'Sold out'}
            </button>
          </div>
        </div>
      </article>
      <ProductQuestions product={product} shop={shop} asking={asking} />
      {related.length > 0 && (
        <>
          <h2>More in {product.category}</h2>
          <ProductGrid items={related} shop={shop} />
        </>
      )}
    </div>
  )
}
