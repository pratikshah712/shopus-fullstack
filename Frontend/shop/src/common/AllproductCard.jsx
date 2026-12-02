import { Link } from "react-router-dom";

function Allproduct({ product }) {
  const productUrl = `/product-detail/${product._id}`;

  return (
    <div className="col-lg-3 col-sm-6">
        <div className="product-wrapper" data-aos="fade-up">
          <div className="product-img">
            <img
              src={product.imgurl}
              alt={product.name}
            />
            <div className="product-cart-items">
              <Link to="/cart" className="cart cart-item" aria-label="View cart" />
              <Link to="/wishlist" className="favourite cart-item" aria-label="View wishlist" />
              <Link to="/compare" className="compaire cart-item" />
            </div>
          </div>
          <div className="product-info">
            <div className="ratings">
              <span>{product.rating ? `Rating: ${product.rating}` : "New arrival"}</span>
            </div>
            <div className="product-description">
              <Link to={productUrl} className="product-details">
                <p>{product.name}</p>
              </Link>
              <div className="price">
                <span className="new-price">₹{product.price}</span>
              </div>
            </div>
          </div>
          <div className="product-cart-btn">
            <Link to={productUrl} className="product-btn">
              View Product
            </Link>
          </div>
        </div>
    </div>
  )
}
export default Allproduct;