export const storefrontBreadcrumbRoutes = [
  { path: "/", hidden: true },
  { path: "/login", hidden: true },
  { path: "/createAccount", hidden: true },
  { path: "/forgot-password", hidden: true },
  { path: "/reset-password", hidden: true },
  { path: "/verify-email", hidden: true },
  { path: "/shop", label: "Shop", chain: [{ label: "Home", to: "/" }] },
  {
    path: "/product-detail/:_id",
    label: "Product details",
    chain: [
      { label: "Home", to: "/" },
      { label: "Shop", to: "/shop" },
    ],
  },
  {
    path: "/CategoryWiseProducts/:id",
    label: "Category",
    chain: [
      { label: "Home", to: "/" },
      { label: "Shop", to: "/shop" },
    ],
  },
  {
    path: "/BrandWiseProducts/:id",
    label: "Brand",
    chain: [
      { label: "Home", to: "/" },
      { label: "Shop", to: "/shop" },
    ],
  },
  { path: "/about", label: "About us", chain: [{ label: "Home", to: "/" }] },
  { path: "/blog", label: "Blog", chain: [{ label: "Home", to: "/" }] },
  { path: "/privacy", label: "Privacy policy", chain: [{ label: "Home", to: "/" }] },
  { path: "/terms", label: "Terms and conditions", chain: [{ label: "Home", to: "/" }] },
  { path: "/faq", label: "Frequently asked questions", chain: [{ label: "Home", to: "/" }] },
  { path: "/ContactUS", label: "Contact us", chain: [{ label: "Home", to: "/" }] },
  { path: "/becomeVendor", label: "Become a seller", chain: [{ label: "Home", to: "/" }] },
  { path: "/compare", label: "Compare", chain: [{ label: "Home", to: "/" }] },
  { path: "/cart", label: "Cart", chain: [{ label: "Home", to: "/" }] },
  { path: "/wishlist", label: "Wishlist", chain: [{ label: "Home", to: "/" }] },
  { path: "/order", label: "Track order", chain: [{ label: "Home", to: "/" }] },
  { path: "/return-requests", label: "Return requests", chain: [{ label: "Home", to: "/" }] },
  { path: "/userDashboard", label: "Dashboard", chain: [{ label: "Home", to: "/" }] },
  { path: "/userProfile", label: "My profile", chain: [{ label: "Home", to: "/" }] },
  { path: "/addresses", label: "Addresses", chain: [{ label: "Home", to: "/" }] },
  { path: "/intelligence", label: "Intelligence dashboard", chain: [{ label: "Home", to: "/" }] },
  { path: "/seller/support-tickets", label: "Seller support tickets", chain: [{ label: "Home", to: "/" }] },
  { path: "/seller/return-requests", label: "Seller return requests", chain: [{ label: "Home", to: "/" }] },
  {
    path: "/checkout",
    label: "Checkout",
    chain: [
      { label: "Home", to: "/" },
      { label: "Cart", to: "/cart" },
    ],
  },
  {
    path: "/order-success",
    label: "Order success",
    chain: [
      { label: "Home", to: "/" },
      { label: "Orders", to: "/order" },
    ],
  },
  { path: "/ManageBrands", label: "Manage brands", chain: [{ label: "Home", to: "/" }] },
  {
    path: "/AddBrand",
    label: "Add brand",
    chain: [
      { label: "Home", to: "/" },
      { label: "Manage brands", to: "/ManageBrands" },
    ],
  },
  { path: "/ManageProducts", label: "Manage products", chain: [{ label: "Home", to: "/" }] },
  {
    path: "/AddProduct",
    label: "Add product",
    chain: [
      { label: "Home", to: "/" },
      { label: "Manage products", to: "/ManageProducts" },
    ],
  },
  {
    path: "/updateProducts/:_id",
    label: "Edit product",
    chain: [
      { label: "Home", to: "/" },
      { label: "Manage products", to: "/ManageProducts" },
    ],
  },
  { path: "/deleteProducts/:_id", label: "Manage products", chain: [{ label: "Home", to: "/" }] },
  { path: "/ManageCategory", label: "Manage categories", chain: [{ label: "Home", to: "/" }] },
  {
    path: "/AddCategory",
    label: "Add category",
    chain: [
      { label: "Home", to: "/" },
      { label: "Manage categories", to: "/ManageCategory" },
    ],
  },
  { path: "/deleteCategory/:_id", label: "Manage categories", chain: [{ label: "Home", to: "/" }] },
  { path: "/AddToCart", label: "Add to cart", chain: [{ label: "Home", to: "/" }] },
]

