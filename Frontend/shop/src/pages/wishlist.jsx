import React, { useEffect, useState } from "react";
import Header from "../comon/header";
import Footer from "../comon/footer";
import api from "../utils/axiosConfig";

function Wishlist() {

    let [wishlist, setWishlist] = useState([]);
    let [loading, setLoading] = useState(true);


    // ==========================================
    // GET WISHLIST
    // ==========================================

    let GetWishlist = async () => {

        try {

            setLoading(true);

            let response = await api.get(
                "/user/wishlist/Getwishlist"
            );

            console.log("Wishlist Response =>", response.data);

            if (response.data.success) {

                setWishlist(response.data.data || []);

            }

        } catch (error) {

            console.log(
                "Wishlist Error =>",
                error.response?.data || error
            );

        } finally {

            setLoading(false);

        }

    };


    useEffect(() => {

        GetWishlist();

    }, []);


    return (
        <>

            <Header />


            {/* ==============================
                WISHLIST
            ============================== */}

            <section className="wishlist-page">

                <div className="container">

                    {/* Heading */}

                    <div className="wishlist-heading">

                        <h1>
                            My Wishlist ❤️
                        </h1>

                        <span>
                            {wishlist.length} Items
                        </span>

                    </div>


                    {/* Loading */}

                    {loading && (

                        <div className="wishlist-message">

                            <h4>
                                Loading Wishlist...
                            </h4>

                        </div>

                    )}


                    {/* Empty */}

                    {!loading && wishlist.length === 0 && (

                        <div className="wishlist-message">

                            <div className="empty-heart">
                                💔
                            </div>

                            <h3>
                                Your Wishlist is Empty
                            </h3>

                            <p>
                                You haven't added any products to your wishlist yet.
                            </p>

                        </div>

                    )}


                    {/* Products */}

                    {!loading && wishlist.length > 0 && (

                        <div className="wishlist-products">

                            {wishlist.map((value) => (

                                <div
                                    className="wishlist-card"
                                    key={value._id}
                                >

                                    {/* IMAGE */}

                                    <div className="wishlist-img">

                                        <img
                                            src={value?.imgurl}
                                            alt={value?.name}
                                        />

                                    </div>


                                    {/* CONTENT */}

                                    <div className="wishlist-content">

                                        <h4>
                                            {value?.name}
                                        </h4>

                                        <h5>
                                            ₹ {value?.price}
                                        </h5>

                                        <p>
                                            {value?.description}
                                        </p>


                                        <button
                                            className="wishlist-cart-btn"
                                        >
                                            Add To Cart
                                        </button>

                                    </div>

                                </div>

                            ))}

                        </div>

                    )}

                </div>

            </section>


            <Footer />

        </>
    );
}

export default Wishlist;