import { useEffect, useState } from 'react'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import TextField from '@mui/material/TextField'
import MenuItem from '@mui/material/MenuItem'
import { ArrowLeft, ArrowRight, Boxes, Check, ImagePlus, Mail, PackagePlus, Search } from 'lucide-react'
import { Messages } from './Questions'
import { money } from './store'

function ProductForm({ shop }) {
  const [photo, setPhoto] = useState(null)
  const [preview, setPreview] = useState('')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)
  const [created, setCreated] = useState(null)
  const [name, setName] = useState('')
  const [price, setPrice] = useState('')

  useEffect(() => {
    if (!photo) {
      setPreview('')
      return
    }
    const url = URL.createObjectURL(photo)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [photo])

  function choosePhoto(event) {
    const file = event.target.files[0]
    if (!file) return
    event.target.value = ''
    setError('')
    if (!['image/jpeg', 'image/png'].includes(file.type) || file.size > 5 * 1024 * 1024) {
      setError('Choose a JPEG or PNG up to 5 MB.')
      return
    }
    setPhoto(file)
  }

  async function submit(event) {
    event.preventDefault()
    if (pending) return
    const product = Object.fromEntries(new FormData(event.currentTarget))
    product.price = Math.round(Number(product.price) * 100)
    product.stock = Number(product.stock)
    product.archive = Boolean(product.archive)
    const body = new FormData()
    body.append('product', new Blob([JSON.stringify(product)], { type: 'application/json' }))
    if (photo) body.append('photo', photo)
    setPending(true)
    setError('')
    try {
      const saved = await shop.session.post('/admin/products', body)
      shop.refreshProducts()
      setCreated(saved)
      setPhoto(null)
      setName('')
      setPrice('')
    } catch (error) {
      setError(error.message)
    } finally {
      setPending(false)
    }
  }

  if (created) return (
    <div className="created panel" role="status">
      <img src={created.imageUrl} alt="" />
      <div>
        <span className="eyebrow"><Check size={17} />Product added</span>
        <h2>{created.name}</h2>
        <p>{money(created.price)} · {created.stock} in stock</p>
        <div className="row">
          <a className="button" href={'#product/' + created.id}>View product <ArrowRight size={17} /></a>
          <button className="link" onClick={() => setCreated(null)}>Add another</button>
        </div>
      </div>
    </div>
  )

  return (
    <form className="listing-form" onSubmit={submit}>
      <div className="listing-fields">
        <h2>Product details</h2>
        <TextField name="name" label="Product name" value={name} onChange={e => setName(e.target.value)}
          required slotProps={{ htmlInput: { maxLength: 150 } }} />
        <div className="field-pair">
          <TextField select name="category" label="Category" defaultValue="" required>
            {shop.categories.filter(category => category !== 'Archive').map(category =>
              <MenuItem key={category} value={category}>{category}</MenuItem>)}
          </TextField>
          <TextField name="year" label="Year or era" placeholder="1980s" required slotProps={{ htmlInput: { maxLength: 12 } }} />
        </div>
        <div className="field-pair">
          <TextField name="price" label="Price (USD)" type="number" required value={price} onChange={e => setPrice(e.target.value)}
            slotProps={{ htmlInput: { min: 0.01, max: 999999.99, step: 0.01 } }} />
          <TextField name="stock" label="Initial stock" type="number" required
            slotProps={{ htmlInput: { min: 0, max: 99999, step: 1 } }} />
        </div>
        <TextField name="condition" label="Condition" placeholder="Restored" required slotProps={{ htmlInput: { maxLength: 50 } }} />
        <TextField name="detail" label="Key specifications" placeholder="4 digits · Walnut base · USB power" required
          slotProps={{ htmlInput: { maxLength: 255 } }} />
        <TextField name="description" label="Description" multiline minRows={3} required
          slotProps={{ htmlInput: { maxLength: 2000 } }} />
        <label className="stock-check"><input type="checkbox" name="archive" />Include in the Archive collection</label>
      </div>
      <aside className="panel listing-preview">
        <div className="eyebrow"><i aria-hidden="true" />Listing preview</div>
        <img src={preview || '/images/standby.svg'} alt="Product preview" />
        <h3>{name.trim() || 'Product name'}</h3>
        <strong>{money(Math.round(Number(price) * 100))}</strong>
        <div className="row">
          <label className="text-link choose-photo">
            <ImagePlus size={18} />{photo ? 'Change photo' : 'Choose photo'}
            <input type="file" aria-label="Product photo" accept="image/png,image/jpeg" onChange={choosePhoto} />
          </label>
          {photo && <button type="button" className="link" onClick={() => setPhoto(null)}>Remove</button>}
        </div>
        <p className="muted">Optional · JPEG or PNG up to 5 MB</p>
      </aside>
      <div className="publish">
        {error && <p role="alert">{error}</p>}
        <button className="button" disabled={pending}>{pending ? 'Adding…' : 'Add to catalogue'}<ArrowRight size={18} /></button>
      </div>
    </form>
  )
}

