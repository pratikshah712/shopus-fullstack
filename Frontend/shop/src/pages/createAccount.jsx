import React, { useState } from 'react'
import Header from '../comon/header'
import Footer from '../comon/footer'
import { Link } from 'react-router-dom';
import api from '../utils/axiosConfig';

function CreateAccount() {
    let [user, setUser] = useState({
        username: "", password: "", email: "", phone: "", profile: ""
    })


    let handleInputChange = (e) => {
        let { name, value } = e.target
        setUser((prev) => ({
            ...prev,
            [name]: value
        }))
    }
    let handleSubmit = async (e) => {
        e.preventDefault()
        try {
            let response = await api.post("https://shopus-project.onrender.com/api/auth/signup", user)
            if (response.data.success) {
                alert("Account Created SuccesFully")
                setUser({
                    username: "", password: "", email: "", phone: "", profile: ""
                })
                window.location.href = "/login"
            }

        } catch (error) {
            alert(
                error.response?.data?.message ||
                (error.request
                    ? "Unable to reach the account server. Please try again."
                    : "Unable to create your account. Please try again.")
            )
        }
    }


    return (
        <>
            <Header />
            <section className="login account footer-padding">
                <div className="container">
                    <div className="login-section account-section">
                        <form className="review-form" onSubmit={handleSubmit}>
                            <h5 className="comment-title">Create Account</h5>
                            <div className=" account-inner-form">
                                <div className="review-form-name">
                                    <label htmlFor="fname" className="form-label">Username*</label>
                                    <input type="text" name="username" className="form-control" placeholder="Username" value={user.username} onChange={handleInputChange} required maxLength="100" />
                                </div>

                            </div>
                            <div className=" account-inner-form">
                                <div className="review-form-name">
                                    <label htmlFor="email" className="form-label">Email*</label>
                                    <input type="email" name="email" className="form-control" placeholder="user@gmail.com" value={user.email} onChange={handleInputChange} required maxLength="254" />
                                </div>
                                <div className="review-form-name">
                                    <label htmlFor="phone" className="form-label">Phone*</label>
                                    <input type="tel" name="phone" className="form-control" placeholder="+880388**0899" value={user.phone} onChange={handleInputChange} required maxLength="30" />
                                </div>

                            </div>
                            <div className=" account-inner-form">
                                <div className="review-form-name">
                                    <label htmlFor="fname" className="form-label">Password*</label>
                                    <input type="password" name="password" className="form-control" placeholder="At least 8 characters" value={user.password} onChange={handleInputChange} required minLength="8" maxLength="128" />
                                </div>

                            </div>
                            <div className=" account-inner-form">
                                <div className="review-form-name">
                                    <label htmlFor="fname" className="form-label">Profile url*</label>
                                    <input type="url" name="profile" className="form-control" placeholder="example@gmail.com" value={user.profile} onChange={handleInputChange} />
                                </div>

                            </div>


                            <div className="review-form-name checkbox">
                                <div className="checkbox-item">
                                    <input type="checkbox" />
                                    <p className="remember">
                                        I agree all terms and condition in <span className="inner-text">ShopUs.</span></p>
                                </div>
                            </div>
                            <div className="login-btn text-center">
                                <input type="submit" className="shop-btn" value={"Create an Account"} />
                                <span className="shop-account">Already have an account ?<Link to="/login">Log In</Link></span>
                            </div>
                        </form>
                    </div>
                </div>
            </section>

            <Footer />
        </>
    )
}

export default CreateAccount
