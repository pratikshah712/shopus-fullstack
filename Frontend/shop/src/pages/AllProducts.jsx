import React, { useEffect, useState } from 'react'
import Header from '../comon/header'
import Footer from '../comon/footer' 
import { Link, useParams } from 'react-router-dom'
import GetToken from '../utils/getToken'
import api from '../utils/axiosConfig'

function AllProducts() {
    let [products, setProducts] = useState([])


    let { _id } = useParams()


    let FetchProducts = async () => {

        let response = await api.get("https://shopus-project.onrender.com/api/ecommerce/fetchProducts", products)

        setProducts(response.data.Products)

    }


    let DeleteProducts = async () => {

        let response = await api.delete(`https://shopus-project.onrender.com/api/ecommerce/DeleteProducts/${_id}`, {
            headers: {
                Authorization: `Bearer ${GetToken()}`
            }
        })
        if (response.data.success) {
            alert("Product Deleted SuccesFul")
        }

        FetchProducts()


    }




    useEffect(() => {
        FetchProducts()

    }, [])


    return (
        <>
            <Header />
            {/*------------- products-sidebar-section-------------*/}
            <section className="product product-sidebar footer-padding">
                <div className="container">
                    <Link to={"/AddProduct"}>
                        <div>
                            <button className='btn btn-primary text-end py-4 fs-3'>Add New Product</button>
                        </div></Link>
                    <div className="row g-5">
                        <div className="col-lg-4">
                            <div className="sidebar" data-aos="fade-right">
                                <div className="sidebar-section">
                                    <div className="sidebar-wrapper">
                                        <h5 className="wrapper-heading">Product Categories</h5>
                                        <div className="sidebar-item">
                                            <ul className="sidebar-list">
                                                <li>
                                                    <input type="checkbox" id="mobile" name="mobile" />
                                                    <label htmlFor="mobile">Mobile &amp; Laptops</label>
                                                </li>
                                                <li>
                                                    <input type="checkbox" id="bags" name="bags" />
                                                    <label htmlFor="bags">Bags</label>
                                                </li>
                                                <li>
                                                    <input type="checkbox" id="sweatshirt" name="sweatshirt" />
                                                    <label htmlFor="sweatshirt">Sweatshirt</label>
                                                </li>
                                                <li>
                                                    <input type="checkbox" id="boots" name="boots" />
                                                    <label htmlFor="boots">Boots</label>
                                                </li>
                                                <li>
                                                    <input type="checkbox" id="accessories" name="accessories" />
                                                    <label htmlFor="accessories">Accessories</label>
                                                </li>
                                                <li>
                                                    <input type="checkbox" id="sneakers" name="sneakers" />
                                                    <label htmlFor="sneakers">Sneakers</label>
                                                </li>
                                                <li>
                                                    <input type="checkbox" id="outerwear" name="outerwear" />
                                                    <label htmlFor="outerwear">Outerwear</label>
                                                </li>
                                                <li>
                                                    <input type="checkbox" id="activewear" name="activewear" />
                                                    <label htmlFor="activewear">Activewear</label>
                                                </li>
                                                <li>
                                                    <input type="checkbox" id="grooming" name="grooming" />
                                                    <label htmlFor="grooming">Grooming</label>
                                                </li>
                                                <li>
                                                    <input type="checkbox" id="cosmatics" name="cosmatics" />
                                                    <label htmlFor="cosmatics">Cosmetics</label>
                                                </li>
                                                <li>
                                                    <input type="checkbox" id="watch" name="watch" />
                                                    <label htmlFor="watch">Watch</label>
                                                </li>
                                            </ul>
                                        </div>
                                    </div>
                                    <hr />
                                    <div className="sidebar-wrapper sidebar-range">
                                        <h5 className="wrapper-heading">Price Range</h5>
                                        <div className="price-slide range-slider">
                                            <div className="price">
                                                <div className="range-slider style-1">
                                                    <div id="slider-tooltips" className="slider-range mb-3" />
                                                    <span className="example-val" id="slider-margin-value-min" />
                                                    <span>-</span>
                                                    <span className="example-val" id="slider-margin-value-max" />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <hr />
                                    <div className="sidebar-wrapper">
                                        <h5 className="wrapper-heading">Brands</h5>
                                        <div className="sidebar-item">
                                            <ul className="sidebar-list">
                                                <li>
                                                    <input type="checkbox" id="thread" name="thread" />
                                                    <label htmlFor="thread">Refined Threads
                                                    </label>
                                                </li>
                                                <li>
                                                    <input type="checkbox" id="ethereal" name="ethereal" />
                                                    <label htmlFor="ethereal">Ethereal Chic</label>
                                                </li>
                                                <li>
                                                    <input type="checkbox" id="yellow" name="yellow" />
                                                    <label htmlFor="yellow">Yellow</label>
                                                </li>
                                                <li>
                                                    <input type="checkbox" id="esctasy" name="esctasy" />
                                                    <label htmlFor="esctasy">Esctasy</label>
                                                </li>
                                                <li>
                                                    <input type="checkbox" id="urban" name="urban" />
                                                    <label htmlFor="urban">Urban Hive</label>
                                                </li>
                                                <li>
                                                    <input type="checkbox" id="velvet" name="velvet" />
                                                    <label htmlFor="velvet">Velvet Vista</label>
                                                </li>
                                                <li>
                                                    <input type="checkbox" id="boldly" name="boldly" />
                                                    <label htmlFor="boldly">Boldly Blue</label>
                                                </li>
                                                <li>
                                                    <input type="checkbox" id="minted" name="minted" />
                                                    <label htmlFor="minted">Minted Mode</label>
                                                </li>
                                                <li>
                                                    <input type="checkbox" id="ensemble" name="ensemble" />
                                                    <label htmlFor="ensemble">Eclectic Ensemble</label>
                                                </li>
                                                <li>
                                                    <input type="checkbox" id="attire" name="attire" />
                                                    <label htmlFor="attire">BraveAlchemy Attire</label>
                                                </li>
                                                <li>
                                                    <input type="checkbox" id="couture" name="couture" />
                                                    <label htmlFor="couture">Cascade Couture</label>
                                                </li>
                                            </ul>
                                        </div>
                                    </div>
                                    <hr />
                                    <div className="sidebar-wrapper">
                                        <h5 className="wrapper-heading">Color</h5>
                                        <div className="sidebar-item">
                                            <ul className="sidebar-list">
                                                <li>
                                                    <input type="checkbox" id="red" name="red" />
                                                    <label htmlFor="red">Red</label>
                                                </li>
                                                <li>
                                                    <input type="checkbox" id="blue" name="blue" />
                                                    <label htmlFor="blue">blue</label>
                                                </li>
                                                <li>
                                                    <input type="checkbox" id="navy" name="navy" />
                                                    <label htmlFor="navy">Navy</label>
                                                </li>
                                            </ul>
                                        </div>
                                    </div>
                                    <hr />
                                    <div className="sidebar-wrapper">
                                        <h5 className="wrapper-heading">Size</h5>
                                        <div className="sidebar-item">
                                            <ul className="sidebar-list">
                                                <li>
                                                    <input type="checkbox" id="small" name="small" />
                                                    <label htmlFor="small">Small</label>
                                                </li>
                                                <li>
                                                    <input type="checkbox" id="medium" name="medium" />
                                                    <label htmlFor="medium">Medium</label>
                                                </li>
                                                <li>
                                                    <input type="checkbox" id="large" name="large" />
                                                    <label htmlFor="large">Large</label>
                                                </li>
                                                <li>
                                                    <input type="checkbox" id="xl" name="xl" />
                                                    <label htmlFor="xl">XL</label>
                                                </li>
                                                <li>
                                                    <input type="checkbox" id="2xl" name="2xl" />
                                                    <label htmlFor="2xl">2XL</label>
                                                </li>
                                            </ul>
                                        </div>
                                    </div>
                                </div>

                            </div>
                        </div>



                        <div className="col-lg-8">

                            <div className="row g-4">

                                {
                                    products.map((value, index) => {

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

                                                        <Link to={`/UpdateProducts/${value._id}`} state={value} className="product-btn">Edit</Link>
                                                        <Link to={`/deleteProducts/${value._id}`} className="product-btn" onClick={() => { if (confirm("Are You Sure You Want To Delete This Item?")) DeleteProducts(value._id) }}>Delete</Link>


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

export default AllProducts





