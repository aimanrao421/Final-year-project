import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { auth, db } from "../firebase/firebase";
import { onAuthStateChanged, signOut, User } from "firebase/auth";
import { doc, getDoc, collection, query, where, getDocs } from "firebase/firestore";
import { FaUserCircle, FaCaretDown } from "react-icons/fa";

const SiteNavbar = () => {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<string>("customer");
  const [showDropdown, setShowDropdown] = useState(false);
  const [unreadNotifs, setUnreadNotifs] = useState(0);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        try {
          // FIX: Double doc() wrap ko hata kar single reference kar diya hai
          const userDoc = await getDoc(doc(db, "users", currentUser.uid));
          if (userDoc.exists()) {
            setRole(userDoc.data().role || "customer");
          }
        } catch (error) { 
          console.error("Role fetching error:", error);
          setRole("customer"); 
        }
        
        // Fetch unread notifications count
        try {
          const nSnap = await getDocs(query(collection(db, "Notification"), where("userId", "==", currentUser.uid), where("read", "==", false)));
          setUnreadNotifs(nSnap.size);
        } catch { /* */ }
      }
    });
    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    setShowDropdown(false);
    navigate("/login");
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav style={{
      display: "flex", justifyContent: "space-between", alignItems: "center",
      padding: "10px 60px", backgroundColor: "#fff", borderBottom: "1px solid #eee",
      position: "sticky", top: 0, zIndex: 1000, width: "100%", boxSizing: "border-box"
    }}>
      {/* Logo */}
      <div style={{ display: "flex", alignItems: "center", cursor: "pointer", gap: "10px" }} onClick={() => navigate("/")}>
        <img
          src="https://parisabeauty.simplybook.me/uploads/parisabeauty/image_files/preview/5af8e95f073f5fd0f441525ccea4de40.png"
          alt="Parisa Logo"
          style={{ width: "45px", height: "45px", objectFit: "contain" }}
        />
        <span style={{ fontSize: "22px", fontWeight: "bold", color: "#f97316" }}>Parisa Salon</span>
      </div>

      {/* Nav Links */}
      <div style={{ display: "flex", gap: "35px" }}>
        <Link to="/services" style={{ textDecoration: "none", fontSize: "15px", color: isActive("/services") ? "#000" : "#888", fontWeight: isActive("/services") ? "bold" : "500" }}>Services</Link>
        <Link to="/products" style={{ textDecoration: "none", fontSize: "15px", color: isActive("/products") ? "#000" : "#888", fontWeight: isActive("/products") ? "bold" : "500" }}>Products</Link>
        <Link to="/offers" style={{ textDecoration: "none", fontSize: "15px", color: isActive("/offers") ? "#000" : "#888", fontWeight: isActive("/offers") ? "bold" : "500" }}>Offers</Link>
        <Link to="/stories" style={{ textDecoration: "none", fontSize: "15px", color: isActive("/stories") ? "#000" : "#888", fontWeight: isActive("/stories") ? "bold" : "500" }}>Stories</Link>
        <Link to="/contact" style={{ textDecoration: "none", fontSize: "15px", color: isActive("/contact") ? "#000" : "#888", fontWeight: isActive("/contact") ? "bold" : "500" }}>Contact Us</Link>
        
        {/* Admin Dashboard Navigation Link */}
        {user && role === "admin" && (
          <Link to="/admin" style={{ textDecoration: "none", fontSize: "15px", color: "#f97316", fontWeight: "bold" }}>⚙️ Admin Panel</Link>
        )}
      </div>

      {/* Auth Section */}
      <div style={{ position: "relative" }}>
        {user ? (
          <div style={{ position: "relative" }}>
            <div
              style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer" }}
              onClick={() => setShowDropdown(!showDropdown)}
            >
              <FaUserCircle size={24} color="#f97316" />
              <span style={{ fontWeight: "bold", color: "#333", fontSize: "14px" }}>
                {user.displayName || "User"}
              </span>
              <FaCaretDown size={14} color="#333" />
            </div>
            {showDropdown && (
              <div style={{
                position: "absolute", top: "140%", right: 0, width: "160px",
                backgroundColor: "#fff", boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                borderRadius: "8px", overflow: "hidden", zIndex: 999
              }}>
                <div style={{ padding: "12px 15px", cursor: "pointer", fontSize: "14px", borderBottom: "1px solid #eee" }}
                  onClick={() => { navigate("/profile"); setShowDropdown(false); }}>
                  👤 My Profile
                  {unreadNotifs > 0 && (
                    <span style={{ marginLeft: "8px", backgroundColor: "#ef4444", color: "#fff", borderRadius: "50%", padding: "1px 6px", fontSize: "10px", fontWeight: "bold" }}>
                      {unreadNotifs}
                    </span>
                  )}
                </div>
                <div style={{ padding: "12px 15px", cursor: "pointer", fontSize: "14px", color: "#f44336", fontWeight: "bold" }}
                  onClick={handleLogout}>
                  🚪 Logout
                </div>
              </div>
            )}
          </div>
        ) : (
          /* Proper Sign In & Sign Up buttons setup */
          <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
            <button style={{ border: "1px solid #f97316", background: "transparent", padding: "6px 15px", borderRadius: "20px", color: "#f97316", cursor: "pointer", fontSize: "14px", fontWeight: "500" }}
              onClick={() => navigate("/login")}>
              Sign In
            </button>
            <button style={{ background: "#f97316", color: "#fff", border: "none", padding: "6px 15px", borderRadius: "20px", fontWeight: "bold", cursor: "pointer", fontSize: "14px" }}
              onClick={() => navigate("/signup")}>
              Sign Up
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};

export default SiteNavbar;