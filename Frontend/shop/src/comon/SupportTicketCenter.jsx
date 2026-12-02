import { useCallback, useEffect, useState } from 'react'
import cookie from 'js-cookie'
import api from '../utils/axiosConfig'

const statusLabels = {
  open: 'Open',
  in_progress: 'In progress',
  resolved: 'Resolved',
  closed: 'Closed',
}

function SupportTicketCenter() {
  const isSeller = cookie.get('role')?.toLowerCase() === 'seller'
  const [tickets, setTickets] = useState([])
  const [products, setProducts] = useState([])
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const [statusFilter, setStatusFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [ticketForm, setTicketForm] = useState({
    subject: '',
    category: 'Order',
    productId: '',
    description: '',
  })
  const [replyDrafts, setReplyDrafts] = useState({})

  const loadTickets = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const path = isSeller ? '/user/tickets/seller' : '/user/tickets'
      const response = await api.get(path, {
        params: { page, limit: 10, ...(statusFilter ? { status: statusFilter } : {}) },
      })
      setTickets(response.data.data || [])
      setPages(response.data.pagination?.pages || 1)
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to load support tickets.')
    } finally {
      setLoading(false)
    }
  }, [isSeller, page, statusFilter])

  useEffect(() => {
    loadTickets()
  }, [loadTickets])

  useEffect(() => {
    if (isSeller) return

    api.get('/user/Orders/getOrders')
      .then((response) => {
        const seen = new Set()
        const orderedProducts = (response.data.data || []).flatMap((order) => order.items || [])
          .filter((item) => {
            const id = String(item.productId || '')
            if (!id || seen.has(id)) return false
            seen.add(id)
            return true
          })
          .map((item) => ({ ...item, productId: String(item.productId) }))
        setProducts(orderedProducts)
      })
      .catch((requestError) => {
        setError(requestError.response?.data?.message || 'Unable to load your ordered products.')
      })
  }, [isSeller])

  const updateTicketForm = (event) => {
    const { name, value } = event.target
    setTicketForm((current) => ({ ...current, [name]: value }))
  }

  const createTicket = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    setSuccess('')
    try {
      const payload = { ...ticketForm }
      if (!payload.productId) delete payload.productId
      const response = await api.post('/user/tickets', payload)
      setTicketForm({ subject: '', category: 'Order', productId: '', description: '' })
      setPage(1)
      setSuccess(response.data.message || 'Support ticket created.')
      await loadTickets()
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to create support ticket.')
    } finally {
      setSaving(false)
    }
  }

  const submitReply = async (event, ticket) => {
    event.preventDefault()
    const message = (replyDrafts[ticket._id] || '').trim()
    if (!message && !isSeller) return

    setSaving(true)
    setError('')
    setSuccess('')
    try {
      if (isSeller) {
        await api.patch(`/user/tickets/seller/${ticket._id}`, {
          status: event.currentTarget.elements.status.value,
          ...(message ? { message } : {}),
        })
      } else {
        await api.post(`/user/tickets/${ticket._id}/replies`, { message })
      }
      setReplyDrafts((current) => ({ ...current, [ticket._id]: '' }))
      setSuccess('Reply sent.')
      await loadTickets()
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to send reply.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="support-ticket-center">
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-3">
        <div>
          <h4>{isSeller ? 'Product support tickets' : 'Support tickets'}</h4>
          <p className="mb-0">
            {isSeller
              ? 'View and respond to tickets about products you own.'
              : 'Create a request and follow the conversation here.'}
          </p>
        </div>
        <label className="mb-0">
          <span className="sr-only">Filter by status</span>
          <select
            className="form-control"
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value)
              setPage(1)
            }}
          >
            <option value="">All statuses</option>
            {Object.entries(statusLabels).map(([value, label]) => (
              <option value={value} key={value}>{label}</option>
            ))}
          </select>
        </label>
      </div>

      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      {success && <div className="alert alert-success" role="status">{success}</div>}

      {!isSeller && (
        <form className="card p-3 mb-4 support-ticket-form" onSubmit={createTicket}>
          <h5>Open a support request</h5>
          <div className="row">
            <div className="col-md-6 form-group">
              <label htmlFor="support-subject">Subject</label>
              <input
                id="support-subject"
                className="form-control"
                name="subject"
                value={ticketForm.subject}
                onChange={updateTicketForm}
                maxLength="160"
                required
              />
            </div>
            <div className="col-md-3 form-group">
              <label htmlFor="support-category">Category</label>
              <select
                id="support-category"
                className="form-control"
                name="category"
                value={ticketForm.category}
                onChange={updateTicketForm}
              >
                {['Order', 'Product', 'Payment', 'Delivery', 'Return', 'Other'].map((category) => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>
            <div className="col-md-3 form-group">
              <label htmlFor="support-product">Order product (optional)</label>
              <select
                id="support-product"
                className="form-control"
                name="productId"
                value={ticketForm.productId}
                onChange={updateTicketForm}
              >
                <option value="">General request</option>
                {products.map((product) => (
                  <option value={product.productId} key={product.productId}>
                    {product.name || 'Ordered product'}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-12 form-group">
              <label htmlFor="support-description">How can we help?</label>
              <textarea
                id="support-description"
                className="form-control"
                name="description"
                rows="4"
                maxLength="4000"
                value={ticketForm.description}
                onChange={updateTicketForm}
                required
              />
            </div>
          </div>
          <div>
            <button className="shop-btn" type="submit" disabled={saving}>
              {saving ? 'Submitting...' : 'Create support ticket'}
            </button>
          </div>
        </form>
      )}

      {loading && <p role="status">Loading support tickets...</p>}
      {!loading && !tickets.length && (
        <div className="alert alert-info">
          {isSeller ? 'No product support tickets match this filter.' : 'You have not created any support tickets yet.'}
        </div>
      )}

      {!loading && tickets.map((ticket) => (
        <article className="card p-3 mb-3" key={ticket._id}>
          <div className="d-flex flex-wrap justify-content-between">
            <div>
              <small>Ticket #{String(ticket._id).slice(-6).toUpperCase()}</small>
              <h5 className="mb-1">{ticket.subject || 'Support request'}</h5>
              <p className="mb-1">
                {ticket.category || 'General'}
                {ticket.productName ? ` - ${ticket.productName}` : ''}
              </p>
              {!isSeller && <small>{ticket.name} - {ticket.email}</small>}
            </div>
            <span className="badge badge-secondary align-self-start">
              {statusLabels[ticket.status] || ticket.status} - {ticket.priority || 'normal'}
            </span>
          </div>
          <p className="mt-3 mb-2">{ticket.description}</p>
          {(ticket.messages || ticket.replies || []).map((message, index) => (
            <div className="border rounded p-2 mb-2" key={message._id || `${ticket._id}-${index}`}>
              <div className="d-flex justify-content-between">
                <strong>{message.authorName || message.authorRole || 'Support'}</strong>
                <small>{message.createdAt ? new Date(message.createdAt).toLocaleString() : ''}</small>
              </div>
              <p className="mb-0">{message.message}</p>
            </div>
          ))}
          {(isSeller || !['closed', 'resolved'].includes(ticket.status)) && (
            <form className="mt-2" onSubmit={(event) => submitReply(event, ticket)}>
              {isSeller && (
                <div className="form-group">
                  <label htmlFor={`status-${ticket._id}`}>Update status</label>
                  <select
                    id={`status-${ticket._id}`}
                    className="form-control"
                    name="status"
                    defaultValue={ticket.status}
                  >
                    {Object.entries(statusLabels).map(([value, label]) => (
                      <option value={value} key={value}>{label}</option>
                    ))}
                  </select>
                </div>
              )}
              <div className="form-group">
                <label htmlFor={`reply-${ticket._id}`}>Reply</label>
                <textarea
                  id={`reply-${ticket._id}`}
                  className="form-control"
                  rows="2"
                  maxLength="4000"
                  value={replyDrafts[ticket._id] || ''}
                  onChange={(event) => setReplyDrafts((current) => ({
                    ...current,
                    [ticket._id]: event.target.value,
                  }))}
                  required={!isSeller}
                />
              </div>
              <button type="submit" className="shop-btn" disabled={saving}>
                {saving ? 'Sending...' : 'Send reply'}
              </button>
            </form>
          )}
        </article>
      ))}

      {pages > 1 && (
        <div className="d-flex justify-content-center align-items-center my-4">
          <button className="btn btn-outline-secondary mr-3" disabled={page <= 1} onClick={() => setPage(page - 1)}>
            Previous
          </button>
          <span>Page {page} of {pages}</span>
          <button className="btn btn-outline-secondary ml-3" disabled={page >= pages} onClick={() => setPage(page + 1)}>
            Next
          </button>
        </div>
      )}
    </section>
  )
}

export default SupportTicketCenter
