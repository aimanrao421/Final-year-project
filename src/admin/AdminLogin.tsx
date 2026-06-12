import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { signInWithEmailAndPassword } from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { auth, db } from "../firebase/firebase";
import { FaEye, FaEyeSlash } from "react-icons/fa";

// ✅ Yeh emails automatically admin hain
const ADMIN_EMAILS = ["aimanrao421@gmail.com", "aiman412@gmail.com"];

export default function AdminLogin() {
  const [email, setEmail]     = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      const uid  = cred.user.uid;
      const userRef = doc(db, "users", uid);
      const userDoc = await getDoc(userRef);

      // ✅ Agar ye admin email hai to auto admin banao
      const isAdminEmail = ADMIN_EMAILS.includes(email.toLowerCase().trim());

      if (!userDoc.exists()) {
        // Document nahi hai — banao
        await setDoc(userRef, {
          uid,
          email: cred.user.email,
          displayName: cred.user.displayName || email.split("@")[0],
          role: isAdminEmail ? "admin" : "customer",
          approved: true, status: "active",
          createdAt: new Date().toISOString(),
        });
        if (isAdminEmail) { navigate("/admin"); return; }
        await auth.signOut();
        setError("❌ Aapka admin account nahi hai.");
        setLoading(false);
        return;
      }

      const data = userDoc.data();
      let role = data.role;

      // Auto upgrade karo agar admin email hai
      if (isAdminEmail && role !== "admin") {
        await setDoc(userRef, { role: "admin" }, { merge: true });
        role = "admin";
      }

      if (role !== "admin") {
        await auth.signOut();
        setError(`❌ Aapka role "${role}" hai — Admin nahi!\n\nSirf admin yahan login kar sakta hai.`);
        setLoading(false);
        return;
      }

      navigate("/admin");

    } catch (err: any) {
      if (err.code === "auth/user-not-found" || err.code === "auth/wrong-password" || err.code === "auth/invalid-credential")
        setError("❌ Email ya Password galat hai.");
      else if (err.code === "auth/too-many-requests")
        setError("⚠️ Zyada attempts. Kuch der baad try karein.");
      else setError("❌ " + err.message);
    }
    setLoading(false);
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg,#1a1a2e 0%,#16213e 60%,#0f3460 100%)",
      display: "flex", alignItems: "center", justifyContent: "center",
      padding: 20, fontFamily: "Arial, sans-serif"
    }}>
      <div style={{ width: "100%", maxWidth: 420 }}>

        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 30 }}>
          <div style={{ width: 80, height: 80, borderRadius: "50%", background: "linear-gradient(135deg,#f97316,#ea580c)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", fontSize: 35, boxShadow: "0 8px 25px rgba(249,115,22,.45)" }}>
            ⚙️
          </div>
          <h1 style={{ color: "#fff", fontSize: 26, fontWeight: "bold", margin: "0 0 5px" }}>Admin Login</h1>
          <p style={{ color: "rgba(255,255,255,.55)", fontSize: 14, margin: 0 }}>Parisa Salon — Admin Panel</p>
        </div>

        {/* Card */}
        <div style={{ backgroundColor: "#fff", borderRadius: 22, padding: "32px 28px", boxShadow: "0 25px 60px rgba(0,0,0,.4)" }}>

          {/* Info */}
          <div style={{ backgroundColor: "#f0fdf4", border: "1px solid #86efac", borderRadius: 10, padding: "12px 14px", marginBottom: 20 }}>
            <p style={{ margin: 0, fontSize: 13, color: "#166534", fontWeight: "600" }}>
              ✅ Admin email se login karein:
            </p>
            <p style={{ margin: "3px 0 0", fontSize: 12, color: "#15803d" }}>
              {ADMIN_EMAILS.join(" / ")}
            </p>
          </div>

          {error && (
            <div style={{ backgroundColor: "#fef2f2", border: "1px solid #fca5a5", borderRadius: 10, padding: "12px 14px", marginBottom: 16, fontSize: 13, color: "#b91c1c", whiteSpace: "pre-line" }}>
              {error}
            </div>
          )}

          <form onSubmit={handleLogin}>
            {/* Email */}
            <div style={{ marginBottom: 14 }}>
              <label style={{ display: "block", fontSize: 13, fontWeight: "700", color: "#374151", marginBottom: 7 }}>Email</label>
              <input type="email" placeholder="aimanrao421@gmail.com"
                value={email} onChange={e => setEmail(e.target.value)} required
                style={{ width: "100%", padding: "13px 16px", borderRadius: 10, border: "2px solid #e5e7eb", outline: "none", fontSize: 14, boxSizing: "border-box" }}
                onFocus={e => e.target.style.borderColor="#f97316"} onBlur={e => e.target.style.borderColor="#e5e7eb"} />
            </div>

            {/* Password */}
            <div style={{ marginBottom: 22 }}>
              <label style={{ display: "block", fontSize: 13, fontWeight: "700", color: "#374151", marginBottom: 7 }}>Password</label>
              <div style={{ position: "relative" }}>
                <input type={showPass ? "text" : "password"} placeholder="••••••••"
                  value={password} onChange={e => setPassword(e.target.value)} required
                  style={{ width: "100%", padding: "13px 46px 13px 16px", borderRadius: 10, border: "2px solid #e5e7eb", outline: "none", fontSize: 14, boxSizing: "border-box" }}
                  onFocus={e => e.target.style.borderColor="#f97316"} onBlur={e => e.target.style.borderColor="#e5e7eb"} />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  style={{ position: "absolute", right: 14, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "#9ca3af", fontSize: 16 }}>
                  {showPass ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading}
              style={{ width: "100%", padding: 14, background: loading ? "#9ca3af" : "linear-gradient(135deg,#7c3aed,#5b21b6)", color: "#fff", border: "none", borderRadius: 12, fontWeight: "bold", fontSize: 16, cursor: loading ? "not-allowed" : "pointer", boxSizing: "border-box", boxShadow: loading ? "none" : "0 4px 15px rgba(124,58,237,.4)" }}>
              {loading ? "⏳ Checking..." : "🔓 Admin Panel Kholein"}
            </button>
          </form>

          <div style={{ display: "flex", justifyContent: "center", gap: 14, marginTop: 20, paddingTop: 18, borderTop: "1px solid #f3f4f6" }}>
            <Link to="/login" style={{ fontSize: 13, color: "#6b7280", textDecoration: "none" }}>← Customer Login</Link>
            <span style={{ color: "#e5e7eb" }}>|</span>
            <Link to="/" style={{ fontSize: 13, color: "#f97316", textDecoration: "none" }}>Main Site →</Link>
          </div>
        </div>

        <p style={{ color: "rgba(255,255,255,.3)", fontSize: 11, textAlign: "center", marginTop: 16 }}>
          aimanrao421@gmail.com → Auto Admin ✅
        </p>
      </div>
    </div>
  );
}
