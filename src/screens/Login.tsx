import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signInWithEmailAndPassword } from "firebase/auth";
import { doc, getDoc, collection, query, where, getDocs } from "firebase/firestore";
import { auth, db } from "../firebase/firebase";
import { sendPhoneOtp } from "../utils/phoneAuth";
import { FaArrowRight, FaEye, FaEyeSlash } from "react-icons/fa";
import { ConfirmationResult } from "firebase/auth";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState(1); // 1: email/pass, 2: OTP
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const [userPhone, setUserPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step === 1) {
      if (!email.trim()) { alert("❌ Email darj karein."); return; }
      if (!password.trim()) { alert("❌ Password darj karein."); return; }

      setLoading(true);
      try {
        // 1️⃣ Firebase Auth se login attempt
        const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
        
        // 2️⃣ Firestore se user ka record lana
        const snap = await getDoc(doc(db, "users", cred.user.uid));
        if (!snap.exists()) {
          alert("❌ User data nahi mila. Admin se contact karein.");
          setLoading(false);
          return;
        }

        const userData = snap.data();

        // 3️⃣ SECURITY CHECKS: Status aur Approval status check karein
        if (userData.status === "disabled") {
          alert("❌ Aapka account suspend/disabled kar diya gaya hai. Admin se rabta karein.");
          setLoading(false);
          return;
        }
        if (userData.approved === false) {
          alert("❌ Aapka account abhi tak Admin se approved nahi hai.");
          setLoading(false);
          return;
        }

        const currentDisplayName = userData.displayName;
        const currentEmail = userData.email;
        const currentPhone = userData.phone;

        if (!currentPhone) {
          alert("❌ Profile mein Phone number registered nahi mila. Admin se contact karein.");
          setLoading(false);
          return;
        }

        // 4️⃣ LOGIC CHECK: Same Name, Email ya Phone check (Database Validation)
        const nameQuery = query(collection(db, "users"), where("displayName", "==", currentDisplayName));
        const nameSnapshot = await getDocs(nameQuery);
        if (nameSnapshot.size > 1) {
          alert("⚠️ Warning: Is naam se multiple accounts detected hain. Security block!");
          setLoading(false);
          return;
        }

        const emailQuery = query(collection(db, "users"), where("email", "==", currentEmail.toLowerCase()));
        const emailSnapshot = await getDocs(emailQuery);
        if (emailSnapshot.size > 1) {
          alert("⚠️ Warning: Is email se multiple accounts detected hain.");
          setLoading(false);
          return;
        }

        const phoneQuery = query(collection(db, "users"), where("phone", "==", currentPhone));
        const phoneSnapshot = await getDocs(phoneQuery);
        if (phoneSnapshot.size > 1) {
          alert("⚠️ Warning: Is phone number se multiple accounts detected hain.");
          setLoading(false);
          return;
        }

        // 🔥 SMART PHONE CLEANER & FORMATTER (Fixes the 11-digit error)
        // Pehle spaces, dashes, brackets sab khatam karke sirf digits nikalte hain
        let cleanPhone = currentPhone.replace(/\D/g, ""); 

        let formattedPhone = "";
        if (cleanPhone.startsWith("92")) {
          formattedPhone = "+" + cleanPhone; // Agar pehle se 923001234567 hai
        } else if (cleanPhone.startsWith("0")) {
          formattedPhone = "+92" + cleanPhone.slice(1); // Agar 03001234567 hai -> +923001234567
        } else if (cleanPhone.length === 10) {
          formattedPhone = "+92" + cleanPhone; // Agar sirf 3001234567 hai -> +923001234567
        } else {
          // Fallback agar format bilkul hi ajeeb ho, taake crash na kare
          formattedPhone = currentPhone.trim().startsWith("+") ? currentPhone.trim() : "+" + currentPhone.trim();
        }

        setUserPhone(formattedPhone);

        // Firebase Recaptcha ke sath OTP send karna
        const confirmation = await sendPhoneOtp(formattedPhone, "recaptcha-container-login");
        setConfirmationResult(confirmation);
        setStep(2);
        alert("✅ OTP bheja gaya hai aapke phone par. Please check karain.");

      } catch (err: any) {
        console.error("Login deep trace error:", err);
        if (err.code === "auth/invalid-credential" || err.code === "auth/wrong-password")
          alert("❌ Email ya Password galat hai.");
        else if (err.code === "auth/user-not-found")
          alert("❌ Yeh email registered nahi hai.");
        else if (err.code === "auth/too-many-requests")
          alert("⚠️ Zyada attempts. Kuch der baad try karein.");
        else
          alert("❌ " + err.message);
      }
      setLoading(false);
    } else {
      if (!otp.trim() || otp.length !== 6) { alert("❌ Valid 6-digit OTP darj karein."); return; }

      setLoading(true);
      try {
        await confirmationResult!.confirm(otp);
        const user = auth.currentUser;
        if (user) {
          const snap = await getDoc(doc(db, "users", user.uid));
          const userData = snap.data();

          if (userData?.status === "disabled" || userData?.approved === false) {
            alert("❌ Access Denied: Account active nahi hai.");
            setLoading(false);
            return;
          }

          if (userData?.role === "admin") {
            navigate("/admin");
          } else {
            navigate("/");
          }
        }
      } catch (err: any) {
        alert("❌ OTP galat hai ya expired: " + err.message);
      }
      setLoading(false);
    }
  };

  return (
    <div style={{
      display: "flex", flexDirection: "column",
      justifyContent: "center", alignItems: "center",
      minHeight: "100vh", backgroundColor: "#fff",
      fontFamily: "Arial, sans-serif",
    }}>
      {/* Logo */}
      <div style={{ textAlign: "center", marginBottom: 12 }}>
        <img
          src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTy4ZtY9Zefi8CGx025AkuqQ6hdSGBT0nefHQ&s"
          alt="Logo"
          style={{ width: 90, height: 90, borderRadius: "50%", marginBottom: 6, objectFit: "cover" }}
        />
        <h1 style={{ fontSize: 26, fontWeight: "bold", color: "#333", letterSpacing: 1, margin: 0 }}>
          PARISA SALON
        </h1>
      </div>

      {/* Card */}
      <div style={{
        width: 400, maxWidth: "95vw",
        backgroundColor: "#fff",
        borderRadius: 25,
        boxShadow: "0 10px 40px rgba(0,0,0,0.08)",
        overflow: "hidden",
        marginTop: 16,
      }}>
        {/* Tabs */}
        <div style={{ display: "flex" }}>
          <div style={{ flex: 1, padding: 18, textAlign: "center", backgroundColor: "#42bdf4", color: "#fff", fontWeight: "bold", fontSize: 16 }}>
            Sign In
          </div>
          <Link to="/signup" style={{ flex: 1, padding: 18, textAlign: "center", backgroundColor: "#fff", color: "#bbb", fontWeight: "bold", textDecoration: "none", fontSize: 16 }}>
            Sign Up
          </Link>
        </div>

        {/* Form */}
        <div style={{ padding: "28px 36px 32px" }}>
          {/* Recaptcha Container */}
          <div id="recaptcha-container-login" style={{ marginBottom: 12 }}></div>

          <form onSubmit={handleLogin}>
            {step === 1 ? (
              <>
                {/* Email */}
                <input
                  type="email"
                  placeholder="Email Address"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                  style={{ width: "100%", padding: 15, margin: "0 0 12px", borderRadius: 12, border: "none", backgroundColor: "#f1f1f1", outline: "none", fontSize: 14, boxSizing: "border-box" }}
                />

                {/* Password */}
                <div style={{ position: "relative", marginBottom: 0 }}>
                  <input
                    type={showPass ? "text" : "password"}
                    placeholder="Password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                    style={{ width: "100%", padding: "15px 46px 15px 15px", borderRadius: 12, border: "none", backgroundColor: "#f1f1f1", outline: "none", fontSize: 14, boxSizing: "border-box" }}
                  />
                  <button type="button" onClick={() => { setShowPass(!showPass); }}
                    style={{ position: "absolute", right: 14, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "#9ca3af", fontSize: 15 }}>
                    {showPass ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
              </>
            ) : (
              <>
                {/* OTP */}
                <div style={{ marginBottom: 12 }}>
                  <input
                    type="text" inputMode="numeric"
                    placeholder="Enter 6-digit OTP"
                    value={otp} maxLength={6}
                    onChange={e => setOtp(e.target.value.replace(/\D/g,"").slice(0,6))}
                    required
                    style={{
                      width: "100%", padding: 15, borderRadius: 12, backgroundColor: "#f1f1f1", outline: "none", boxSizing: "border-box",
                      fontFamily: "monospace", letterSpacing: "2px", fontSize: 18, textAlign: "center",
                      border: otp.length > 0
                        ? otp.length === 6
                          ? "1.5px solid #10b981"
                          : "1.5px solid #f59e0b"
                        : "none",
                    }}
                  />
                  {otp.length > 0 && (
                    <p style={{ margin: "4px 0 0", fontSize: 11, fontWeight: "600",
                      color: otp.length === 6 ? "#059669" : "#f59e0b" }}>
                      {otp.length === 6 ? "✅ OTP ready" : `${otp.length}/6 digits`}
                    </p>
                  )}
                </div>
                <p style={{ fontSize: 12, color: "#666", marginBottom: 12 }}>
                  OTP bheja gaya hai {userPhone} par. Agar nahi mila, kuch der baad try karein.
                </p>
              </>
            )}

            {/* Submit */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 14 }}>
              {step === 2 && (
                <button
                  type="button"
                  onClick={() => { setStep(1); setOtp(""); setConfirmationResult(null); setUserPhone(""); }}
                  style={{ background: "none", border: "none", color: "#f97316", cursor: "pointer", fontSize: 14, fontWeight: "bold" }}
                >
                  &larr; Back
                </button>
              )}
              <div></div>
              <button
                type="submit"
                disabled={loading}
                style={{
                  backgroundColor: "#f97316", color: "#fff", border: "none",
                  width: 50, height: 50, borderRadius: 12,
                  cursor: loading ? "not-allowed" : "pointer",
                  display: "flex", justifyContent: "center", alignItems: "center",
                  fontSize: 20, opacity: loading ? 0.7 : 1,
                  boxShadow: "0 4px 12px rgba(249,115,22,.4)",
                }}
              >
                {loading ? "..." : <FaArrowRight />}
              </button>
            </div>
          </form>

          {/* Forgot */}
          <p
            onClick={() => navigate("/forgot-password")}
            style={{ textAlign: "center", marginTop: 18, fontSize: 14, color: "#444", cursor: "pointer" }}
          >
            Forgot Password?
          </p>

          {/* Divider */}
          <div style={{ position: "relative", textAlign: "center", margin: "16px 0 10px" }}>
            <hr style={{ border: "none", borderTop: "1px solid #eee" }} />
            <span style={{ position: "absolute", top: -9, left: "50%", transform: "translateX(-50%)", background: "#fff", padding: "0 10px", color: "#ccc", fontSize: 12 }}>
              OR
            </span>
          </div>

          {/* Guest */}
          <button
            onClick={() => navigate("/")}
            style={{ width: "100%", padding: 15, backgroundColor: "#8e95a1", color: "#fff", border: "none", borderRadius: "12px 12px 28px 28px", fontWeight: "bold", cursor: "pointer", fontSize: 14, boxSizing: "border-box" }}
          >
            Continue as guest User
          </button>

        </div>
      </div>
    </div>
  );
}