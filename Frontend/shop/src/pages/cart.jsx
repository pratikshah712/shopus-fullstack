import React, { useEffect, useState } from 'react'
import Header from '../comon/header'
import Footer from '../comon/footer'
import api from '../utils/axiosConfig'
import { Link, useParams } from 'react-router-dom'

function Cart() {

  let [cart, setCart] = useState([])
  let [clearcart, setClearCart] = useState([])





  let FetchCartItems = async () => {
    let response = await api.get("/user/Cart/getcarts")

    setCart(response?.data.data)

  }
  const ClearCart = async () => {
    try {

      let response = await api.delete("/user/Cart/ClearCart");

      if (response.data.success) {

        // Empty cart from UI
        setClearCart([]);

        alert("Cart cleared successfully");
      }

    } catch (error) {

      console.log("Clear Cart Error:", error);

      alert(
        error?.response?.data?.message ||
        "Unable to clear cart"
      );
    }
  };
  let DeleteCartItems = async (productId) => {
    try {

      let confirmDelete = window.confirm(
        "Are You Sure You Want To Remove This Item From Your Cart?"
      );

      if (!confirmDelete) {
        return;
      }

      let response = await api.delete(
        `/user/Cart/DeleteSingleCartItem/${productId}`
      );

      if (response.data.success) {

        alert("Product Item Removed From Your Cart Successfully");

        // Cart ko dobara fetch karo
        FetchCartItems();

      }

    } catch (error) {

      console.log("Delete Cart Error =>", error);

      alert(
        error.response?.data?.message ||
        "Some Error Occurred"
      );
    }
  };
  let Increment = (product) => {

    if (product.quantity < product.availableQty) {

      setCart((oldCart) =>
        oldCart.map((item) =>
          item.productId === product.productId
            ? {
              ...item,
              quantity: item.quantity + 1,
              total:
                Number(item.price) *
                (Number(item.quantity) + 1)
            }
            : item
        )
      );

    } else {

      alert(`Only ${product.availableQty} products available`);

    }

  };
  let Decrement = (product) => {

    if (product.quantity > 1) {

      setCart((oldCart) =>
        oldCart.map((item) =>
          item.productId === product.productId
            ? {
              ...item,
              quantity: item.quantity - 1,
              total:
                Number(item.price) *
                (Number(item.quantity) - 1)
            }
            : item
        )
      );

    }

  };


  useEffect(() => {
    FetchCartItems()

  }, [])
  console.log("cart data=>", cart);

  return (
    <>
      <Header />
      <div>
        {/*------------- blog-tittle-section--------------*/}
        <section className="blog about-blog">
          <div className="container">
            <div className="blog-bradcrum">
              <span><a href="index.html">Home</a></span>
              <span className="devider">/</span>
              <span><a href="#">Cart</a></span>
            </div>
            <div className="blog-heading about-heading">
              <h1 className="heading">Cart</h1>
            </div>
          </div>
        </section>
        {/*------------- blog-tittle-section-end--------------*/}
        {/*------------- cart-section--------------*/}
        <section className="product-cart product footer-padding">
          <div className="container">
            <div className="cart-section">
              <table>
                <tbody>
                  <tr className="table-row table-top-row">
                    <td className="table-wrapper wrapper-product">
                      <h5 className="table-heading">PRODUCT</h5>
                    </td>
                    <td className="table-wrapper">
                      <div className="table-wrapper-center">
                        <h5 className="table-heading">PRICE</h5>
                      </div>
                    </td>
                    <td className="table-wrapper">
                      <div className="table-wrapper-center">
                        <h5 className="table-heading">QUANTITY</h5>
                      </div>
                    </td>
                    <td className="table-wrapper wrapper-total">
                      <div className="table-wrapper-center">
                        <h5 className="table-heading">TOTAL</h5>
                      </div>
                    </td>
                    <td className="table-wrapper">
                      <div className="table-wrapper-center">
                        <h5 className="table-heading">ACTION</h5>
                      </div>
                    </td>
                  </tr>
                  {
                    cart?.length > 0 ?
                      cart.map((value) => {
                        return (

                          <tr className="table-row ticket-row">
                            <td className="table-wrapper wrapper-product">
                              <div className="wrapper">
                                <div className="wrapper-img">
                                  <img src={value?.imgurl} />
                                </div>
                                <div className="wrapper-content">
                                  <h5 className="heading">{value.name}</h5>
                                </div>
                              </div>
                            </td>
                            <td className="table-wrapper">
                              <div className="table-wrapper-center">
                                <h5 className="heading">{value.price} RS/-</h5>
                              </div>
                            </td>
                            <td className="table-wrapper">
                              <div className="table-wrapper-center">
                                <div className="quantity">
                                  <button
                                    type="button"
                                    className="minus"
                                    onClick={() => Decrement(value)}
                                  >
                                    -
                                  </button>

                                  <span className="number">
                                    {value.quantity}
                                  </span>

                                  <button
                                    type="button"
                                    className="plus"
                                    onClick={() => Increment(value)}
                                  >
                                    +
                                  </button>


                                </div>
                              </div>
                            </td>
                            <td className="table-wrapper wrapper-total">
                              <div className="table-wrapper-center">
                                <h5 className="heading">
                                  ₹{(Number(value.price) * Number(value.quantity)).toFixed(2)}
                                </h5>
                              </div>
                            </td>
                            <td className="table-wrapper">
                              <div className="table-wrapper-center">
                                <span
                                  onClick={() => DeleteCartItems(value.productId)}
                                  style={{ cursor: "pointer" }}
                                >
                                  <svg
                                    width={10}
                                    height={10}
                                    viewBox="0 0 10 10"
                                    fill="none"
                                    xmlns="http://www.w3.org/2000/svg"
                                  >
                                    <path
                                      d="M9.7 0.3C9.3 -0.1 8.7 -0.1 8.3 0.3L5 3.6L1.7 0.3C1.3 -0.1 0.7 -0.1 0.3 0.3C-0.1 0.7 -0.1 1.3 0.3 1.7L3.6 5L0.3 8.3C-0.1 8.7 -0.1 9.3 0.3 9.7C0.7 10.1 1.3 10.1 1.7 9.7L5 6.4L8.3 9.7C8.7 10.1 9.3 10.1 9.7 9.7C10.1 9.3 10.1 8.7 9.7 8.3L6.4 5L9.7 1.7C10.1 1.3 10.1 0.7 9.7 0.3Z"
                                      fill="#AAAAAA"
                                    />
                                  </svg>
                                </span>
                              </div>
                            </td>
                          </tr>
                        )
                      }) : <h5><marquee>Your Product Cart Is Empty</marquee></h5>
                  }

                </tbody>
              </table>
            </div>
            <div className="wishlist-btn cart-btn">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  if (window.confirm("Are you sure you want to clear your cart items?")) {
                    ClearCart();
                  }
                }}
              >
                Clear Cart
              </button>
              <Link to="/shop" className="shop-btn update-btn">Update Cart</Link>
              <Link to="/checkout" className="shop-btn">Proceed to Checkout</Link>
            </div>
          </div>
        </section >
        {/*------------- cart-section-end--------------*/}
      </div >

      <Footer />
    </>
  )
}

export default Cart
