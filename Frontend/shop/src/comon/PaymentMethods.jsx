import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../utils/axiosConfig'

function PaymentMethods() {
  const [methods, setMethods] = useState({ cod: true, razorpay: false })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    api.get('/user/Orders/payment-methods')
      .then((response) => {
        if (!response.data?.success) {
          throw new Error(response.data?.message || 'Unable to load payment methods')
        }
        if (active) {
          setMethods({
            cod: Boolean(response.data.data?.cod),
            razorpay: Boolean(response.data.data?.razorpay),
          })
          setError('')
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.response?.data?.message || requestError.message || 'Unable to load payment methods')
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const availableMethods = [
    ...(methods.razorpay ? [{
      id: 'online',
      title: 'Online Payment',
      detail: 'Pay securely with cards, UPI, netbanking, or wallets through Razorpay.',
      badge: 'R',
      checkoutLabel: 'Choose online',
    }] : []),
    ...(methods.cod ? [{
      id: 'cod',
      title: 'Cash on Delivery',
      detail: 'Pay in cash when your order is delivered.',
      badge: '₹',
      checkoutLabel: 'Choose COD',
    }] : []),
  ]

  return (
    <section className="payment-section" aria-labelledby="available-payment-methods">
      <h2 className="visually-hidden" id="available-payment-methods">Available payment methods</h2>
      {error && <p className="paragraph" role="alert">{error}</p>}
      {loading && <p className="paragraph" role="status">Loading available payment methods...</p>}
      {!loading && availableMethods.map((method, index) => (
        <div key={method.id}>
          {index > 0 && <hr />}
          <div className="wrapper">
            <div className="wrapper-item">
              <div
                className="wrapper-img"
                aria-hidden="true"
                style={{
                  width: 56,
                  height: 56,
                  flex: '0 0 56px',
                  display: 'grid',
                  placeItems: 'center',
                  borderRadius: '50%',
                  background: '#f4f1f5',
                  color: '#ae1c9a',
                  fontSize: 24,
                  fontWeight: 700,
                }}
              >
                {method.badge}
              </div>
              <div className="wrapper-content">
                <h3 className="heading">{method.title}</h3>
                <p className="paragraph">{method.detail}</p>
                <p className="verified">Enabled for checkout</p>
              </div>
            </div>
            <Link
              className="shop-btn"
              to="/checkout"
              state={{ paymentMethod: method.id }}
            >
              {method.checkoutLabel}
            </Link>
          </div>
        </div>
      ))}
      {!loading && !availableMethods.length && !error && (
        <p className="paragraph" role="status">No payment methods are currently available. Please contact support.</p>
      )}
      <p className="paragraph mt-3">
        Payment details are entered securely at checkout. Shopus does not store card numbers or security codes.
      </p>
    </section>
  )
}

export default PaymentMethods
