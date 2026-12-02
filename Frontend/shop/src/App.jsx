import { BrowserRouter, Route, Routes } from "react-router-dom"
import Home from "./pages/Home"
import Shop from "./pages/shop"
import ProductDetail from "./pages/product_detail"
import Privacy from "./pages/privacy"
import Terms from "./pages/Terms"
import Faq from "./pages/faq"
import About from "./pages/About"
import Blog from "./pages/Blog"
import UserDashboard from "./pages/userDashboard"
import ContactUs from "./pages/ContactUs"
import BecomeVendor from "./pages/becomeVendor"
import Login from "./pages/Login"
import Cart from "./pages/cart"
import Wishlist from "./pages/wishlist"
import Compare from "./pages/compare"
import Order from "./pages/order"
import UserProfile from "./pages/userProfile"
import CreateAccount from "./pages/createAccount"
import ManageBrands from "./pages/ManageBrands"
import AddBrand from "./pages/AddBrand"   
import EditProduct from "./pages/updateProduct"
import ManageProducts from "./pages/ManageProducts"
import AddProduct from "./pages/AddProduct"
import UpdateProducts from "./pages/AddProduct"
import ManageCategory from "./pages/ManageCategory"
import AddCategory from "./pages/AddCategory"
import CategoryWiseProducts from "./pages/CategoryWiseProducts"
import BrandWiseProducts from "./pages/BrandWiseProducts"
import AddToCart from "./pages/AddToCart"
import Checkout from "./pages/checkout"
import OrderSuccess from "./pages/orderSuccess"
import ForgotPassword from "./pages/ForgotPassword"
import ResetPassword from "./pages/ResetPassword"
import Addresses from "./pages/Addresses"
import SellerSupportTickets from "./pages/SellerSupportTickets"
import Chatbot from "./common/Chatbot/Chatbot"
import IntelligenceDashboard from "./pages/IntelligenceDashboard"
import ProtectedRoute from "./utils/ProtectedRoute"
import EmailVerification from "./pages/EmailVerification"
import ReturnRequests from "./pages/ReturnRequests"
import SellerReturnRequests from "./pages/SellerReturnRequests"



function App() {

  return (
    <>
      <BrowserRouter>
        <Chatbot />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/product-detail/:_id" element={<ProductDetail />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/faq" element={<Faq />} />
          <Route path="/about" element={<About />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/userDashboard" element={<ProtectedRoute allowedRoles={["User", "Seller"]}><UserDashboard /></ProtectedRoute>} />
          <Route path="/intelligence" element={<ProtectedRoute allowedRoles={["User", "Seller", "Admin"]}><IntelligenceDashboard /></ProtectedRoute>} />
          <Route path="/ContactUS" element={<ContactUs />} />
          <Route path="/becomeVendor" element={<ProtectedRoute allowedRoles={["User", "Seller"]}><BecomeVendor /></ProtectedRoute>} />
          <Route path="/verify-email" element={<EmailVerification />} />
          <Route path="/login" element={<Login />} />
          <Route path="/cart" element={<ProtectedRoute allowedRoles={["User"]}><Cart /></ProtectedRoute>} />
          <Route path="/wishlist" element={<ProtectedRoute allowedRoles={["User"]}><Wishlist /></ProtectedRoute>} />
          <Route path="/compare" element={< Compare />} />
          <Route path="/order" element={<ProtectedRoute allowedRoles={["User"]}><Order /></ProtectedRoute>} />
          <Route path="/return-requests" element={<ProtectedRoute allowedRoles={["User"]}><ReturnRequests /></ProtectedRoute>} />
          <Route path="/userProfile" element={<ProtectedRoute allowedRoles={["User", "Seller", "Admin"]}><UserProfile /></ProtectedRoute>} />
          <Route path="/createAccount" element={<CreateAccount />} />
          <Route path="/ManageBrands" element={<ProtectedRoute allowedRoles={["Admin"]}><ManageBrands /></ProtectedRoute>} />
          <Route path="/ManageProducts" element={<ProtectedRoute allowedRoles={["Seller", "Admin"]}><ManageProducts /></ProtectedRoute>} />
          <Route path="/AddProduct" element={<ProtectedRoute allowedRoles={["Seller", "Admin"]}><AddProduct /></ProtectedRoute>} />
          <Route path="/updateProducts/:_id" element={<ProtectedRoute allowedRoles={["Seller", "Admin"]}><EditProduct /></ProtectedRoute>} />
          <Route path="/deleteProducts/:_id" element={<ProtectedRoute allowedRoles={["Seller", "Admin"]}><ManageProducts /></ProtectedRoute>} />
          <Route path="/ManageCategory" element={<ProtectedRoute allowedRoles={["Admin"]}><ManageCategory /></ProtectedRoute>} />
          <Route path="/AddCategory" element={<ProtectedRoute allowedRoles={["Admin"]}><AddCategory /></ProtectedRoute>} />
          <Route path="/deleteCategory/:_id" element={<ProtectedRoute allowedRoles={["Admin"]}><ManageCategory /></ProtectedRoute>} />
          <Route path="/CategoryWiseProducts/:id" element={<CategoryWiseProducts />} />
          <Route path="/BrandWiseProducts/:id" element={<BrandWiseProducts />} />
          <Route path="/AddBrand" element={<ProtectedRoute allowedRoles={["Admin"]}><AddBrand /></ProtectedRoute>} />
          <Route path="/AddToCart" element={<AddToCart />} />
          <Route path="/checkout" element={<ProtectedRoute allowedRoles={["User"]}><Checkout /></ProtectedRoute>} />
          <Route path="/order-success" element={<ProtectedRoute allowedRoles={["User"]}><OrderSuccess /></ProtectedRoute>} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/addresses" element={<ProtectedRoute allowedRoles={["User", "Seller", "Admin"]}><Addresses /></ProtectedRoute>} />
          <Route path="/seller/support-tickets" element={<ProtectedRoute allowedRoles={["Seller"]}><SellerSupportTickets /></ProtectedRoute>} />
          <Route path="/seller/return-requests" element={<ProtectedRoute allowedRoles={["Seller"]}><SellerReturnRequests /></ProtectedRoute>} />
 
          <Route path="*" element={<h1>404 page not found</h1>} />

        </Routes>
      </BrowserRouter>
    </>
  )
}

export default App
