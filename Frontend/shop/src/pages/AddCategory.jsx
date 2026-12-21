import React, { useState } from 'react'
import Header from '../comon/header'
import Footer from '../comon/footer'
import GetToken from '../utils/getToken'
import api from '../utils/axiosConfig'

function AddCategory() {
    let [category, setCategory] = useState({
        CateogryName: "",
        imgUrl: ""
    })

    let handleInputchange = (e) => {
        let { name, value } = e.target
        setCategory((prev) => ({
            ...prev,
            [name]: value
        }))
    }

    let handleSubmit = async (e) => {
        e.preventDefault()
        try {
            let response = await api.post("https://shopus-project.onrender.com/api/ecommerce/addCategory", category, {
                headers: {
                    Authorization: `Bearer ${GetToken()}`
                }
            })
            if (response.data.success) {
                alert("Category Added...")
            }
            window.location.href = "/ManageCategory"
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
                                <h5 className="comment-title">Add Category</h5>
                                <div className=" account-inner-form">
                                    <div className="review-form-name">
                                        <label htmlFor="fname" className="form-label">Category Name*</label>
                                        <input type="text" id="fname" name='CateogryName' value={category.CateogryName} className="form-control" placeholder="Category Name" onChange={handleInputchange} />
                                    </div>
                                    <div className="review-form-name">
                                        <label className="form-label">Category Image*</label>
                                        <input type="url" name='imgUrl' value={category.imgUrl} className="form-control" placeholder="Enter Category image Link" onChange={handleInputchange} />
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

export default AddCategory
