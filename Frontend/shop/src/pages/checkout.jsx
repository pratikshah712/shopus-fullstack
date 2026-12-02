import React, { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Header from '../comon/header'
import Footer from '../comon/footer'
import api from '../utils/axiosConfig'
import GetToken from '../utils/getToken'
import getRole from '../utils/getRole'
import { clearStoredCODAttemptKey, getOrCreateCODAttemptKey } from '../utils/codCheckoutAttempt'

const loadRazorpay = () => new Promise((resolve, reject) => {
  if (window.Razorpay) {
    resolve()
    return
  }

  const script = document.createElement('script')
  script.src = 'https://checkout.razorpay.com/v1/checkout.js'
  script.onload = () => resolve()
  script.onerror = () => reject(new Error('Unable to load Razorpay checkout. Please try again.'))
  document.body.appendChild(script)
})

function Checkout() {
  const navigate = useNavigate()
  const location = useLocation()
  const [paymentMethod, setPaymentMethod] = useState(
    location.state?.paymentMethod === 'online' ? 'online' : 'cod'
  )
  const [cart, setCart] = useState([])
  const [savedAddresses, setSavedAddresses] = useState([])
  const [loading, setLoading] = useState(true)
  const [placing, setPlacing] = useState(false)
  const [shipDifferent, setShipDifferent] = useState(false)
  const placingRef = useRef(false)
  const codAttemptKey = useRef(null)

  const clearCODAttempt = () => {
    clearStoredCODAttemptKey(window.sessionStorage, codAttemptKey)
  }

  const getCODAttemptKey = () => {
    return getOrCreateCODAttemptKey(
      window.sessionStorage,
      () => `cod-${window.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2, 14)}`}`,
      codAttemptKey,
    )
  }

  const [billing, setBilling] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    country: 'India',
    address: '',
    city: 'Delhi',
    zip: '',
  })

  const [shipping, setShipping] = useState({
    address: '',
    city: '',
    zip: '',
    country: 'India',
  })

  useEffect(() => {
    let token = GetToken()
    let role = getRole()

    if (!token || role !== 'User') {
      alert('Please login with a user account to checkout')
      navigate('/login', { state: { from: '/checkout' } })
      return
    }

    FetchCart()
    FetchProfile().then(FetchAddresses)
  }, [])

  let FetchCart = async () => {
    try {
      setLoading(true)
      let response = await api.get('/user/Cart/getcarts')
      let items = response?.data?.data || []
      setCart(items)

      if (!items.length) {
        alert('Your cart is empty')
        navigate('/cart')
      }
    } catch (error) {
      console.log(error)
      if (error.response?.status !== 401) {
        alert(error.response?.data?.message || 'Failed to load cart')
        navigate('/cart')
      }
    } finally {
      setLoading(false)
    }
  }

  let FetchProfile = async () => {
    try {
      let response = await api.get('/users/profile')
      let user = response?.data?.data
      if (!user) return

      let nameParts = (user.username || '').trim().split(/\s+/)
      setBilling((prev) => ({
        ...prev,
        firstName: nameParts[0] || '',
        lastName: nameParts.slice(1).join(' ') || '',
        email: user.email || '',
        phone: user.phone || '',
      }))
    } catch (error) {
      console.log(error)
    }
  }

  let FetchAddresses = async () => {
    try {
      let response = await api.get('/users/addresses')
      let addresses = response?.data?.data || []
      setSavedAddresses(addresses)
      let defaultAddress = addresses.find((address) => address.isDefault)
      if (defaultAddress) applySavedAddress(defaultAddress)
    } catch (error) {
      console.error('Failed to load saved addresses', error)
    }
  }

  let applySavedAddress = (address) => {
    clearCODAttempt()
    let nameParts = String(address.recipient || '').trim().split(/\s+/)
    setBilling((current) => ({
      ...current,
      firstName: nameParts[0] || current.firstName,
      lastName: nameParts.slice(1).join(' ') || current.lastName,
      phone: address.phone || current.phone,
      country: address.country || current.country,
      address: address.address || current.address,
      city: address.city || current.city,
      zip: address.postalCode || current.zip,
    }))
  }

  let handleBillingChange = (e) => {
    let { name, value } = e.target
    clearCODAttempt()
    setBilling((prev) => ({ ...prev, [name]: value }))
  }

  let handleShippingChange = (e) => {
    let { name, value } = e.target
    clearCODAttempt()
    setShipping((prev) => ({ ...prev, [name]: value }))
  }

  let subtotal = cart.reduce((sum, item) => sum + Number(item.total || item.price * item.quantity || 0), 0)
  let shippingCharge = 0
  let total = subtotal + shippingCharge

  let validateBilling = () => {
    let required = ['firstName', 'lastName', 'email', 'phone', 'country', 'address', 'city', 'zip']
    for (let field of required) {
      if (!String(billing[field] || '').trim()) {
        alert('Please fill all billing details')
        return false
      }
    }
    return true
  }

  let handlePlaceOrder = async (e) => {
    e.preventDefault()
    if (placingRef.current) return

    if (!cart.length) {
      alert('Your cart is empty')
      navigate('/cart')
      return
    }

    if (!validateBilling()) return

    if (shipDifferent) {
      if (!shipping.address.trim() || !shipping.city.trim() || !shipping.zip.trim()) {
        alert('Please fill shipping address details')
        return
      }
    }

    try {
      placingRef.current = true
      setPlacing(true)
      if (paymentMethod === 'online') {
        await loadRazorpay()
        const paymentOrderResponse = await api.post('/user/Orders/createPaymentOrder', {
          billing,
          shipping: shipDifferent ? shipping : null,
        })
        const paymentOrder = paymentOrderResponse?.data?.data
        if (!paymentOrderResponse?.data?.success || !paymentOrder?.razorpayOrderId || !paymentOrder?.key) {
          throw new Error(paymentOrderResponse?.data?.message || 'Unable to start online payment')
        }
        if (Array.isArray(paymentOrder.items)) {
          setCart(paymentOrder.items)
        }

        const paymentResponse = await new Promise((resolve, reject) => {
          const razorpay = new window.Razorpay({
            key: paymentOrder.key,
            amount: paymentOrder.amount,
            currency: paymentOrder.currency,
            name: 'Shopus',
            description: 'Order payment',
            order_id: paymentOrder.razorpayOrderId,
            prefill: {
              name: `${billing.firstName} ${billing.lastName}`.trim(),
              email: billing.email,
              contact: billing.phone,
            },
            theme: { color: '#1a1a1a' },
            handler: resolve,
            modal: {
              ondismiss: () => reject(new Error('Payment was cancelled. You can try again.')),
            },
          })

          razorpay.on('payment.failed', (event) => {
            reject(new Error(event.error?.description || 'Payment failed. Please try again.'))
          })
          razorpay.open()
        })

        const verificationResponse = await api.post('/user/Orders/verifyPayment', paymentResponse)
        if (!verificationResponse?.data?.success) {
          throw new Error(verificationResponse?.data?.message || 'Unable to verify payment')
        }

        navigate('/order-success', {
          state: {
            orderId: verificationResponse.data.data.orderId,
            total: verificationResponse.data.data.total,
            paymentMethod: 'razorpay',
          },
        })
        return
      }

      const idempotencyKey = getCODAttemptKey()
      let response = await api.post('/user/Orders/placeOrder', {
        billing,
        paymentMethod: 'cod',
        shipping: shipDifferent ? shipping : null,
      }, {
        headers: { 'Idempotency-Key': idempotencyKey },
      })

      if (response?.data?.success) {
        clearCODAttempt()
        navigate('/order-success', {
          state: {
            orderId: response.data.data.orderId,
            total: response.data.data.total,
            paymentMethod: 'cod',
          },
        })
      } else {
        alert(response?.data?.message || 'Failed to place order')
      }
    } catch (error) {
      alert(error.response?.data?.message || error.message || 'Failed to place order')
    } finally {
      placingRef.current = false
      setPlacing(false)
    }
  }

  if (loading) {
    return (
      <>
        <Header />
        <section className="checkout product footer-padding">
          <div className="container">
            <p className="paragraph">Loading checkout...</p>
          </div>
        </section>
        <Footer />
      </>
    )
  }

  return (
    <>
      <Header />
      <div>
        <section className="blog about-blog">
          <div className="container">
            <div className="blog-bradcrum">
              <span><Link to="/">Home</Link></span>
              <span className="devider">/</span>
              <span><Link to="/checkout">Checkout</Link></span>
            </div>
            <div className="blog-heading about-heading">
              <h1 className="heading">Checkout</h1>
            </div>
          </div>
        </section>

        <section className="checkout product footer-padding">
          <div className="container">
            <div className="checkout-section">
              <div className="row gy-5">
                <div className="col-lg-6">
                  <div className="checkout-wrapper">
                    <div className="account-section billing-section">
                      <h5 className="wrapper-heading">Billing Details</h5>
                      {savedAddresses.length > 0 && (
                        <div className="review-form-name mb-3">
                          <label className="form-label" htmlFor="saved-address">Use saved address</label>
                          <select
                            id="saved-address"
                            className="form-select"
                            defaultValue=""
                            onChange={(event) => {
                              let address = savedAddresses.find((item) => String(item._id) === event.target.value)
                              if (address) applySavedAddress(address)
                            }}
                          >
                            <option value="">Enter a new address</option>
                            {savedAddresses.map((address) => (
                              <option key={address._id} value={address._id}>
                                {address.label}: {address.address}, {address.city}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}
                      <div className="review-form">
                        <div className="account-inner-form">
                          <div className="review-form-name">
                            <label htmlFor="fname" className="form-label">First Name*</label>
                            <input
                              type="text"
                              id="fname"
                              name="firstName"
                              className="form-control"
                              placeholder="First Name"
                              value={billing.firstName}
                              onChange={handleBillingChange}
                            />
                          </div>
                          <div className="review-form-name">
                            <label htmlFor="lname" className="form-label">Last Name*</label>
                            <input
                              type="text"
                              id="lname"
                              name="lastName"
                              className="form-control"
                              placeholder="Last Name"
                              value={billing.lastName}
                              onChange={handleBillingChange}
                            />
                          </div>
                        </div>
                        <div className="account-inner-form">
                          <div className="review-form-name">
                            <label htmlFor="email" className="form-label">Email*</label>
                            <input
                              type="email"
                              id="email"
                              name="email"
                              className="form-control"
                              placeholder="user@gmail.com"
                              value={billing.email}
                              onChange={handleBillingChange}
                            />
                          </div>
                          <div className="review-form-name">
                            <label htmlFor="phone" className="form-label">Phone*</label>
                            <input
                              type="tel"
                              id="phone"
                              name="phone"
                              className="form-control"
                              placeholder="Phone number"
                              value={billing.phone}
                              onChange={handleBillingChange}
                            />
                          </div>
                        </div>
                        <div className="review-form-name">
                          <label htmlFor="country" className="form-label">Country*</label>
                          <select
                            id="country"
                            name="country"
                            className="form-select"
                            value={billing.country}
                            onChange={handleBillingChange}
                          >
                            <option value="">Choose...</option>
                            <option value="India">India</option>
                            <option value="Bangladesh">Bangladesh</option>
                            <option value="United States">United States</option>
                            <option value="United Kingdom">United Kingdom</option>
                          </select>
                        </div>
                        <div className="review-form-name address-form">
                          <label htmlFor="address" className="form-label">Address*</label>
                          <input
                            type="text"
                            id="address"
                            name="address"
                            className="form-control"
                            placeholder="Enter your Address"
                            value={billing.address}
                            onChange={handleBillingChange}
                          />
                        </div>
                        <div className="account-inner-form city-inner-form">
                          <div className="review-form-name">
                            <label htmlFor="city" className="form-label">Town / City*</label>
                            <select
                              id="city"
                              name="city"
                              className="form-select"
                              value={billing.city}
                              onChange={handleBillingChange}
                            >
                              <option value="">Choose...</option>
                              <option value="Delhi">Delhi</option>
                              <option value="Mumbai">Mumbai</option>
                              <option value="Ahmedabad">Ahmedabad</option>
                              <option value="London">London</option>
                              <option value="Dhaka">Dhaka</option>
                              <option value="Newyork">Newyork</option>
                            </select>
                          </div>
                          <div className="review-form-name">
                            <label htmlFor="zip" className="form-label">Postcode / ZIP*</label>
                            <input
                              type="text"
                              id="zip"
                              name="zip"
                              className="form-control"
                              placeholder="0000"
                              value={billing.zip}
                              onChange={handleBillingChange}
                            />
                          </div>
                        </div>

                        <div className="review-form-name shipping">
                          <h5 className="wrapper-heading">Shipping Address</h5>
                          <div className="checkbox-item">
                            <input
                              type="checkbox"
                              id="shipping"
                              checked={shipDifferent}
                              onChange={(e) => setShipDifferent(e.target.checked)}
                            />
                            <label htmlFor="shipping" className="form-label">
                              Ship to a different address?
                            </label>
                          </div>
                        </div>

                        {shipDifferent && (
                          <>
                            <div className="review-form-name address-form">
                              <label htmlFor="ship-address" className="form-label">Shipping Address*</label>
                              <input
                                type="text"
                                id="ship-address"
                                name="address"
                                className="form-control"
                                placeholder="Shipping address"
                                value={shipping.address}
                                onChange={handleShippingChange}
                              />
                            </div>
                            <div className="account-inner-form city-inner-form">
                              <div className="review-form-name">
                                <label htmlFor="ship-city" className="form-label">Town / City*</label>
                                <input
                                  type="text"
                                  id="ship-city"
                                  name="city"
                                  className="form-control"
                                  placeholder="City"
                                  value={shipping.city}
                                  onChange={handleShippingChange}
                                />
                              </div>
                              <div className="review-form-name">
                                <label htmlFor="ship-zip" className="form-label">Postcode / ZIP*</label>
                                <input
                                  type="text"
                                  id="ship-zip"
                                  name="zip"
                                  className="form-control"
                                  placeholder="0000"
                                  value={shipping.zip}
                                  onChange={handleShippingChange}
                                />
                              </div>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="col-lg-6">
                  <div className="checkout-wrapper">
                    <div className="account-section billing-section">
                      <h5 className="wrapper-heading">Order Summary</h5>
                      <div className="order-summery">
                        <div className="subtotal product-total">
                          <h5 className="wrapper-heading">PRODUCT</h5>
                          <h5 className="wrapper-heading">TOTAL</h5>
                        </div>
                        <hr />
                        <div className="subtotal product-total">
                          <ul className="product-list">
                            {cart.map((item) => (
                              <li key={item.productId}>
                                <div className="product-info">
                                  <h5 className="wrapper-heading">
                                    {item.name} x{item.quantity}
                                  </h5>
                                  <p className="paragraph">₹{item.price} each</p>
                                </div>
                                <div className="price">
                                  <h5 className="wrapper-heading">
                                    ₹{item.total || item.price * item.quantity}
                                  </h5>
                                </div>
                              </li>
                            ))}
                          </ul>
                        </div>
                        <hr />
                        <div className="subtotal product-total">
                          <h5 className="wrapper-heading">SUBTOTAL</h5>
                          <h5 className="wrapper-heading">₹{subtotal}</h5>
                        </div>
                        <div className="subtotal product-total">
                          <ul className="product-list">
                            <li>
                              <div className="product-info">
                                <p className="paragraph">SHIPPING</p>
                                <h5 className="wrapper-heading">Free Shipping</h5>
                              </div>
                              <div className="price">
                                <h5 className="wrapper-heading">+₹{shippingCharge}</h5>
                              </div>
                            </li>
                          </ul>
                        </div>
                        <hr />
                        <div className="subtotal total">
                          <h5 className="wrapper-heading">TOTAL</h5>
                          <h5 className="wrapper-heading price">₹{total}</h5>
                        </div>

                        <div className="subtotal payment-type">
                          <div className="checkbox-item">
                            <input
                              type="radio"
                              id="cod"
                              name="payment"
                              checked={paymentMethod === 'cod'}
                              onChange={() => setPaymentMethod('cod')}
                            />
                            <div className="cash">
                              <h5 className="wrapper-heading">Cash on Delivery</h5>
                              <p className="paragraph">Pay with cash when your order is delivered.</p>
                            </div>
                          </div>
                          <div className="checkbox-item">
                            <input
                              type="radio"
                              id="online"
                              name="payment"
                              checked={paymentMethod === 'online'}
                              onChange={() => setPaymentMethod('online')}
                            />
                            <div className="credit">
                              <h5 className="wrapper-heading">Online Payment</h5>
                              <p className="paragraph">
                                Pay securely via Credit/Debit Cards, UPI, Netbanking, or Wallets.
                              </p>
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          className="shop-btn"
                          onClick={handlePlaceOrder}
                          disabled={placing}
                        >
                          {placing ? 'Processing...' : paymentMethod === 'online' ? 'Pay Now' : 'Place Order Now'}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
      <Footer />
    </>
  )
}

export default Checkout
