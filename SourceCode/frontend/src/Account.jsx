import { useEffect, useState } from 'react'
import TextField from '@mui/material/TextField'
import { ArrowRight, Eye, EyeOff, LogOut } from 'lucide-react'

export function SignIn({ shop, checkout, asking }) {
  const [register, setRegister] = useState(false)
  const [visible, setVisible] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const action = register ? 'Create account' : 'Sign in'

  async function submit(event) {
    event.preventDefault()
    if (pending) return
    const form = new FormData(event.currentTarget)
    setPending(true)
    setError('')
    try {
      await shop.authenticate(register ? 'register' : 'login', {
        email: form.get('email').trim(),
        password: form.get('password'),
      })
    } catch (error) {
      setError(error.message)
    } finally {
      setPending(false)
    }
  }

  return (
    <section className="wrap page sign-in">
      <div>
        <span className="eyebrow"><i aria-hidden="true" />{checkout ? 'Checkout' : 'Your account'}</span>
        <h1>{register ? 'Create an account' : 'Welcome back'}</h1>
        <p>{asking ? action + ' to send the shop a private question.' : checkout ? action + ' to finish checking out. Your cart is saved.'
          : register ? 'Keep your receipts together and revisit past finds.'
          : 'Sign in to view your orders and pick up where you left off.'}</p>
        <form onSubmit={submit}>
          <TextField label="Email" name="email" type="email" autoComplete="username" required
            slotProps={{ htmlInput: { maxLength: 254 } }} />
          <TextField label="Password" name="password" type={visible ? 'text' : 'password'} required
            autoComplete={register ? 'new-password' : 'current-password'}
            helperText={register ? 'Use at least 8 characters.' : null}
            slotProps={{
              htmlInput: { minLength: 8, maxLength: 128 },
              input: {
                endAdornment: <button type="button" className="icon" aria-label={visible ? 'Hide password' : 'Show password'}
                  onClick={() => setVisible(!visible)}>{visible ? <EyeOff size={19} /> : <Eye size={19} />}</button>,
              },
            }} />
          {error && <p role="alert">{error}</p>}
          <button className="button" disabled={pending}>{pending ? 'Please wait…' : action}<ArrowRight size={18} /></button>
        </form>
        <p className="switch-account">
          {register ? 'Already have an account?' : 'New to Analog Tomorrow?'}{' '}
          <button type="button" className="link" disabled={pending}
            onClick={() => { setRegister(!register); setVisible(false); setError('') }}>
            {register ? 'Sign in' : 'Create account'}
          </button>
        </p>
        {shop.session.local && <p className="muted">Local demo · Use a sample email and password.</p>}
      </div>
      <img src="/images/workbench.webp" alt="" />
    </section>
  )
}

function AdminOverview({ read }) {
  const [overview, setOverview] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => {
    const controller = new AbortController()
    read('/admin/overview', controller.signal).then(setOverview).catch(error => {
      if (!controller.signal.aborted) setError(error.message)
    })
    return () => controller.abort()
  }, [read])
  if (error) return <p role="alert">{error}</p>
  if (!overview) return null
  return (
    <section className="admin-overview">
      <span className="eyebrow"><i aria-hidden="true" />Shop overview</span>
      <dl>
        <div><dt>Products</dt><dd>{overview.products}</dd></div>
        <div><dt>Sold out</dt><dd>{overview.soldOut}</dd></div>
        <div><dt>Orders</dt><dd>{overview.orders}</dd></div>
      </dl>
      <a className="text-link" href="#admin">Manage shop <ArrowRight size={17} /></a>
    </section>
  )
}

export function Account({ shop }) {
  const { user, read } = shop.session
  const [error, setError] = useState('')
  async function logout() {
    try {
      await shop.authenticate('logout')
    } catch (error) {
      setError(error.message)
    }
  }
  return (
    <>
      <div className="row account">
        <div>
          <span className="eyebrow"><i aria-hidden="true" />{user.role === 'ADMIN' ? 'Administrator' : 'Your account'}</span>
          <p>{user.email}</p>
        </div>
        <button className="text-link" onClick={logout}>Sign out <LogOut size={16} /></button>
      </div>
      {error && <p role="alert">{error}</p>}
      {user.role === 'ADMIN' && <AdminOverview read={read} />}
    </>
  )
}
