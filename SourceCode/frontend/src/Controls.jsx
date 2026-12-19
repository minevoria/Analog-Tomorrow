import { ArrowRight, Heart, Minus, Plus } from 'lucide-react'

export function ShopLink({ children = 'Shop all products' }) {
  return <a className="button" href="#shop">{children} <ArrowRight size={19} /></a>
}

export function Favorite({ product, shop }) {
  const saved = shop.saved.includes(product.id)
  return (
    <button className="icon favorite" onClick={() => shop.toggleSaved(product.id)}
      aria-label={'Save ' + product.name} aria-pressed={saved}
      title={saved ? 'Remove from saved' : 'Save for later'}>
      <Heart size={19} fill={saved ? 'currentColor' : 'none'} />
    </button>
  )
}

export function Quantity({ value, max, onChange, name }) {
  return (
    <div className="quantity" role="group" aria-label={'Quantity for ' + name}>
      <button disabled={value <= 1} onClick={() => onChange(value - 1)} aria-label="Decrease quantity"><Minus size={16} /></button>
      <span aria-live="polite">{value}</span>
      <button disabled={value >= max} onClick={() => onChange(value + 1)} aria-label="Increase quantity"><Plus size={16} /></button>
    </div>
  )
}

export function Empty({ title, children }) {
  return <div className="empty"><h2>{title}</h2><p>{children}</p><ShopLink /></div>
}
