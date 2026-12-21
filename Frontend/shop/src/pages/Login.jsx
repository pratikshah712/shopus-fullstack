import React, { useState } from 'react'
import Header from '../comon/header'
import Footer from '../comon/footer'
import { Link, useLocation, useNavigate } from 'react-router-dom'
 import cookie from "js-cookie";
import api from '../utils/axiosConfig'

function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  let [login, setLogin] = useState({
    email: "",
    password: ""
  })

  // 1. Add state to keep track of password visibility
  const [showPassword, setShowPassword] = useState(false)

  let handleInputChange = (e) => {
    let { name, value } = e.target;
    setLogin((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  let handleSubmit = async (e) => {
    e.preventDefault()
    try {
      let response = await api.post("https://shopus-project.onrender.com/api/auth/login", login)
      if (response.data.success) {
        cookie.set("token", response.data.token, { expires: 1 })
        cookie.set("role", response.data.role , {expires:1})
        alert("Login SuccesFull")
        navigate(location.state?.from || "/")
      }
    } catch (error) {
      alert(
        error.response?.data?.message ||
        (error.request
          ? "Unable to reach the login server. Please try again."
          : "Unable to sign in. Please try again.")
      )
    }
  }

  // 2. Add a function to toggle the password visibility state
  const togglePasswordVisibility = () => {
    setShowPassword((prev) => !prev)
  }

  return (
    <>
      <Header />
      {/*------------- login-section -------------*/}
      <section className="login footer-padding">
        <div className="container">
          <div className="login-section">
            <form className="review-form" onSubmit={handleSubmit}>
              <h5 className="comment-title">Log In</h5>
              <div className="review-inner-form ">
                <div className="review-form-name">
                  <label htmlFor="email" className="form-label">Email Address**</label>
                  <input type="email" id="email" className="form-control" placeholder="Email" name='email' onChange={handleInputChange} value={login.email} />
                </div>
                
                <div className="review-form-name">
                  <label htmlFor="password" className="form-label">Password*</label>
                  {/* 3. Wrap input in a relative div to safely position the toggle button */}
                  <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                    <input 
                      // 4. Dynamically change type based on state
                      type={showPassword ? "text" : "password"} 
                      id="password" 
                      name='password' 
                      className="form-control" 
                      placeholder="password" 
                      onChange={handleInputChange} 
                      value={login.password} 
                      style={{ paddingRight: '50px', width: '100%' }} // Prevent text overlapping the button
                    />
                    {/* 5. Toggle button placed inside the input field */}
                    <button
                      type="button" // CRITICAL: Prevents accidental form submission
                      onClick={togglePasswordVisibility}
                      style={{
                        position: 'absolute',
                        right: '15px',
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        color: '#666',
                        fontSize: '14px',
                        fontWeight: '500'
                      }}
                    >
                      {showPassword ? 'Hide' : 'Show'}
                    </button>
                  </div>
                </div>

                <div className="review-form-name checkbox">
                  <div className="checkbox-item">
                    <input type="checkbox" />
                    <span className="address">
                      Remember Me</span>
                  </div>
                  <div className="forget-pass">
                    <Link to="/forgot-password">Forgot password?</Link>
                  </div>
                </div>
              </div>
              <div className="login-btn text-center">
                <input type='submit' className="shop-btn" value={"Log In "} />
                <span className="shop-account">Dont't have an account ?<Link to="/createAccount">Sign Up
                  Free</Link></span>
              </div>
            </form>
          </div>
        </div>
      </section>
      {/*------------- login-section-end -------------*/}

      <Footer />
    </>
  )
}
export default Login
