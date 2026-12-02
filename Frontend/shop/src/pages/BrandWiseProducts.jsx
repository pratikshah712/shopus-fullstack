import React, { useEffect, useState } from 'react'
import Header from '../comon/header'
import Footer from '../comon/footer'

import { Link, useParams } from 'react-router-dom'

import api from '../utils/axiosConfig'

function BrandWiseProducts() {
    let [products, setProducts] = useState([])
    let [category, setCategory] = useState([])
    let [brands, setBrands] = useState([])
    let { id } = useParams()



    let FetchProductsByBrand = async () => {


        try {
            let response = await api.get(`/ecommerce/BrandWiseProducts/${id}`)
            console.log(response);

            setProducts(response.data.data)
        } catch (error) {
            console.log(error);

        }

    }

    let FetchCategories = async () => {

        try {
            let response = await api.get("/ecommerce/fetchcategory")

            setCategory(response.data.Category)
        } catch (error) {
            console.log(error);

        }

    }

    let FetchBrands = async () => {

        try {
            let response = await api.get("/ecommerce/fetchBrands")

            setBrands(response.data.brands)
        } catch (error) {
            console.log(error);

        }

    }

    useEffect(() => {
        FetchProductsByBrand()
    }, [id])


    useEffect(() => {

        FetchCategories()
        FetchBrands()
    }, [])

    console.log("===========>", brands);


    return (
        <>
            <Header />
            {/*------------- products-sidebar-section-------------*/}
            <section className="product product-sidebar footer-padding">
                <div className="container">

                    <div className="row g-5">
                        <div className="col-lg-4">
                            <div className="sidebar" data-aos="fade-right">
                                <div className="sidebar-section">
                                    <div className="sidebar-wrapper">
                                        <h5 className="wrapper-heading">Product Categories</h5>
                                        <div className="sidebar-item">
                                            <ul className="sidebar-list">
                                                {
                                                    category?.map((value) => {
                                                        return (
                                                            <>
                                                                <Link to={`/CategoryWiseProducts/${value._id}`}>
                                                                    <li>
                                                                         
                                                                        <label htmlFor="mobile">{value.CateogryName}</label>
                                                                    </li>
                                                                </Link>
                                                            </>
                                                        )
                                                    })
                                                }

                                            </ul>
                                        </div>
                                    </div>
                                    <hr />
                                    <div className="sidebar-wrapper">
                                        <h5 className="wrapper-heading">Brands</h5>
                                        <div className="sidebar-item">
                                            <ul className="sidebar-list">
                                                {
                                                    brands?.map((value) => {
                                                        return (
                                                            <>
                                                                <Link to={`/BrandWiseProducts/${value._id}`}>
                                                                    <li>
                                                                        <label htmlFor="thread"> {value.BrandName}
                                                                        </label>
                                                                    </li></Link>
                                                            </>
                                                        )
                                                    })
                                                }

                                            </ul>
                                        </div>
                                    </div>
                                    <hr />

                                </div>

                            </div>
                        </div>



                        <div className="col-lg-8">

                            <div className="row g-4">

                                {
                                    products?.map((value, index) => {

                                        return (

                                            <div
                                                className="col-lg-4 col-md-6 col-sm-12"
                                                key={index}
                                            >

                                                <div
                                                    className="product-wrapper h-100"
                                                    data-aos="fade-up"
                                                >


                                                    <div className="product-img">

                                                        <img
                                                            src={value.imgurl}
                                                            alt={value.name}
                                                        />


                                                        <div className="product-cart-items">

                                                            <a href="#" className="cart cart-item">
                                                                <span>🛒</span>
                                                            </a>


                                                            <a href="#" className="favourite cart-item">
                                                                <span>❤️</span>
                                                            </a>


                                                            <a href="#" className="compaire cart-item">
                                                                <span>🔄</span>
                                                            </a>


                                                        </div>


                                                    </div>




                                                    <div className="product-info">


                                                        <div className="ratings">

                                                            <span>
                                                                ⭐⭐⭐⭐⭐
                                                            </span>

                                                            <span>
                                                                ({value.rating})
                                                            </span>

                                                        </div>




                                                        <div className="product-description">


                                                            <a
                                                                href="#"
                                                                className="product-details"
                                                            >
                                                                {value.name}
                                                            </a>



                                                            <p>
                                                                {value.description}
                                                            </p>



                                                            <span>
                                                                Size : {value.size}
                                                            </span>



                                                            <div className="price">

                                                                <span className="new-price">
                                                                    ₹{value.price}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="product-cart-btn">

                                                        <Link className="product-btn">Buy Now</Link>


                                                    </div>


                                                </div>


                                            </div>

                                        )

                                    })
                                }


                            </div>

                        </div>
                    </div>
                </div>
            </section >
            {/*------------- products-sidebar-section-end-------------*/}

            < Footer />
        </>
    )
}

export default BrandWiseProducts






