import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Header from '../comon/header'
import Footer from '../comon/footer'
import api from '../utils/axiosConfig'

function ResetPassword() {
  const [searchParams] = useSearchParams()
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [complete, setComplete] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  const submit = async (event) => {
    event.preventDefault()
    setErrorMessage('')
    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match')
      return
    }
    try {
      await api.post('/auth/reset-password', {
        token: searchParams.get('token'),
        password,
      })
      setComplete(true)
    } catch (error) {
      setErrorMessage(error.response?.data?.message || 'Unable to reset password')
    }
  }

  return (
    <>
      <Header />
      <section className="login footer-padding">
        <div className="container">
          <div className="login-section">
            <form className="review-form" onSubmit={submit}>
              <h1 className="comment-title">Choose a new password</h1>
              {complete ? (
                <p className="paragraph">Password updated successfully. <Link to="/login">Continue to sign in</Link></p>
              ) : (
                <>
                  <label className="form-label" htmlFor="new-password">New password (at least 8 characters)</label>
                  <input id="new-password" type="password" minLength="8" maxLength="128" className="form-control mb-3" required value={password} onChange={(event) => setPassword(event.target.value)} />
                  <label className="form-label" htmlFor="confirm-password">Confirm password</label>
                  <input id="confirm-password" type="password" minLength="8" maxLength="128" className="form-control mb-3" required value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} />
                  <button className="shop-btn" type="submit">Update password</button>
                </>
              )}
              {errorMessage && <p className="paragraph mt-3" role="alert">{errorMessage}</p>}
            </form>
          </div>
        </div>
      </section>
      <Footer />
    </>
  )
}

export default ResetPassword
