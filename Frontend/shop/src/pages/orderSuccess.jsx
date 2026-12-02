import React, { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Header from '../comon/header'
import Footer from '../comon/footer'
import api from '../utils/axiosConfig'
import GetToken from '../utils/getToken'

function OrderSuccess() {
  const location = useLocation()
  const navigate = useNavigate()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)

  let orderId = location.state?.orderId
  let totalFromState = location.state?.total
  let paymentMethod = order?.paymentMethod || location.state?.paymentMethod || 'cod'
  let paymentLabel = paymentMethod === 'razorpay' ? 'Razorpay' : 'Cash on Delivery'

  useEffect(() => {
    if (!GetToken()) {
      navigate('/login', { state: { from: '/order-success' } })
      return
    }

    if (!orderId) {
      navigate('/userDashboard')
      return
    }

    FetchOrder()
  }, [])

  let FetchOrder = async () => {
    try {
      setLoading(true)
      let response = await api.get(`/user/Orders/getOrder/${orderId}`)
      if (response?.data?.success) {
        setOrder(response.data.data)
      }
    } catch (error) {
      console.log(error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Header />
      <section className="blog about-blog">
        <div className="container">
          <div className="blog-bradcrum">
            <span><Link to="/">Home</Link></span>
            <span className="devider">/</span>
            <span><Link to="/order-success">Order Success</Link></span>
          </div>
          <div className="blog-heading about-heading">
            <h1 className="heading">Order Placed</h1>
          </div>
        </div>
      </section>

      <section className="order product footer-padding">
        <div className="container">
          <div className="order-title text-center">
            <h5 className="wrapper-heading">Thank you for your order!</h5>
            <p className="paragraph">
              {paymentMethod === 'razorpay'
                ? 'Your payment was successful and your order has been placed.'
                : 'Your order has been placed successfully with Cash on Delivery.'}
            </p>

            {loading ? (
              <p className="paragraph">Loading order details...</p>
            ) : (
              <div className="login-section" style={{ maxWidth: 520, margin: '30px auto', textAlign: 'left' }}>
                <div className="review-form">
                  <p className="paragraph">
                    Order ID:{' '}
                    <span className="inner-text">
                      #{order?._id || orderId}
                    </span>
                  </p>
                  <p className="paragraph">
                    Payment Method: <span className="inner-text">{paymentLabel}</span>
                  </p>
                  {paymentMethod === 'razorpay' && (
                    <p className="paragraph">
                      Payment Status: <span className="inner-text">{order?.paymentStatus || 'paid'}</span>
                    </p>
                  )}
                  <p className="paragraph">
                    Status:{' '}
                    <span className="inner-text">
                      {order?.orderStatus || 'placed'}
                    </span>
                  </p>
                  <p className="paragraph">
                    Total:{' '}
                    <span className="inner-text">
                      ₹{order?.total ?? totalFromState ?? 0}
                    </span>
                  </p>

                  {order?.items?.length > 0 && (
                    <ul className="product-list" style={{ marginTop: 16 }}>
                      {order.items.map((item) => (
                        <li key={item.productId} style={{ marginBottom: 8 }}>
                          <strong>{item.name}</strong> x{item.quantity} — ₹{item.total}
                        </li>
                      ))}
                    </ul>
                  )}

                  <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 24 }}>
                    <Link to="/userDashboard" className="shop-btn">
                      View My Orders
                    </Link>
                    <Link to="/shop" className="shop-btn">
                      Continue Shopping
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
      <Footer />
    </>
  )
}

export default OrderSuccess
