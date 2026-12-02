import { Link } from "react-router-dom";
import Footer from "../comon/footer";
import Header from "../comon/header";
import "./css/AboutPage.css";

const marketplaceFeatures = [
  {
    number: "01",
    title: "Browse your way",
    description:
      "Explore products through a shared catalog, or narrow your search by category and brand.",
    link: "/shop",
    linkLabel: "Explore the shop",
  },
  {
    number: "02",
    title: "A place for sellers",
    description:
      "The marketplace includes a vendor onboarding path and dedicated seller support tools.",
    link: "/becomeVendor",
    linkLabel: "Become a seller",
  },
  {
    number: "03",
    title: "Shopping tools in one place",
    description:
      "Move from cart and checkout to order tracking and account tools in one connected experience.",
    link: "/order",
    linkLabel: "Track an order",
  },
];

const values = [
  {
    title: "Make discovery simple",
    description:
      "Clear categories, brand browsing, and useful product details help shoppers find what they came for.",
  },
  {
    title: "Build for both sides",
    description:
      "A good marketplace should work for the people shopping and the sellers bringing products to them.",
  },
  {
    title: "Keep the experience connected",
    description:
      "Shopping, account, and support tools belong together—not scattered across separate journeys.",
  },
];

function About() {
  return (
    <>
      <Header />
      <main className="shopus-about">
        <section className="shopus-about-hero">
          <div className="container">
            <nav className="shopus-about-breadcrumb" aria-label="Breadcrumb">
              <Link to="/">Home</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">About us</span>
            </nav>

            <div className="shopus-about-hero-grid">
              <div className="shopus-about-hero-copy">
                <p className="shopus-about-eyebrow">A marketplace for everyday discoveries</p>
                <h1>Good finds. A smoother way to shop.</h1>
                <p className="shopus-about-lead">
                  Shopus brings products, brands, and sellers together—helping
                  shoppers discover what they need and giving sellers a place
                  to reach them.
                </p>
                <div className="shopus-about-actions">
                  <Link className="shopus-about-button shopus-about-button-primary" to="/shop">
                    Browse the shop
                    <span aria-hidden="true">→</span>
                  </Link>
                  <Link className="shopus-about-text-link" to="/becomeVendor">
                    Sell with Shopus <span aria-hidden="true">↗</span>
                  </Link>
                </div>
              </div>
              <div className="shopus-about-hero-image">
                <img
                  src="/assets/images/homepage-one/about/about-img-1.webp"
                  alt="Shoppers enjoying the excitement of discovering something new"
                />
                <div className="shopus-about-image-note">
                  <span className="shopus-about-image-dot" />
                  <span>Made for shoppers and sellers</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="shopus-about-story shopus-about-section">
          <div className="container">
            <div className="shopus-about-story-grid">
              <div>
                <p className="shopus-about-eyebrow">Why Shopus</p>
                <h2>One place to discover, shop, and grow.</h2>
              </div>
              <div className="shopus-about-story-copy">
                <p>
                  The idea behind Shopus is straightforward: finding the right
                  product should feel easy, and sellers should have a clear way
                  to bring their products to more shoppers.
                </p>
                <p>
                  That purpose shapes the marketplace today. Product discovery,
                  category and brand browsing, seller onboarding, checkout,
                  order tools, and seller support are brought together in one
                  storefront.
                </p>
                <Link className="shopus-about-inline-link" to="/ContactUS">
                  Have a question? Talk to us <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="shopus-about-values shopus-about-section">
          <div className="container">
            <div className="shopus-about-section-heading">
              <p className="shopus-about-eyebrow">Our mission &amp; values</p>
              <h2>Useful by design. People at the center.</h2>
              <p>
                We want online shopping to be easier to navigate for customers
                and more accessible for the sellers who serve them.
              </p>
            </div>
            <div className="shopus-about-value-grid">
              {values.map((value, index) => (
                <article className="shopus-about-value-card" key={value.title}>
                  <span className="shopus-about-card-number">
                    0{index + 1}
                  </span>
                  <h3>{value.title}</h3>
                  <p>{value.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="shopus-about-features shopus-about-section">
          <div className="container">
            <div className="shopus-about-section-heading shopus-about-section-heading-light">
              <p className="shopus-about-eyebrow">What makes Shopus different</p>
              <h2>A connected marketplace, not just a product list.</h2>
              <p>
                Here are some of the practical ways the Shopus experience is
                built around shopping and selling.
              </p>
            </div>
            <div className="shopus-about-feature-grid">
              {marketplaceFeatures.map((feature) => (
                <article className="shopus-about-feature-card" key={feature.number}>
                  <span className="shopus-about-feature-number">{feature.number}</span>
                  <h3>{feature.title}</h3>
                  <p>{feature.description}</p>
                  <Link to={feature.link}>
                    {feature.linkLabel} <span aria-hidden="true">→</span>
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="shopus-about-community shopus-about-section">
          <div className="container">
            <div className="shopus-about-community-grid">
              <div className="shopus-about-community-image">
                <img
                  src="/assets/images/homepage-one/about/about-img-3.webp"
                  alt="A shopper surrounded by colorful shopping bags"
                  loading="lazy"
                />
              </div>
              <div className="shopus-about-community-copy">
                <p className="shopus-about-eyebrow">People &amp; culture</p>
                <h2>Better shopping is a team effort.</h2>
                <p>
                  Shopus is shaped by the needs of the people who use it:
                  shoppers looking for a straightforward journey and sellers
                  who need practical ways to manage and grow their presence.
                </p>
                <div className="shopus-about-community-points">
                  <div>
                    <span aria-hidden="true">01</span>
                    <p>Listen to what shoppers and sellers need.</p>
                  </div>
                  <div>
                    <span aria-hidden="true">02</span>
                    <p>Make support and essential tools easy to find.</p>
                  </div>
                  <div>
                    <span aria-hidden="true">03</span>
                    <p>Keep improving the experience from discovery to delivery.</p>
                  </div>
                </div>
                <Link className="shopus-about-inline-link" to="/seller/support-tickets">
                  Visit seller support <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>
          </div>
        </section>

 
      </main>
      <Footer />
    </>
  );
}

export default About;
