import { createBrowserRouter, RouterProvider, Routes, Route, useLocation } from "react-router-dom";
import SiteNavbar from "./components/SiteNavbar";
import Footer from "./components/Footer";
import AIChatbot from "./components/AIChatbot";

// Customer Screens
import Home from "./screens/Home";
import Login from "./screens/Login";
import Signup from "./screens/Signup";
import Services from "./screens/Services";
import Products from "./screens/Products";
import Contact from "./screens/Contact";
import Profile from "./screens/Profile";
import Offers from "./screens/Offers";
import Stories from "./screens/Stories";
import FAQ from "./screens/FAQ";
import ForgotPassword from "./screens/ForgotPassword";
import ServiceDetailScreen from "./screens/ServiceDetailScreen";
import BookingScreen from "./screens/BookingScreen";
import Basket from "./screens/Basket";
import Checkout from "./screens/Checkout";

// Admin Pages
import AdminLogin from "./admin/AdminLogin";
import AdminLayout from "./admin/AdminLayout";
import AdminDashboard from "./admin/AdminDashboard";
import ManageServices from "./admin/ManageServices";
import ManageBookings from "./admin/ManageBookings";
import ManageUsers from "./admin/ManageUsers";
import AdminProducts from "./admin/AdminProducts";
import ManageOffers from "./admin/ManageOffers";
import ManageOrders from "./admin/ManageOrders";
import AdminStories from "./admin/AdminStories";
import AdminContacts from "./admin/AdminContacts";
import ManageSlots from "./admin/ManageSlots";
import PaymentApprovals from "./admin/PaymentApprovals";
import AddUserByAdmin from "./admin/AddUserByAdmin";
import AdminPanel from "./admin/AdminPanel";
import AdminRatings from "./admin/AdminRatings"; 

function AppContent() {
  const location = useLocation();
  const path = location.pathname.toLowerCase();

  // Navbar, Footer aur Chatbot in screens par hide hoga
  const hideNav =
    path === "/login" ||
    path === "/signup" ||
    path === "/forgot-password" ||
    path === "/admin-login" ||
    path.startsWith("/admin");

  return (
    <>
      {!hideNav && <SiteNavbar />}
      {!hideNav && <AIChatbot />}

      <Routes>
        {/* Customer Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/services" element={<Services />} />
        <Route path="/service-details/:id" element={<ServiceDetailScreen />} />
        <Route path="/booking/:id" element={<BookingScreen />} />
        <Route path="/products" element={<Products />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/offers" element={<Offers />} />
        <Route path="/stories" element={<Stories />} />
        <Route path="/faq" element={<FAQ />} />
        <Route path="/basket" element={<Basket />} />
        <Route path="/checkout" element={<Checkout />} />

        {/* Admin Login */}
        <Route path="/admin-login" element={<AdminLogin />} />

        {/* Admin Nested Routes */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="bookings" element={<ManageBookings />} />
          <Route path="payment-approvals" element={<PaymentApprovals />} />
          <Route path="slots" element={<ManageSlots />} />
          <Route path="services" element={<ManageServices />} />
          <Route path="users" element={<ManageUsers />} />
          <Route path="add-user" element={<AddUserByAdmin />} />
          <Route path="panel" element={<AdminPanel />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="orders" element={<ManageOrders />} />
          <Route path="offers" element={<ManageOffers />} />
          <Route path="stories" element={<AdminStories />} />
          <Route path="contacts" element={<AdminContacts />} />
          <Route path="ratings" element={<AdminRatings />} /> 
        </Route>

        {/* 404 Fallback Page */}
        <Route path="*" element={
          <div style={{ textAlign: "center", padding: "100px 20px", fontFamily: "Arial" }}>
            <h1 style={{ fontSize: "80px", color: "#e5e7eb", margin: 0 }}>404</h1>
            <p style={{ color: "#9ca3af", fontSize: "18px" }}>Page not found</p>
            <a href="/" style={{ color: "#f97316", textDecoration: "none", fontWeight: "bold" }}>← Go Home</a>
          </div>
        } />
      </Routes>

      {!hideNav && <Footer />}
    </>
  );
}

// Router configuration with wildcard support
const router = createBrowserRouter([
  {
    path: "/*",
    element: <AppContent />,
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}