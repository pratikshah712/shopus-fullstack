import React, { useEffect, useState } from "react";
import Header from "../comon/header";
import Footer from "../comon/footer";
import { useLocation, useParams } from "react-router-dom";
import api from "../utils/axiosConfig";

function EditProduct() {

    let { _id } = useParams()
    let singleProductData = useLocation().state
    const [product, setProduct] = useState(singleProductData)
    let [brands, setBrands] = useState([])

console.log("loc dattttttttta===",singleProductData);

    let FetchBrands = async () => {

        try {
            let response = await api.get("/ecommerce/fetchBrands")

            setBrands(response?.data.brands)
        } catch (error) {
            console.log(error);

        }

    }

    const handleInputChange = (e) => {

        setProduct({
            ...product,
            [e.target.name]: e.target.value
        })
    }

    const handleSubmit = async (e) => {
        try {
            e.preventDefault()
            let response = await api.put(`/ecommerce/updateProduct/${product._id}`, product)
            if (response?.data.success) {
                alert("Product Updated SuccesFul..")
            }
            window.location.href = "/ManageProducts"


        } catch (error) {
            console.log(error);

        }

    }

    useEffect(() => {
        FetchBrands()
    }, [])



    return (
        <>
            <Header />
            <div className="col-lg-6 mx-auto my-5">
                <div className="question-section login-section ">
                    <form className="review-form " style={{ border: "5px solid #ae1c9a", borderRadius: "20px", }} onSubmit={handleSubmit}>
                        <h5 className="comment-title">Manage Product</h5>
                        <div className=" account-inner-form">
                            <div className="review-form-name">
                                <label htmlFor="fname" className="form-label text-dark">Product Name*</label>
                                <input type="text" id="fname" className="form-control rounded-4 border-dark" placeholder="Name" name="name" value={product.name} onChange={handleInputChange} />
                            </div>
                            <div className="review-form-name">
                                <label htmlFor="imgUrl" className="form-label text-dark">Image Url*</label>
                                <input type="url" className="form-control rounded-4 border-dark" placeholder="Enter Product Image url here..." name="imgurl" value={product.imgurl} onChange={handleInputChange} />
                            </div>
                            <div className="review-form-name">
                                <label htmlFor="Brand" className="form-label mb-2 text-dark ">Brand*</label>
                                <select
                                    name="brand"
                                    value={product.brand}
                                    onChange={handleInputChange}
                                    id="Brand"
                                    className="form-select form-select-lg fs-4 form-control rounded-4 border-dark"
                                >
                                    <option value="" disabled>
                                        Select Brand
                                    </option>

                                    {brands.map((value) => (
                                        <option key={value._id} value={value.BrandName}>
                                            {value.BrandName}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="review-form-name">
                                <label htmlFor="size" className="form-label mb-2 text-dark">Size*</label>
                                <select name="size" value={product.size} onChange={handleInputChange} id="Size" className="form-select form-select-lg fs-4 form-control rounded-4 border-dark" defaultValue={""}>
                                    <option value="" disabled >Select Size</option>
                                    <option value="XXS" className="form-select form-select-lg ">XXS</option>
                                    <option value="XS" className="form-select form-select-lg ">XS</option>
                                    <option value="S" className="form-select form-select-lg ">S</option>
                                    <option value="M" className="form-select form-select-lg ">M</option>
                                    <option value="L" className="form-select form-select-lg ">L</option>
                                    <option value="XL" className="form-select form-select-lg ">XL</option>
                                    <option value="XXL" className="form-select form-select-lg ">XXL</option>
                                    <option value="3XL" className="form-select form-select-lg ">3XL</option>
                                    <option value="4XL" className="form-select form-select-lg ">4XL</option>
                                    <option value="5XL" className="form-select form-select-lg ">5XL</option>
                                </select>
                            </div>

                        </div>
                        <div className="review-textarea">
                            <label htmlFor="description" className="text-dark ">Product Description*</label>
                            <textarea className="form-control rounded-4 border-dark" name="description" value={product.description} onChange={handleInputChange} placeholder="Write Massage..........." id="ProductDescription" rows={1} defaultValue={""} />
                        </div>
                        <div className="review-form-name">
                            <label htmlFor="price" className="form-label mt-2 text-dark border-dark">Price*</label>
                            <input type="number" name="price" value={product.price} onChange={handleInputChange} className="form-control rounded-4 border-dark" />
                        </div>
                        <div className="review-form-name">
                            <label htmlFor="rating" className="form-label mt-2 text-dark" >Rating(1-10)*</label>
                            <input type="number" name="rating" value={product.rating} onChange={handleInputChange} className="form-control roun ded-4 border-dark" />
                        </div>
                        <div className="review-form-name">
                            <label htmlFor="Quantity" className="form-label mt-2 text-dark" >Quantity</label>
                            <input type="number" name="qty" value={product.qty} onChange={handleInputChange} className="form-control roun ded-4 border-dark" />
                        </div>
                        <div className="login-btn">
                            <input type="submit" className="shop-btn bg-dark" value={"Send Now"} />
                        </div>
                    </form>
                </div>
            </div>
            <Footer />
        </>
    );
}

export default EditProduct;