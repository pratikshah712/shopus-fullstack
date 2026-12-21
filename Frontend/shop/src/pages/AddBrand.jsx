import React, { useState } from 'react'
import Header from '../comon/header'
import Footer from '../comon/footer' 
import GetToken from '../utils/getToken'
import api from '../utils/axiosConfig'

function AddBrand() {
    let [brand, setBrand] = useState({
        BrandName: "",
        imgUrl: ""
    })

    let handleInputchange = (e) => {
        let { name, value } = e.target
        setBrand((prev) => ({
            ...prev,
            [name]: value
        }))
    }

    let handleSubmit = async (e) => {
        e.preventDefault()
        try {
        let response = await api.post("https://shopus-project.onrender.com/api/ecommerce/addBrands", brand, {
            headers: {
                Authorization: `Bearer ${GetToken()}`
            }
        })
        if (response.data.success) {
            alert("Brand Added...")
        }
        window.location.href = "/ManageBrands"
        } catch (error) {
            console.log(error);

        }

    }



    return (
        <>
            <Header />
            <div className='container'>
                <div className='row justify-content-center p-5 mb-2'>
                    <div className="col-lg-8 mx-auto p-5">
                        <div className="question-section login-section ">
                            <form className="review-form" onSubmit={handleSubmit}>
                                <h5 className="comment-title">Add Brands</h5>
                                <div className=" account-inner-form">
                                    <div className="review-form-name">
                                        <label htmlFor="fname" className="form-label">Brand Name*</label>
                                        <input type="text" id="fname" name='BrandName' value={brand.BrandName} className="form-control" placeholder="Name" onChange={handleInputchange} />
                                    </div>
                                    <div className="review-form-name">
                                        <label className="form-label">Brand Image*</label>
                                        <input type="url" id="email" name='imgUrl' value={brand.imgUrl} className="form-control" placeholder="Enter Brand image Link" onChange={handleInputchange} />
                                    </div>

                                </div>

                                <div className="login-btn">
                                    <input type='submit' className="shop-btn" value={"Add Brand"} />
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
            <Footer />
        </>
    )
}

export default AddBrand
