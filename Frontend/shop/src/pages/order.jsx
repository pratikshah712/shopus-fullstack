import { useState } from 'react'
import { Link } from 'react-router-dom'
import Header from '../comon/header'
import Footer from '../comon/footer'
import api from '../utils/axiosConfig'

function Order() {
  const [orderId, setOrderId] = useState('')
  const [order, setOrder] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const trackOrder = async (event) => {
    event.preventDefault()
    setError('')
    setOrder(null)
    try {
      setLoading(true)
      const response = await api.get(`/user/Orders/getOrder/${encodeURIComponent(orderId.trim())}`)
      setOrder(response.data.data)
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to find this order')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Header />
      <section className="blog about-blog">
        <div className="container">
          <div className="blog-bradcrum"><Link to="/">Home</Link><span className="devider">/</span><span>Track order</span></div>
          <div className="blog-heading about-heading"><h1 className="heading">Track your order</h1></div>
        </div>
      </section>
      <section className="order product footer-padding">
        <div className="container">
          <div className="order-title">
            <h2 className="wrapper-heading">Order status</h2>
            <p className="paragraph">Enter the order ID shown in your order history. Sign in with the account used to place the order.</p>
            <form className="review-form" onSubmit={trackOrder}>
              <label className="form-label" htmlFor="order-id">Order ID</label>
              <input id="order-id" className="form-control mb-3" value={orderId} onChange={(event) => setOrderId(event.target.value)} required />
              <button className="shop-btn" type="submit" disabled={loading}>{loading ? 'Checking...' : 'Track order'}</button>
            </form>
            {error && <p className="paragraph mt-3" role="alert">{error}</p>}
            {order && (
              <article className="review-form mt-4 text-start">
                <h3>Order #{String(order._id)}</h3>
                <p>Status: <strong>{order.orderStatus}</strong></p>
                <p>Payment: {order.paymentMethod} · {order.paymentStatus}</p>
                <p>Total: ₹{order.total}</p>
                {order.tracking && (
                  <>
                    <p>Carrier: {order.tracking.carrier}</p>
                    <p>Tracking number: <strong>{order.tracking.trackingNumber}</strong></p>
                    <p>Shipped: {new Date(order.tracking.shippedAt).toLocaleDateString()}</p>
                  </>
                )}
              </article>
            )}
          </div>
        </div>
      </section>
      <Footer />
    </>
  )
}

export default Order
