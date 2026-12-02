import React, { useEffect, useState } from 'react'
import Header from '../comon/header'
import Footer from '../comon/footer'
import axios from "axios"
import GetToken from '../utils/getToken'
import { Link, useParams } from 'react-router-dom'
import api from '../utils/axiosConfig'


function ManageCategory() {

    let [category, setCategory] = useState([])
    let { _id } = useParams()

    let fetchCateogry = async () => {
        try {
            let response = await api.get("/ecommerce/fetchcategory")

            setCategory(response.data.Category)
        } catch (error) {
            console.log(error);

        }
    }

    let DeleteCategory = async (CategoryID) => {
        try {
            let response = await api.delete(`/ecommerce/deleteCategory/${CategoryID}`)
            if (response.data.success) {
                alert("Category  Deleted SuccesFully")
            }
        } catch (error) {
            console.log(error);

        }
        
        fetchCateogry()


    }

    useEffect(() => {
        fetchCateogry()

    }, [])



    return (
        <>
            <Header />
            {/*------------- blog-tittle-section--------------*/}
            <section className="blog about-blog">
                <div className="container">
                    <div className="blog-bradcrum">
                        <span><a href="index.html">Home</a></span>
                        <span className="devider">/</span>
                        <span><a href="#">Manage Category</a></span>
                    </div>
                    <div className="blog-heading about-heading">
                        <h1 className="heading">Manage Category</h1>
                    </div>
                </div>
            </section>
            {/*------------- blog-tittle-section-end--------------*/}
            {/*------------- cart-section--------------*/}
            <section className="product-cart product footer-padding">
                <div className="container">
                    <div className="cart-section">
                        <div className='text-end '>
                            <Link to="/AddCategory" className='btn btn-primary py-3'>+ Add Category</Link>
                        </div>
                        <table>
                            <tbody>
                                <tr className="table-row table-top-row">
                                    <td className="table-wrapper wrapper-product">
                                        <h5 className="table-heading">Categories</h5>
                                    </td>

                                    <td className="table-wrapper">
                                        <div className="table-wrapper-center">
                                            <h5 className="table-heading">ACTION</h5>
                                        </div>
                                    </td>
                                </tr>
                                {
                                    category?.map((value) => {
                                        return (
                                            <>
                                                <tr className="table-row ticket-row">
                                                    <td className="table-wrapper wrapper-product">
                                                        <div className="wrapper">
                                                            <div className="wrapper-img">
                                                                <img src={value.imgUrl} />
                                                            </div>
                                                            <div className="wrapper-content">
                                                                <h5 className="heading">{value.CateogryName}</h5>
                                                            </div>
                                                        </div>
                                                    </td>

                                                    <td className="table-wrapper">
                                                        <div className="table-wrapper-center">
                                                            <span>
                                                                <Link onClick={() => { if (confirm(("Are You Sure You Want To Delete ?"))) { DeleteCategory(value._id) } }}><img src="https://cdn-icons-png.flaticon.com/256/6861/6861362.png" width={"31px"} alt="" /></Link>
                                                            </span>
                                                        </div>
                                                    </td>
                                                </tr>
                                            </>
                                        )
                                    })
                                }

                            </tbody>
                        </table>
                    </div>

                </div>
            </section>
            <Footer />
        </>
    )
}

export default ManageCategory



{/*------------- cart-section-end--------------*/ }