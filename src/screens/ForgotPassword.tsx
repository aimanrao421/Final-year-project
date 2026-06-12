import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { sendPasswordResetEmail } from "firebase/auth";
import { collection, getDocs, query, where } from "firebase/firestore";
import { auth, db } from "../firebase/firebase";
import { FaArrowRight } from "react-icons/fa";

export default function ForgotPassword() {
  const navigate  = useNavigate();
  const [phone,   setPhone]   = useState("");
  const [email,   setEmail]   = useState("");  // found from DB
  const [step,    setStep]    = useState<"phone"|"found"|"sent">("phone");
  const [loading, setLoading] = useState(false);
  const [err,     setErr]     = useState("");

  /* Find email by phone number */
  const findByPhone = async (e: React.FormEvent) => {
    e.preventDefault();
    const digits = phone.replace(/\D/g,"");
    if (digits.length !== 11 || !digits.startsWith("0")) {
      setErr("Valid 11-digit phone number darj karein (03XXXXXXXXX)."); return;
    }
    setErr(""); setLoading(true);
    try {
      // Search users collection for this phone
      const q    = query(collection(db,"users"), where("phone","==",digits));
      const snap = await getDocs(q);
      if (snap.empty) {
        // Try with +92 format
        const q2    = query(collection(db,"users"), where("phone","==","+92"+digits.slice(1)));
        const snap2 = await getDocs(q2);
        if (snap2.empty) {
          setErr("❌ Is phone number se koi account nahi mila. Email se try karein ya admin se rabta karein."); setLoading(false); return;
        }
        const foundEmail = snap2.docs[0].data().email;
        setEmail(foundEmail); setStep("found");
      } else {
        const foundEmail = snap.docs[0].data().email;
        setEmail(foundEmail); setStep("found");
      }
    } catch(err: any) {
      setErr("Error: " + err.message);
    }
    setLoading(false);
  };

  /* Send reset email */
  const sendReset = async () => {
    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, email);
      setStep("sent");
    } catch(err: any) {
      setErr("Reset email bhejne mein masla: " + err.message);
    }
    setLoading(false);
  };

  return (
    <div style={{
      display: "flex", flexDirection: "column",
      justifyContent: "center", alignItems: "center",
      minHeight: "100vh", backgroundColor: "#fff",
      fontFamily: "Arial, sans-serif", padding: 20,
    }}>
      {/* Logo */}
      <div style={{ textAlign: "center", marginBottom: 18 }}>
        <img
          src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTy4ZtY9Zefi8CGx025AkuqQ6hdSGBT0nefHQ&s"
          alt="Logo"
          style={{ width: 82, height: 82, borderRadius: "50%", marginBottom: 6, objectFit: "cover" }}
        />
        <h1 style={{ fontSize: 24, fontWeight: "bold", color: "#333", margin: 0 }}>PARISA SALON</h1>
      </div>

      {/* Card */}
      <div style={{
        width: 400, maxWidth: "95vw",
        backgroundColor: "#fff",
        borderRadius: 25,
        boxShadow: "0 10px 40px rgba(0,0,0,0.08)",
        padding: "32px 36px",
      }}>

        {/* ── STEP 1: Phone ── */}
        {step === "phone" && (
          <>
            <div style={{ marginBottom: 22 }}>
              <h2 style={{ fontSize: 20, fontWeight: "bold", color: "#42bdf4", margin: "0 0 8px" }}>
                Reset Password
              </h2>
              <p style={{ fontSize: 14, color: "#888", margin: 0 }}>
                Apna phone number darj karein — aapki email dhundh kar reset link bheji jayegi.
              </p>
            </div>

            <form onSubmit={findByPhone}>
              {/* Phone input with flag */}
              <div style={{
                display: "flex", border: `1.5px solid ${err ? "#ef4444" : "#e5e7eb"}`,
                borderRadius: 12, overflow: "hidden", marginBottom: 8,
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: 5, padding: "0 12px", backgroundColor: "#f9fafb", borderRight: "1.5px solid #e5e7eb", flexShrink: 0 }}>
                  <span style={{ fontSize: 20 }}>🇵🇰</span>
                  <span style={{ fontSize: 12, fontWeight: "bold", color: "#555" }}>+92</span>
                </div>
                <input
                  type="tel" inputMode="numeric"
                  placeholder="03001234567"
                  value={phone} maxLength={11}
                  onChange={e => { setPhone(e.target.value.replace(/\D/g,"").slice(0,11)); setErr(""); }}
                  required
                  style={{ flex: 1, padding: "14px", border: "none", outline: "none", fontSize: 16, fontFamily: "monospace", letterSpacing: "2px", backgroundColor: "transparent", color: "#1f2937" }}
                  autoFocus
                />
              </div>

              {phone.length > 0 && (
                <p style={{ margin: "0 0 10px", fontSize: 11, fontWeight: "600",
                  color: phone.length === 11 && phone.startsWith("0") ? "#059669" : "#f59e0b" }}>
                  {phone.length === 11 && phone.startsWith("0") ? "✅ Valid number" : `${phone.length}/11 digits`}
                </p>
              )}

              {err && (
                <div style={{ backgroundColor: "#fef2f2", border: "1px solid #fca5a5", borderRadius: 10, padding: "10px 14px", marginBottom: 14, fontSize: 13, color: "#b91c1c" }}>
                  {err}
                </div>
              )}

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 10 }}>
                <button type="button" onClick={() => navigate("/login")}
                  style={{ background: "none", border: "none", color: "#f97316", fontWeight: "bold", cursor: "pointer", fontSize: 14 }}>
                  Back to Login
                </button>
                <button type="submit" disabled={loading || phone.length !== 11}
                  style={{
                    backgroundColor: phone.length === 11 ? "#f97316" : "#e5e7eb",
                    color: phone.length === 11 ? "#fff" : "#aaa",
                    border: "none", width: 50, height: 50, borderRadius: 12,
                    cursor: phone.length === 11 && !loading ? "pointer" : "not-allowed",
                    display: "flex", justifyContent: "center", alignItems: "center", fontSize: 20,
                  }}>
                  {loading ? "..." : <FaArrowRight />}
                </button>
              </div>
            </form>
          </>
        )}

        {/* ── STEP 2: Account mila ── */}
        {step === "found" && (
          <>
            <div style={{ textAlign: "center", marginBottom: 22 }}>
              <div style={{ fontSize: 50, marginBottom: 12 }}>✅</div>
              <h2 style={{ fontSize: 20, fontWeight: "bold", color: "#1f2937", margin: "0 0 8px" }}>Account Mil Gaya!</h2>
              <p style={{ fontSize: 14, color: "#555", margin: "0 0 6px" }}>Is phone number ka account mila:</p>
              <div style={{ backgroundColor: "#f0fdf4", border: "1px solid #86efac", borderRadius: 10, padding: "12px 16px", margin: "10px 0" }}>
                <p style={{ margin: 0, fontSize: 15, fontWeight: "bold", color: "#059669" }}>
                  📧 {email.replace(/(.{2})[^@]+(@.+)/, "$1****$2")}
                </p>
                <p style={{ margin: "4px 0 0", fontSize: 12, color: "#888" }}>
                  (Email address show ho rahi hai — is par reset link aayegi)
                </p>
              </div>
            </div>

            {err && (
              <div style={{ backgroundColor: "#fef2f2", border: "1px solid #fca5a5", borderRadius: 10, padding: "10px 14px", marginBottom: 14, fontSize: 13, color: "#b91c1c" }}>{err}</div>
            )}

            <button onClick={sendReset} disabled={loading}
              style={{ width: "100%", padding: 15, backgroundColor: "#f97316", color: "#fff", border: "none", borderRadius: 12, fontWeight: "bold", fontSize: 15, cursor: loading ? "not-allowed" : "pointer", marginBottom: 12 }}>
              {loading ? "Email bheja ja rahi hai..." : "📧 Reset Email Bhejein"}
            </button>
            <button onClick={() => { setStep("phone"); setPhone(""); setErr(""); }}
              style={{ width: "100%", padding: 12, backgroundColor: "#f3f4f6", color: "#555", border: "none", borderRadius: 12, cursor: "pointer", fontSize: 14 }}>
              ← Wapas
            </button>
          </>
        )}

        {/* ── STEP 3: Email sent ── */}
        {step === "sent" && (
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 56, marginBottom: 14 }}>📬</div>
            <h2 style={{ fontSize: 20, fontWeight: "bold", color: "#059669", margin: "0 0 10px" }}>Email Send Ho Gayi!</h2>
            <p style={{ fontSize: 14, color: "#555", marginBottom: 6, lineHeight: 1.7 }}>
              Password reset link aapki email par bhej di gayi hai.
            </p>
            <div style={{ backgroundColor: "#f0fdf4", border: "1px solid #86efac", borderRadius: 10, padding: "12px 16px", margin: "12px 0 20px" }}>
              <p style={{ margin: 0, fontWeight: "bold", color: "#059669", fontSize: 14 }}>📧 {email.replace(/(.{2})[^@]+(@.+)/, "$1****$2")}</p>
              <p style={{ margin: "4px 0 0", fontSize: 12, color: "#888" }}>Inbox check karein (spam bhi dekhein)</p>
            </div>
            <p style={{ fontSize: 13, color: "#888", marginBottom: 20 }}>
              Link par click karke naya password set karein.
            </p>
            <button onClick={() => navigate("/login")}
              style={{ width: "100%", padding: 15, backgroundColor: "#f97316", color: "#fff", border: "none", borderRadius: 12, fontWeight: "bold", fontSize: 15, cursor: "pointer" }}>
              Login Par Jao →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
