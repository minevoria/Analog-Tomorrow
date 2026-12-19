import { useState } from 'react'
import Drawer from '@mui/material/Drawer'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import { ChevronDown, Heart, Menu as MenuIcon, Search, ShoppingBag, UserRound, X } from 'lucide-react'

function Logo() {
  return <a href="#home" className="logo"><img src="/sun.svg" width="44" height="39" alt="" />Analog Tomorrow</a>
}

export function Header({ shop, page }) {
  const [anchor, setAnchor] = useState(null)
  const [mobileOpen, setMobileOpen] = useState(false)
  const count = shop.items.reduce((sum, item) => sum + item.quantity, 0)
  const accountLabel = shop.session.user ? 'My account' : 'Sign in'
  const openCart = () => shop.setCartOpen(true)
  return (
    <header className="site-header">
      <div className="wrap bar">
        <button className="mobile icon" aria-label="Open menu" onClick={() => setMobileOpen(true)}><MenuIcon /></button>
        <Logo />
        <nav aria-label="Main navigation">
          <a className={['home', 'shop', 'product'].includes(page) ? 'active' : ''} href="#shop">Shop</a>
          <button onClick={event => setAnchor(event.currentTarget)} aria-expanded={Boolean(anchor)} aria-haspopup="menu">
            Collections <ChevronDown size={15} />
          </button>
          <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={() => setAnchor(null)}>
            {shop.categories.map(category => (
              <MenuItem key={category} component="a" href={'#shop?category=' + category}
                onClick={() => setAnchor(null)}>{category}</MenuItem>
            ))}
          </Menu>
          <a className={page === 'story' ? 'active' : ''} href="#story">Our Story</a>
          {shop.session.user?.role === 'ADMIN' &&
            <a className={page === 'admin' ? 'active' : ''} href="#admin">Admin</a>}
        </nav>
        <div className="actions">
          <a className="icon" href="#search" aria-label="Search products" title="Search"><Search /></a>
          <a className="icon desktop" href="#saved" aria-label="Saved items" title="Saved items">
            <Heart />{shop.saved.length > 0 && <span className="saved-dot" />}
          </a>
          <a className="icon desktop" href="#orders" aria-label={accountLabel} title={accountLabel}>
            <UserRound />{shop.session.user && <span className="saved-dot online" />}
          </a>
          <button className="cart-toggle" onClick={openCart} aria-label={'Cart, ' + count + (count === 1 ? ' item' : ' items')}>
            <ShoppingBag /><span className="desktop">Cart</span><span className="count">{count}</span>
          </button>
        </div>
      </div>
      <Drawer open={mobileOpen} onClose={() => setMobileOpen(false)}>
        <div className="mobile-menu" onClick={e => { if (e.target.closest('a')) setMobileOpen(false) }}>
          <div className="row"><Logo /><button className="icon" aria-label="Close menu" onClick={() => setMobileOpen(false)}><X /></button></div>
          <a href="#shop">Shop all products</a>
          <a href="#saved">Saved items ({shop.saved.length})</a>
          <a href="#orders">{accountLabel}</a>
          {shop.session.user?.role === 'ADMIN' && <a href="#admin">Manage shop</a>}
          <a href="#story">Our Story</a>
          <span className="label">Collections</span>
          {shop.categories.map(category => <a key={category} href={'#shop?category=' + category}>{category}</a>)}
        </div>
      </Drawer>
    </header>
  )
}

export function Footer() {
  return (
    <footer>
      <div className="wrap">
        <div className="row">
          <Logo />
          <a href="#shop">Shop</a>
          <a href="#story">Our Story</a>
          <a href="#saved">Saved items</a>
          <a href="#orders">Order history</a>
        </div>
        <div className="row fine"><span>© 2026 Analog Tomorrow</span><span>Demo store · USD</span></div>
      </div>
    </footer>
  )
}
