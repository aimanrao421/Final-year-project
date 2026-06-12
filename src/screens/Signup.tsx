import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
// 🔥 fetchSignInMethodsForEmail ko import kiya
import { createUserWithEmailAndPassword, updateProfile, fetchSignInMethodsForEmail } from "firebase/auth";
import { doc, setDoc, collection, query, where, getDocs } from "firebase/firestore";
import { auth, db } from "../firebase/firebase";
import { sendPhoneOtp, isValidPakPhone } from "../utils/phoneAuth";
import { FaArrowRight, FaEye, FaEyeSlash } from "react-icons/fa";
import { ConfirmationResult } from "firebase/auth";

export default function Signup() {
  const navigate = useNavigate();

  const [firstName,  setFirstName]  = useState("");
  const [lastName,   setLastName]   = useState("");
  const [phone,      setPhone]      = useState("");
  const [email,      setEmail]      = useState("");
  const [password,   setPassword]   = useState("");
  const [confirm,    setConfirm]    = useState("");
  const [showPass,   setShowPass]   = useState(false);
  const [showConf,   setShowConf]   = useState(false);
  const [otp,        setOtp]        = useState("");
  const [step,       setStep]       = useState(1); // 1: details, 2: OTP
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const [loading,    setLoading]    = useState(false);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step === 1) {
      // 1️⃣ Basic validations
      if (!firstName.trim()) { alert("❌ First name darj karein."); return; }
      if (!lastName.trim())  { alert("❌ Last name darj karein."); return; }
      if (!email.trim())     { alert("❌ Email darj karein."); return; }
      if (!isValidPakPhone(phone)) { alert("❌ Valid 11-digit Pakistani phone number darj karein (e.g. 03001234567)."); return; }
      if (password.length < 6)   { alert("❌ Password kam az kam 6 characters ka hona chahiye."); return; }
      if (password !== confirm)  { alert("❌ Passwords match nahi ho rahe!"); return; }

      const fullName = `${firstName.trim()} ${lastName.trim()}`;
      setLoading(true);

      try {
        // 2️⃣ 🔥 NAYA CHECK: Firebase Authentication mein email check karein (OTP se pehle)
        const signInMethods = await fetchSignInMethodsForEmail(auth, email.trim().toLowerCase());
        if (signInMethods.length > 0) {
          alert("❌ Yeh email Firebase Authentication mein pehle se registered hai! Baraye meharbani Login karein.");
          setLoading(false);
          return; // Yahin se code ruk jayega, OTP nahi jayega
        }

        // 3️⃣ CHECK: Same Name validation (Firestore)
        const nameQuery = query(collection(db, "users"), where("displayName", "==", fullName));
        const nameSnapshot = await getDocs(nameQuery);
        if (!nameSnapshot.empty) {
          alert("❌ Is naam ka account pehle se maujood hai! Please thoda tabdeel karein.");
          setLoading(false);
          return;
        }

        // 4️⃣ CHECK: Same Email validation (Firestore)
        const emailQuery = query(collection(db, "users"), where("email", "==", email.trim().toLowerCase()));
        const emailSnapshot = await getDocs(emailQuery);
        if (!emailSnapshot.empty) {
          alert("❌ Yeh Email address pehle se register hai!");
          setLoading(false);
          return;
        }

        // 5️⃣ CHECK: Same Phone validation (Firestore)
        const phoneQuery = query(collection(db, "users"), where("phone", "==", phone.trim()));
        const phoneSnapshot = await getDocs(phoneQuery);
        if (!phoneSnapshot.empty) {
          alert("❌ Yeh Phone Number pehle se kisi aur account mein register hai!");
          setLoading(false);
          return;
        }

        const cleanPhone = phone.trim();

        // Agar saare check pass ho jayein toh hi OTP send hoga
        const confirmation = await sendPhoneOtp(cleanPhone, "recaptcha-container-signup");
        setConfirmationResult(confirmation);
        setStep(2);
        alert("✅ OTP bheja gaya hai aapke phone par. Please check karain.");
      } catch (err: any) {
        alert("❌ OTP send nahi ho saka: " + err.message);
      }
      setLoading(false);
    } else {
      // Step 2: Verify OTP and create account
      if (!otp.trim() || otp.length !== 6) { alert("❌ Valid 6-digit OTP darj karein."); return; }

      setLoading(true);
      try {
        // OTP Confirm karna
        await confirmationResult!.confirm(otp);
        
        // Auth account create karna
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        const fullName = `${firstName.trim()} ${lastName.trim()}`;
        
        // Profile update karna
        await updateProfile(cred.user, { displayName: fullName });
        
        // Firestore mein exact data record save karna
        await setDoc(doc(db, "users", cred.user.uid), {
          uid:         cred.user.uid,
          email:       cred.user.email?.toLowerCase(),
          displayName: fullName,
          firstName:   firstName.trim(),
          lastName:    lastName.trim(),
          phone:       phone.trim(), 
          role:        "customer",
          approved:    true,
          status:      "active",
          createdAt:   new Date().toISOString(),
        });
        
        alert(`✅ Account ban gaya! Welcome, ${fullName}!`);
        navigate("/");
      } catch (err: any) {
        if (err.code === "auth/email-already-in-use") alert("❌ Yeh email pehle se registered hai.");
        else if (err.code === "auth/weak-password")   alert("❌ Password zyada strong banayein.");
        else alert("❌ OTP galat hai ya account create nahi ho saka: " + err.message);
      }
      setLoading(false);
    }
  };

  const fieldSt: React.CSSProperties = {
    width: "100%", padding: 14,
    borderRadius: 12, border: "none",
    backgroundColor: "#f1f1f1", outline: "none",
    fontSize: 14, boxSizing: "border-box",
  };

  return (
    <div style={{
      display: "flex", flexDirection: "column",
      justifyContent: "center", alignItems: "center",
      minHeight: "100vh", backgroundColor: "#fff",
      fontFamily: "Arial, sans-serif", padding: "20px 10px",
    }}>
      {/* Logo */}
      <div style={{ textAlign: "center", marginBottom: 12 }}>
        <img
          src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTy4ZtY9Zefi8CGx025AkuqQ6hdSGBT0nefHQ&s"
          alt="Logo"
          style={{ width: 85, height: 85, borderRadius: "50%", marginBottom: 6, objectFit: "cover" }}
        />
        <h1 style={{ fontSize: 24, fontWeight: "bold", color: "#333", margin: 0 }}>PARISA SALON</h1>
      </div>

      {/* Card */}
      <div style={{
        width: 430, maxWidth: "95vw",
        backgroundColor: "#fff",
        borderRadius: 25,
        boxShadow: "0 10px 40px rgba(0,0,0,0.08)",
        overflow: "hidden",
      }}>
        {/* Tabs */}
        <div style={{ display: "flex" }}>
          <Link to="/login" style={{ flex: 1, padding: 18, textAlign: "center", backgroundColor: "#fff", color: "#bbb", fontWeight: "bold", textDecoration: "none", fontSize: 16 }}>
            Sign In
          </Link>
          <div style={{ flex: 1, padding: 18, textAlign: "center", backgroundColor: "#42bdf4", color: "#fff", fontWeight: "bold", fontSize: 16 }}>
            Sign Up
          </div>
        </div>

        {/* Form */}
        <div style={{ padding: "24px 32px 30px" }}>
          {/* Recaptcha Container */}
          <div id="recaptcha-container-signup" style={{ marginBottom: 12 }}></div>

          <form onSubmit={handleSignup}>

            {step === 1 ? (
              <>
                {/* First + Last Name */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 12 }}>
                  <input
                    type="text" placeholder="First Name"
                    value={firstName} onChange={e => setFirstName(e.target.value)} required
                    style={fieldSt}
                  />
                  <input
                    type="text" placeholder="Last Name"
                    value={lastName} onChange={e => setLastName(e.target.value)} required
                    style={fieldSt}
                  />
                </div>

                {/* Email */}
                <input
                  type="email" placeholder="Email Address"
                  value={email} onChange={e => setEmail(e.target.value)} required
                  style={{ ...fieldSt, marginBottom: 12 }}
                />

                {/* Phone */}
                <div style={{ marginBottom: 12 }}>
                  <input
                    type="tel" inputMode="numeric"
                    placeholder="Phone Number (03001234567)"
                    value={phone} maxLength={11}
                    onChange={e => setPhone(e.target.value.replace(/\D/g,"").slice(0,11))}
                    required
                    style={{
                      ...fieldSt,
                      fontFamily: "monospace", letterSpacing: "1px", fontSize: 15,
                      border: phone.length > 0
                        ? isValidPakPhone(phone)
                          ? "1.5px solid #10b981"
                          : "1.5px solid #f59e0b"
                        : "none",
                    }}
                  />
                  {phone.length > 0 && (
                    <p style={{ margin: "4px 0 0", fontSize: 11, fontWeight: "600",
                      color: isValidPakPhone(phone) ? "#059669" : "#f59e0b" }}>
                      {isValidPakPhone(phone) ? "✅ Valid Pakistani number" : `${phone.length}/11 digits`}
                    </p>
                  )}
                </div>

                {/* Password */}
                <div style={{ position: "relative", marginBottom: 12 }}>
                  <input
                    type={showPass ? "text" : "password"}
                    placeholder="Password (min 6 characters)"
                    value={password} onChange={e => setPassword(e.target.value)}
                    required minLength={6}
                    style={{ ...fieldSt, paddingRight: 44 }}
                  />
                  <button type="button" onClick={() => setShowPass(!showPass)}
                    style={{ position: "absolute", right: 13, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "#9ca3af", fontSize: 14 }}>
                    {showPass ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>

                {/* Confirm Password */}
                <div style={{ position: "relative", marginBottom: 0 }}>
                  <input
                    type={showConf ? "text" : "password"}
                    placeholder="Confirm Password"
                    value={confirm} onChange={e => setConfirm(e.target.value)} required
                    style={{
                      ...fieldSt, paddingRight: 44,
                      border: confirm.length > 0
                        ? confirm === password ? "1.5px solid #10b981" : "1.5px solid #ef4444"
                        : "none",
                    }}
                  />
                  <button type="button" onClick={() => setShowConf(!showConf)}
                    style={{ position: "absolute", right: 13, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "#9ca3af", fontSize: 14 }}>
                    {showConf ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
                {confirm.length > 0 && (
                  <p style={{ margin: "4px 0 0", fontSize: 11, fontWeight: "600",
                    color: confirm === password ? "#059669" : "#ef4444" }}>
                    {confirm === password ? "✅ Passwords match!" : "❌ Passwords match nahi ho rahe"}
                  </p>
                )}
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
                      ...fieldSt,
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
                  OTP bheja gaya hai {phone} par. Agar nahi mila, kuch der baad try karein.
                </p>
              </>
            )}

            {/* Submit */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 16 }}>
              {step === 2 && (
                <button
                  type="button"
                  onClick={() => { setStep(1); setOtp(""); setConfirmationResult(null); }}
                  style={{ background: "none", border: "none", color: "#f97316", cursor: "pointer", fontSize: 14, fontWeight: "bold" }}
                >
                  &larr; Back
                </button>
              )}
              <div></div> {/* Spacer */}
              <button
                type="submit"
                disabled={loading}
                style={{
                  backgroundColor: "#f97316", color: "#fff", border: "none",
                  width: 48, height: 48, borderRadius: 12,
                  cursor: loading ? "not-allowed" : "pointer",
                  display: "flex", justifyContent: "center", alignItems: "center",
                  fontSize: 18, opacity: loading ? 0.7 : 1, flexShrink: 0,
                  boxShadow: "0 4px 12px rgba(249,115,22,.4)",
                }}
              >
                {loading ? "..." : <FaArrowRight />}
              </button>
            </div>
          </form>

          {/* Guest */}
          <button
            onClick={() => navigate("/")}
            style={{ width: "100%", padding: 14, marginTop: 18, backgroundColor: "#8e95a1", color: "#fff", border: "none", borderRadius: "12px 12px 26px 26px", fontWeight: "bold", cursor: "pointer", fontSize: 14, boxSizing: "border-box" }}
          >
            Continue as guest User
          </button>
        </div>
      </div>
    </div>
  );
}