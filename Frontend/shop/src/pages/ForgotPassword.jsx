import { useState } from 'react'
import { Link } from 'react-router-dom'
import Header from '../comon/header'
import Footer from '../comon/footer'
import api from '../utils/axiosConfig'

function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [message, setMessage] = useState('')
  const [resetUrl, setResetUrl] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  const submit = async (event) => {
    event.preventDefault()
    setErrorMessage('')
    setMessage('')
    setResetUrl('')
    try {
      const response = await api.post('/auth/forgot-password', { email })
      setSubmitted(true)
      setMessage(response.data.message)
      setResetUrl(response.data.developmentResetUrl || '')
    } catch (error) {
      setErrorMessage(error.response?.data?.message || 'Unable to request a password reset')
    }
  }
 

  return (
    <>
      <Header />
      <section className="login footer-padding">
        <div className="container">
          <div className="login-section">
            <form className="review-form" onSubmit={submit}>
              <h1 className="comment-title">Reset your password</h1>
              {submitted ? (
                <>
                  <p className="paragraph">{message}</p>
                  {resetUrl && (
                    <p className="paragraph mt-3">
                      Development reset link (expires in 30 minutes):{' '}
                      <a href={resetUrl}>Reset your password</a>
                    </p>
                  )}
                </>
              ) : (
                <>
                  <label className="form-label" htmlFor="reset-email">Email address</label>
                  <input id="reset-email" type="email" className="form-control mb-3" required value={email} onChange={(event) => setEmail(event.target.value)} />
                  <button className="shop-btn" type="submit">Send reset link</button>
                </>
              )}
              {errorMessage && <p className="paragraph mt-3" role="alert">{errorMessage}</p>}
              <p className="paragraph mt-3"><Link to="/login">Back to sign in</Link></p>
            </form>
          </div>
        </div>
      </section>
      <Footer />
    </>
  )
}

export default ForgotPassword
