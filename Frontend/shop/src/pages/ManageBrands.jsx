import React, { useEffect, useState } from 'react'
import Header from '../comon/header'
import Footer from '../comon/footer'
import axios from "axios"
import GetToken from '../utils/getToken'
import { Link } from 'react-router-dom'
import api from '../utils/axiosConfig'


function ManageBrands() {

  let [brands, setBrands] = useState([])

  let fetchBrands = async () => {
    try {
      let response = await api.get("/ecommerce/fetchBrands")

      setBrands(response.data.brands)
    } catch (error) {
      console.log(error);

    }
  }

  let DeleteBrands = async (BrandId) => {
    try {
      let response = await api.delete(`/ecommerce/deleteBrands/${BrandId}`)
    } catch (error) {
      console.log(error);

    }

    if (response.data.success) {
      alert("Brand  Deleted SuccesFully")
    }
    fetchBrands()
  }

  useEffect(() => {
    fetchBrands()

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
            <span><a href="#">Manage Brands</a></span>
          </div>
          <div className="blog-heading about-heading">
            <h1 className="heading">Manage Brand</h1>
          </div>
        </div>
      </section>
      {/*------------- blog-tittle-section-end--------------*/}
      {/*------------- cart-section--------------*/}
      <section className="product-cart product footer-padding">
        <div className="container">
          <div className="cart-section">
            <div className='text-end '>
              <Link to="/AddBrand" className='btn btn-primary py-3'>+ Add Brand</Link>
            </div>
            <table>
              <tbody>
                <tr className="table-row table-top-row">
                  <td className="table-wrapper wrapper-product">
                    <h5 className="table-heading">PRODUCT</h5>
                  </td>

                  <td className="table-wrapper">
                    <div className="table-wrapper-center">
                      <h5 className="table-heading">ACTION</h5>
                    </div>
                  </td>
                </tr>
                {
                  brands.map((value) => {
                    return (
                      <>
                        <tr className="table-row ticket-row">
                          <td className="table-wrapper wrapper-product">
                            <div className="wrapper">
                              <div className="wrapper-img">
                                <img src={value.imgUrl} />
                              </div>
                              <div className="wrapper-content">
                                <h5 className="heading">{value.BrandName}</h5>
                              </div>
                            </div>
                          </td>

                          <td className="table-wrapper">
                            <div className="table-wrapper-center">
                              <span>
                                <Link onClick={() => { if (confirm(("Are You Sure You Want To Delete ?"))) { DeleteBrands(value._id) } }}><img src="https://cdn-icons-png.flaticon.com/256/6861/6861362.png" width={"31px"} alt="" /></Link>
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

export default ManageBrands



{/*------------- cart-section-end--------------*/ }