function StockRow({ product, shop }) {
  const [value, setValue] = useState(String(product.stock))
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  useEffect(() => { setValue(String(product.stock)) }, [product.stock])

  async function save(event) {
    event.preventDefault()
    if (pending) return
    setPending(true)
    setError('')
    setNotice('')
    try {
      const updated = await shop.session.post('/admin/products/' + product.id + '/stock', {
        expectedStock: product.stock, stock: Number(value),
      })
      setNotice('Saved · ' + updated.stock + ' in stock')
      shop.refreshProducts()
    } catch (error) {
      setError(error.message)
      if (error.status === 409) shop.refreshProducts()
    } finally {
      setPending(false)
    }
  }

  return (
    <form className="stock-row" onSubmit={save} aria-label={product.name}>
      <a href={'#product/' + product.id} className="message-product">
        <img src={product.imageUrl} alt="" />
        <div>{product.name}<span className="muted">{product.category} · {money(product.price)}</span></div>
      </a>
      <span className={product.stock ? 'count-in-stock' : 'count-in-stock out'}>
        {product.stock ? product.stock + ' in stock' : 'Sold out'}
      </span>
      <div className="stock-editor">
        <input type="number" min="0" max="99999" step="1" required aria-label={'Stock for ' + product.name}
          value={value} disabled={pending}
          onChange={event => { setValue(event.target.value); setNotice(''); setError('') }} />
        <button className="button" disabled={pending || value === '' || Number(value) === product.stock}>
          {pending ? 'Saving…' : 'Save'}
        </button>
      </div>
      {error && <p role="alert">{error}</p>}
      {notice && <p className="saved-note" role="status">{notice}</p>}
    </form>
  )
}

function Stock({ shop }) {
  const [search, setSearch] = useState('')
  const [soldOut, setSoldOut] = useState(false)
  const results = shop.inventory.filter(item => (!soldOut || item.stock === 0) &&
    (item.name + ' ' + item.category).toLowerCase().includes(search.trim().toLowerCase()))
  return (
    <div>
      <h2>Stock levels</h2>
      <div className="filters">
        <label className="search">
          <Search size={19} />
          <input type="search" value={search} onChange={e => setSearch(e.target.value)}
            aria-label="Search inventory" placeholder="Search products or categories" />
        </label>
        <label className="stock-check"><input type="checkbox" checked={soldOut}
          onChange={e => setSoldOut(e.target.checked)} />Sold out only</label>
      </div>
      <p className="muted stock-hint">Enter the new total quantity, then save that product.</p>
      {results.map(product => <StockRow key={product.id} product={product} shop={shop} />)}
      {!results.length && <p>No matching products.</p>}
    </div>
  )
}

const tabs = [
  { id: 'add', label: 'Add product', Icon: PackagePlus },
  { id: 'stock', label: 'Stock', Icon: Boxes },
  { id: 'messages', label: 'Messages', Icon: Mail },
]

export default function Admin({ shop, tab }) {
  const active = tabs.some(item => item.id === tab) ? tab : 'add'
  const refresh = shop.refreshProducts
  useEffect(() => {
    if (active === 'stock') refresh()
  }, [active, refresh])

  return (
    <section className="wrap page management">
      <a href="#orders" className="text-link"><ArrowLeft size={17} /> My account</a>
      <h1>Manage shop</h1>
      <Tabs className="admin-tabs" value={active} aria-label="Shop management" variant="fullWidth"
        onChange={(_, id) => { window.location.hash = 'admin?tab=' + id }}>
        {tabs.map(({ id, label, Icon }) => <Tab key={id} value={id} id={'tab-' + id} aria-controls={'panel-' + id}
          icon={<Icon size={19} />} iconPosition="start" label={label} />)}
      </Tabs>
      <div role="tabpanel" id={'panel-' + active} aria-labelledby={'tab-' + active}>
        {active === 'add' && <ProductForm shop={shop} />}
        {active === 'stock' && <Stock shop={shop} />}
        {active === 'messages' && <Messages session={shop.session} />}
      </div>
    </section>
  )
}
