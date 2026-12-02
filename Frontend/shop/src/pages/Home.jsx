import { useEffect, useState } from "react";
import Footer from "../comon/footer";
import Header from "../comon/header";
import { Link } from "react-router-dom";
import "./css/HomePage.css";
import Allproduct from "../common/AllproductCard";
import api from "../utils/axiosConfig";

function HomePage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await api.get("/ecommerce/fetchProducts");
        if (!Array.isArray(response.data.Products)) {
          throw new Error("The products API returned an invalid response.");
        }
        setProducts(response.data.Products);
      } catch (fetchError) {
        console.error("Failed to load homepage products:", fetchError);
        setError("Products are unavailable right now. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  return (
    <div>
      <Header />
      {/*------------- hero-section -------------*/}
      <section id="hero" className="hero">
        <div className="swiper hero-swiper">
          <div className="swiper-wrapper hero-wrapper">
            <div className="swiper-slide hero-slider-one">
              <div className="container">
                <div className="col-lg-6">
                  <div className="wrapper-section" data-aos="fade-up">
                    <div className="wrapper-info">
                      <h5 className="wrapper-subtitle">
                        UP TO <span className="wrapper-inner-title">70%</span>{" "}
                        OFF
                      </h5>
                      <h1 className="wrapper-details">
                        Fashion Collection Summer Sale
                      </h1>
                      <Link to="/shop" className="shop-btn">
                        Shop Now
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="swiper-slide hero-slider-two">
              <div className="container">
                <div className="col-lg-6">
                  <div className="wrapper-section">
                    <div className="wrapper-info">
                      <h5 className="wrapper-subtitle">
                        UP TO <span className="wrapper-inner-title">70%</span>{" "}
                        OFF
                      </h5>
                      <h1 className="wrapper-details">
                        Fashion Collection Summer Sale
                      </h1>
                      <Link to="/shop" className="shop-btn">
                        Shop Now
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="swiper-slide hero-slider-three">
              <div className="container">
                <div className="col-lg-6">
                  <div className="wrapper-section">
                    <div className="wrapper-info">
                      <h5 className="wrapper-subtitle">
                        UP TO <span className="wrapper-inner-title">70%</span>{" "}
                        OFF
                      </h5>
                      <h1 className="wrapper-details">
                        Fashion Collection Summer Sale
                      </h1>
                      <Link to="/shop" className="shop-btn">
                        Shop Now
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="swiper-pagination" />
        </div>
      </section>
      {/*------------- hero-section-end -------------*/}
      {/*------------- style-section -------------*/}
      <section className="product fashion-style">
        <div className="container">
          <div className="style-section">
            <div className="row gy-4 gx-5 gy-lg-0">
              <div className="col-lg-6">
                <div
                  className="product-wrapper wrapper-one"
                  data-aos="fade-right"
                >
                  <div className="wrapper-info">
                    <span className="wrapper-subtitle">NEW STYLE</span>
                    <h4 className="wrapper-details">
                      Get 65% Offer
                      <span className="wrapper-inner-title">
                        &amp; Make New
                      </span>{" "}
                      Fusion.
                    </h4>
                    <Link to="/shop" className="shop-btn">
                      Shop Now
                      <span>
                        <svg
                          width={8}
                          height={14}
                          viewBox="0 0 8 14"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <rect
                            x="1.45312"
                            y="0.914062"
                            width="9.25346"
                            height="2.05632"
                            transform="rotate(45 1.45312 0.914062)"
                          />
                          <rect
                            x={8}
                            y="7.45703"
                            width="9.25346"
                            height="2.05632"
                            transform="rotate(135 8 7.45703)"
                          />
                        </svg>
                      </span>
                    </Link>
                  </div>
                </div>
              </div>
              <div className="col-lg-6">
                <div className="product-wrapper wrapper-two" data-aos="fade-up">
                  <div className="wrapper-info">
                    <span className="wrapper-subtitle">Mega OFFER</span>
                    <h4 className="wrapper-details">
                      Make your New
                      <span className="wrapper-inner-title">
                        Styles with Our
                      </span>
                      Products
                    </h4>
                    <Link to="/shop" className="shop-btn">
                      Shop Now
                      <span>
                        <svg
                          width={8}
                          height={14}
                          viewBox="0 0 8 14"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <rect
                            x="1.45312"
                            y="0.914062"
                            width="9.25346"
                            height="2.05632"
                            transform="rotate(45 1.45312 0.914062)"
                          />
                          <rect
                            x={8}
                            y="7.45703"
                            width="9.25346"
                            height="2.05632"
                            transform="rotate(135 8 7.45703)"
                          />
                        </svg>
                      </span>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      {/*------------- style-section-end -------------*/}

      {/*------------- arrival-section-------------*/}
      <section className="product arrival">
        <div className="container">
          <div className="section-title">
            <h5>NEW ARRIVALS</h5>
            <Link to="/shop" className="view">
              View All
            </Link>
          </div>
          <div className="arrival-section">
            <div className="row g-5">
              {loading && <p role="status">Loading products...</p>}
              {!loading && error && <p role="alert">{error}</p>}
              {!loading && !error && products.length === 0 && (
                <p>No products are available yet.</p>
              )}
              {!loading &&
                !error &&
                products.map((product) => (
                  <Allproduct key={product._id} product={product} />
                ))}
            </div>
          </div>
        </div>
      </section>
      {/*------------- arrival-section-end-------------*/}
      <Footer />
    </div>
  );
}
export default HomePage;
