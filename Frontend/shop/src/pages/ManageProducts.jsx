import React, { useEffect, useState } from 'react'
import Header from '../comon/header'
import Footer from '../comon/footer'

import { Link, useParams } from 'react-router-dom'

import api from '../utils/axiosConfig'

function ManageProducts() {
    let [products, setProducts] = useState([])
    let [loading, setLoading] = useState(true)
    let [error, setError] = useState("")


    let { _id } = useParams()


    let FetchProducts = async () => {
        setLoading(true)
        setError("")
        try {
            let response = await api.get("/ecommerce/fetchSellerProducts")
            setProducts(response.data.Products || [])
        } catch (requestError) {
            setError(requestError.response?.data?.message || "Unable to load your products.")
        } finally {
            setLoading(false)
        }
    }


    let DeleteProducts = async (productId) => {
        try {
            let response = await api.delete(`/ecommerce/DeleteProducts/${productId || _id}`)
            if (response.data.success) {
                await FetchProducts()
            }
        } catch (requestError) {
            setError(requestError.response?.data?.message || "Unable to delete this product.")
        }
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
                        <div className='d-flex justify-content-end'>
                            <button className='btn btn-primary py-4 fs-3   my-5  '>Add New Product</button>
                        </div>
                    </Link>
                    <div className="row g-5">
                        {error && <div className="col-12"><div className="alert alert-danger" role="alert">{error}</div></div>}
                        {loading && <div className="col-12"><p role="status">Loading your products...</p></div>}
                        {!loading && !error && products.length === 0 && (
                            <div className="col-12">
                                <div className="alert alert-info">
                                    No products are assigned to this seller account yet. Older products without seller ownership cannot be shown or edited safely until ownership is mapped.
                                </div>
                            </div>
                        )}

                        <div className="col-lg-12">

                            <div className=" row g-4">
                                {
                                    products.map((value, index) => {

                                        return (

                                            <div
                                                className="col-lg-3 col-md-6 col-sm-12 "
                                                key={value._id || index} style={{ maxWidth: "100%" }}
                                            >
                                                <div
                                                    className="product-wrapper h-100 border-danger"
                                                    data-aos="fade-up"
                                                >
                                                    <div className="product-img className='rounded-5'">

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
                                                            <div className="price">

                                                                <span className="new-price">
                                                                    Available qty: {value.qty}
                                                                </span>
                                                            </div>
                                                            {value.moderationStatus && (
                                                                <div className={`alert ${value.moderationStatus === "approved" ? "alert-success" : value.moderationStatus === "rejected" ? "alert-danger" : "alert-warning"} mt-3`}>
                                                                    Moderation: {value.moderationStatus}
                                                                    {value.moderationRejectionReason && <div>Reason: {value.moderationRejectionReason}</div>}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <div className="product-cart-btn">

                                                        <Link to={`/UpdateProducts/${value._id}`} state={value} className="product-btn">Edit</Link>
                                                        <button type="button" className="product-btn" onClick={() => { if (confirm("Are You Sure You Want To Delete This Item?")) DeleteProducts(value._id) }}>Delete</button>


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

export default ManageProducts




