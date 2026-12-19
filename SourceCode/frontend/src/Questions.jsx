import { useEffect, useRef, useState } from 'react'
import TextField from '@mui/material/TextField'
import { ArrowRight, MessageCircle, RefreshCw, Send } from 'lucide-react'

function useQuestions(read, admin = false) {
  const [messages, setMessages] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    setError('')
    setLoading(true)
    read(admin ? '/admin/questions' : '/questions', signal)
      .then(data => { if (!signal.aborted) setMessages(data) })
      .catch(error => { if (!signal.aborted) setError(error.message) })
      .finally(() => { if (!signal.aborted) setLoading(false) })
    return () => controller.abort()
  }, [read, admin, attempt])

  return { messages, setMessages, loading, error, reload: () => setAttempt(value => value + 1) }
}

function Refresh({ inbox }) {
  return (
    <button type="button" className="text-link" onClick={inbox.reload} disabled={inbox.loading}>
      <RefreshCw size={15} /> Refresh
    </button>
  )
}

function MessageForm({ label, button, send, limit, autoFocus }) {
  const [value, setValue] = useState('')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  async function submit(event) {
    event.preventDefault()
    if (!value.trim() || pending) return
    setPending(true)
    setError('')
    try {
      await send(value.trim())
      setValue('')
    } catch (error) {
      setError(error.message)
    } finally {
      setPending(false)
    }
  }

  return (
    <form className="message-form" onSubmit={submit}>
      <TextField label={label} value={value} required multiline minRows={2} fullWidth autoFocus={autoFocus}
        onChange={e => setValue(e.target.value)} disabled={pending} slotProps={{ htmlInput: { maxLength: limit } }} />
      {error && <p role="alert">{error}</p>}
      <div className="row">
        <span className="muted">{value.length} / {limit}</span>
        <button className="button" disabled={pending || !value.trim()}>{pending ? 'Sending…' : button}<Send size={16} /></button>
      </div>
    </form>
  )
}

function Message({ message, children }) {
  const date = value => new Date(value).toLocaleDateString('en-US', { dateStyle: 'medium' })
  return (
    <article className="message">
      <div className="row">
        <a className="message-product" href={'#product/' + message.productId}>
          <img src={message.imageUrl} alt="" />{message.productName}
        </a>
        <time className="muted" dateTime={message.askedAt}>{date(message.askedAt)}</time>
      </div>
      <p>{message.question}</p>
      {message.answer ? (
        <div className="answer">
          <span className="label">Shop reply · {date(message.answeredAt)}</span>
          <p>{message.answer}</p>
        </div>
      ) : children || <span className="label waiting">Awaiting reply</span>}
    </article>
  )
}

export function ProductQuestions({ product, shop, asking }) {
  const [open, setOpen] = useState(asking)
  const section = useRef(null)
  useEffect(() => {
    if (asking) {
      setOpen(true)
      section.current?.scrollIntoView({ block: 'center' })
    }
  }, [asking])

  return (
    <section className="product-questions" ref={section}>
      <div className="question-heading">
        <div>
          <h2>Questions about this item?</h2>
          <p>Send a private message to the shop. Find replies here or in your account.</p>
        </div>
        {!shop.session.user ? (
          <a className="text-link" href={'#ask/' + product.id}>Sign in to ask <ArrowRight size={17} /></a>
        ) : (
          <button className="text-link" onClick={() => setOpen(!open)} aria-expanded={open}>
            <MessageCircle size={18} /> {open ? 'Close form' : 'Ask a question'}
          </button>
        )}
      </div>
      {shop.session.user && <MyQuestions session={shop.session} productId={product.id} open={open}
        onSent={() => setOpen(false)} />}
    </section>
  )
}

export function MyQuestions({ session, productId, open, onSent }) {
  const inbox = useQuestions(session.read)
  const [sent, setSent] = useState(false)
  const messages = inbox.messages.filter(item => !productId || item.productId === productId)

  async function ask(question) {
    const saved = await session.post('/questions', { productId, question })
    inbox.setMessages(previous => [saved, ...previous])
    setSent(true)
    onSent()
  }

  return (
    <div className="my-questions">
      {open &&
        <MessageForm label="Your question" button="Send question" limit={500} send={ask} autoFocus />}
      {sent && !open && <p className="saved-note" role="status">Question sent to the shop.</p>}
      {(!productId || messages.length > 0 || inbox.error) && (
        <div className="row">
          <h2>Your questions</h2>
          {!open && <Refresh inbox={inbox} />}
        </div>
      )}
      {inbox.error ? <p role="alert">{inbox.error}</p> :
        messages.map(message => <Message key={message.id} message={message} />)}
      {!productId && !messages.length && !inbox.loading && !inbox.error &&
        <p>Ask a question on any product page to start a conversation.</p>}
    </div>
  )
}

export function Messages({ session }) {
  const inbox = useQuestions(session.read, true)
  const [answered, setAnswered] = useState(false)
  const [notice, setNotice] = useState('')
  const pending = inbox.messages.filter(message => !message.answer)
  const replies = inbox.messages.filter(message => message.answer)
  const visible = answered ? replies : pending

  async function reply(message, answer) {
    const updated = await session.post('/admin/questions/' + message.id + '/reply', { answer })
    inbox.setMessages(messages => messages.map(item => item.id === updated.id ? updated : item))
    setNotice('Reply sent for ' + message.productName + '.')
  }

  return (
    <div className="inbox">
      <div className="row">
        <h2>Customer messages</h2>
        <Refresh inbox={inbox} />
      </div>
      <div className="categories">
        <button aria-pressed={!answered} onClick={() => setAnswered(false)}>Waiting ({pending.length})</button>
        <button aria-pressed={answered} onClick={() => setAnswered(true)}>Answered ({replies.length})</button>
      </div>
      {notice && <p className="saved-note" role="status">{notice}</p>}
      {inbox.error ? <p role="alert">{inbox.error}</p> : visible.map(message => (
        <Message key={message.id} message={message}>
          <MessageForm label="Your reply" button="Send reply" limit={1000}
            send={answer => reply(message, answer)} />
        </Message>
      ))}
      {!inbox.loading && !inbox.error && !visible.length && (
        <div className="panel quiet-inbox">
          <MessageCircle size={26} />
          <p>{answered ? 'Replies you send will appear here.' : 'No questions waiting for a reply.'}</p>
        </div>
      )}
    </div>
  )
}
