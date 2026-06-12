import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { db, auth } from "../firebase/firebase";
import { doc, getDoc, setDoc, collection, addDoc, serverTimestamp } from "firebase/firestore";

/* ── API URLs ── */
const STRAPI_URL = "http://localhost:1337";
const STRIPE_BACKEND_URL = "http://127.0.0.1:8001/service-web-project-ab098/us-central1/createStripeCheckout";

/* ── WhatsApp & Payment Config ── */
const WHATSAPP_NUMBER = "923001234567";
const JAZZCASH_NUMBER = "03001234567";
const EASYPAISA_NUMBER = "03001234567";

/* ── Card Helpers ── */
const fmtCard = (v: string) => v.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim();
const fmtExpiry = (v: string) => v.replace(/\D/g, "").slice(0, 4).replace(/^(\d{2})(\d)/, "$1/$2");

const cardBrand = (n: string) => {
  const d = n.replace(/\s/g, "");
  if (/^4/.test(d)) return "VISA";
  if (/^5[1-5]/.test(d)) return "MASTERCARD";
  if (/^3[47]/.test(d)) return "AMEX";
  if (/^6/.test(d)) return "DISCOVER";
  return "";
};

const fmtPhone = (v: string) => v.replace(/\D/g, "").slice(0, 11);

/* ── Order Counter for Firebase ── */
const getNextOrderNumber = async (): Promise<string> => {
  const counterRef = doc(db, "counters", "orderNumber");
  try {
    const counterSnap = await getDoc(counterRef);
    let nextNum = 1;
    if (counterSnap.exists()) {
      nextNum = (counterSnap.data().current || 0) + 1;
    }
    await setDoc(counterRef, { current: nextNum });
    return "ORD-" + nextNum.toString();
  } catch (error) {
    console.error("Error getting order number:", error);
    return "ORD-" + Date.now().toString().slice(-8);
  }
};

/* ── Strapi Order Creator ── */
const createOrderInStrapi = async (orderData: any) => {
  const response = await fetch(`${STRAPI_URL}/api/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ data: orderData }),
  });

  if (!response.ok) {
    throw new Error("Failed to create order in Strapi");
  }

  const result = await response.json();
  return result.data?.id || orderData.orderNumber;
};

/* ── Firebase Order Creator (Fallback) ── */
const createOrderInFirebase = async (orderData: any) => {
  const docRef = await addDoc(collection(db, "Orders"), {
    ...orderData,
    createdAt: serverTimestamp()
  });
  return docRef.id;
};

export default function Checkout() {
  const location = useLocation();
  const navigate = useNavigate();

  const subtotal = location.state?.subtotal || 0;
  const shipping = location.state?.shipping || 400;
  const total = subtotal + shipping;
  const advanceAmount = Math.round(total * 0.40);
  const remainingAmount = total - advanceAmount;
  const cartItems = location.state?.cartItems || [];

  /* Form State */
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    city: "",
    address: "",
    email: "",
    notes: ""
  });
  const [phone, setPhone] = useState("");
  const [phoneErr, setPhoneErr] = useState("");
  const [addressErr, setAddressErr] = useState("");

  /* Card State */
  const [cardNum, setCardNum] = useState("");
  const [cardName, setCardName] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [cardErr, setCardErr] = useState("");

  /* Step State */
  const [step, setStep] = useState<"form" | "otp" | "done">("form");
  const [selectedPayment, setSelectedPayment] = useState<string>("");
  const [otp, setOtp] = useState("");
  const [otpArr, setOtpArr] = useState(["", "", "", ""]);
  const [otpErr, setOtpErr] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const brand = cardBrand(cardNum);
  const cardDigits = cardNum.replace(/\s/g, "");

  /* ── Validate Phone ── */
  const validatePhone = (): boolean => {
    if (phone.length !== 11) {
      setPhoneErr("Phone number exactly 11 digits ka hona chahiye.");
      return false;
    }
    if (!phone.startsWith("0")) {
      setPhoneErr("Phone number 0 se start hona chahiye (e.g. 03XXXXXXXXX).");
      return false;
    }
    setPhoneErr("");
    return true;
  };

  /* ── Validate Card ── */
  const validateCard = (): string | null => {
    const n = cardNum.replace(/\s/g, "");
    if (n.length < 13) return "Card number sahi darj karein.";
    if (!cardName.trim()) return "Card holder name darj karein.";
    
    const p = expiry.split("/");
    if (p.length !== 2 || p[0].length !== 2 || p[1].length !== 2) return "Expiry MM/YY format mein darj karein.";
    
    const mo = parseInt(p[0]), yr = parseInt("20" + p[1]), now = new Date();
    if (mo < 1 || mo > 12) return "Month 01-12 ke darmiyan hona chahiye.";
    if (yr < now.getFullYear() || (yr === now.getFullYear() && mo < now.getMonth() + 1)) return "Card expired hai!";
    if (cvv.length < 3) return "CVV 3 ya 4 digits ka hona chahiye.";
    
    return null;
  };

  /* ── Validate Form ── */
  const validateForm = (): boolean => {
    if (!form.city.trim()) {
      alert("Pehle City ka naam likhein.");
      return false;
    }
    if (!form.address.trim() || form.address.trim().length < 5) {
      setAddressErr("Meharbani karke mukammal address darj karein!");
      return false;
    }
    setAddressErr("");
    if (!validatePhone()) return false;
    
    const ce = validateCard();
    if (ce) {
      setCardErr(ce);
      return false;
    }
    setCardErr("");
    
    return true;
  };

  /* Build Order Data */
  const buildOrderData = (paymentMethod: string, orderNumber: string) => {
    return {
      orderNumber: orderNumber,
      firstName: form.firstName,
      lastName: form.lastName,
      city: form.city,
      address: form.address,
      email: form.email,
      phone: phone,
      notes: form.notes || "",
      items: cartItems.map((item: any) => ({
        name: item.name,
        quantity: item.quantity,
        price: item.price,
        total: item.price * item.quantity
      })),
      subtotal: Number(subtotal),
      shipping: Number(shipping),
      totalPrice: Number(total),
      advancePaid: Number(advanceAmount),
      remainingOnDelivery: Number(remainingAmount),
      paymentMethod: paymentMethod,
      paymentStatus: "awaiting",
      cardLast4: paymentMethod === "stripe" ? cardDigits.slice(-4) : null,
      cardBrand: paymentMethod === "stripe" ? (brand || "UNKNOWN") : null,
      userId: auth.currentUser?.uid || "guest",
      status: "Pending",
      createdAt: new Date().toISOString()
    };
  };

  /* ── Stripe Card Payment ── */
  const handleStripePayment = async () => {
    if (!validateForm()) return;

    setSubmitting(true);
    setSelectedPayment("stripe");
    try {
      const generatedOrderNum = await getNextOrderNumber();
      const orderData = buildOrderData("stripe", generatedOrderNum);
      let orderId;

      // Try Strapi first, fallback to Firebase
      try {
        orderId = await createOrderInStrapi(orderData);
        console.log("✅ Order saved in Strapi:", orderId);
      } catch (strapiError) {
        console.warn("⚠️ Strapi failed, using Firebase:", strapiError);
        orderId = await createOrderInFirebase(orderData);
        console.log("✅ Order saved in Firebase:", orderId);
      }

      // Call Stripe
      const payload = {
        amount: Number(advanceAmount),
        bookingId: String(orderId),
        userEmail: String(form.email)
      };

      console.log("🚀 Stripe payload:", payload);

      const response = await fetch(STRIPE_BACKEND_URL, {
        method: "POST",
        mode: "cors",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data: payload })
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`Stripe error: ${errText}`);
      }

      const jsonResponse = await response.json();
      console.log("📥 Stripe response:", jsonResponse);

      const sessionUrl = jsonResponse?.data?.sessionUrl || jsonResponse?.sessionUrl;

      if (sessionUrl) {
        localStorage.setItem("pendingOrderId", orderId);
        localStorage.setItem("paymentMethod", "stripe");
        window.location.href = sessionUrl;
      } else {
        alert("❌ Stripe session URL not received.");
      }
    } catch (error: any) {
      console.error("Stripe Payment Error:", error);
      alert(`Payment failed: ${error.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  /* ── WhatsApp Payment ── */
  const handleWhatsAppPayment = async () => {
    if (!validateForm()) return;

    setSubmitting(true);
    setSelectedPayment("whatsapp");
    try {
      const generatedOrderNum = await getNextOrderNumber();
      const orderData = buildOrderData("whatsapp", generatedOrderNum);

      // Try Strapi first, fallback to Firebase
      try {
        await createOrderInStrapi(orderData);
      } catch (strapiError) {
        console.warn("⚠️ Strapi failed, using Firebase:", strapiError);
        await createOrderInFirebase(orderData);
      }

      const orderNumber = orderData.orderNumber;

      // WhatsApp message
      const message = encodeURIComponent(
        `🛒 *PARISA SALON - NEW ORDER*\n\n` +
        `━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n` +
        `🔖 Order ID: ${orderNumber}\n\n` +
        `📋 *Customer Details:*\n` +
        `• Name: ${form.firstName} ${form.lastName}\n` +
        `• Phone: ${phone}\n` +
        `• City: ${form.city}\n` +
        `• Address: ${form.address}\n\n` +
        `📦 *Order Details:*\n` +
        cartItems.map((item: any) => 
          `• ${item.name} × ${item.quantity} = Rs. ${(item.price * item.quantity).toLocaleString()}`
        ).join("\n") +
        `\n\n💰 *Payment Details:*\n` +
        `• Subtotal: Rs. ${subtotal.toLocaleString()}\n` +
        `• Shipping: Rs. ${shipping.toLocaleString()}\n` +
        `• Total: Rs. ${total.toLocaleString()}\n` +
        `• Pay Now (40%): Rs. ${advanceAmount.toLocaleString()}\n` +
        `• On Delivery (60%): Rs. ${remainingAmount.toLocaleString()}\n\n` +
        `━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n` +
        `📱 *Please send payment to:*\n\n` +
        `1️⃣ *JazzCash:* ${JAZZCASH_NUMBER}\n` +
        `2️⃣ *EasyPaisa:* ${EASYPAISA_NUMBER}\n\n` +
        `After payment, send screenshot on WhatsApp for confirmation.\n\n` +
        `Thank you! 😊`
      );

      window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${message}`, "_blank");

      // OTP screen
      const generatedOtp = Math.floor(1000 + Math.random() * 9000).toString();
      setOtp(generatedOtp);
      setOtpArr(["", "", "", ""]);
      setStep("otp");
      
      alert(`📋 Order Created!\n\nOrder ID: ${orderNumber}\n\nPlease send payment proof on WhatsApp, then verify with OTP.\n\nOTP will be shown on next screen.`);

    } catch (error) {
      console.error("WhatsApp Order Error:", error);
      alert("Order creation failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  /* ── Form Submit ── */
  const handleProceed = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.city.trim() || !form.address.trim() || form.address.trim().length < 5) {
      if (!form.city.trim()) alert("Pehle City ka naam likhein.");
      else setAddressErr("Meharbani karke mukammal address darj karein!");
      return;
    }
    setAddressErr("");
    if (!validatePhone()) return;
  };

  /* ── OTP Handler ── */
  const chOtp = (val: string, i: number) => {
    const v = val.replace(/\D/g, "").slice(-1);
    const a = [...otpArr];
    a[i] = v;
    setOtpArr(a);
    setOtpErr("");
    if (v && i < 3) document.getElementById(`co${i + 1}`)?.focus();
    if (!v && i > 0) document.getElementById(`co${i - 1}`)?.focus();
  };

  const verifyOTP = async () => {
    if (otpArr.join("") !== otp) {
      setOtpErr("❌ Galat OTP! Dobara enter karein.");
      return;
    }
    
    setSubmitting(true);
    try {
      localStorage.removeItem("parisa_basket");
      setStep("done");
    } catch (error) {
      console.error("OTP Verification Error:", error);
      alert("Verification failed.");
    } finally {
      setSubmitting(false);
    }
  };

  /* ── Styles ── */
  const inpSt: React.CSSProperties = {
    width: "100%", padding: "12px 14px", borderRadius: "10px", 
    border: "1.5px solid #e5e7eb", outline: "none", fontSize: "14px", 
    boxSizing: "border-box", backgroundColor: "#fafafa", fontFamily: "Arial"
  };

  const btnSt: React.CSSProperties = {
    width: "100%", padding: "16px", borderRadius: "12px", fontSize: "16px", 
    fontWeight: "bold", cursor: "pointer", border: "none", marginTop: "10px",
    display: "flex", alignItems: "center", justifyContent: "center", gap: "8px"
  };

  /* ─── STEP: OTP Verification ─── */
  if (step === "otp") return (
    <div style={{
      display: "flex", alignItems: "center", justifyContent: "center", 
      minHeight: "80vh", padding: "20px", backgroundColor: "#f9fafb", fontFamily: "Arial"
    }}>
      <div style={{
        backgroundColor: "#fff", borderRadius: "24px", padding: "40px 36px",
        maxWidth: "400px", width: "100%", boxShadow: "0 20px 60px rgba(0,0,0,.10)",
        textAlign: "center"
      }}>
        <div style={{
          width: 72, height: 72, backgroundColor: "#d1fae5", borderRadius: "50%",
          display: "flex", alignItems: "center", justifyContent: "center",
          margin: "0 auto 20px", fontSize: 34
        }}>💬</div>
        
        <h2 style={{ margin: "0 0 6px", fontSize: "22px", color: "#1f2937" }}>
          WhatsApp Payment Verify
        </h2>
        <p style={{ color: "#888", fontSize: "14px", marginBottom: "15px" }}>
          Please send payment proof on WhatsApp, then enter OTP below.
        </p>
        
        <p style={{ color: "#25D366", fontWeight: "bold", fontSize: "14px", marginBottom: "5px" }}>
          📱 Your OTP (for demo):
        </p>
        <p style={{ color: "#f97316", fontWeight: "bold", fontSize: "28px", marginBottom: "20px" }}>
          {otp}
        </p>

        <div style={{ display: "flex", gap: "10px", justifyContent: "center", marginBottom: "20px" }}>
          {[0, 1, 2, 3].map(i => (
            <input key={i} id={`co${i}`} type="text" inputMode="numeric" maxLength={1}
              value={otpArr[i]} onChange={e => chOtp(e.target.value, i)}
              style={{
                width: 58, height: 64, textAlign: "center", fontSize: "26px", fontWeight: "bold",
                border: `2px solid ${otpErr ? "#ef4444" : otpArr[i] ? "#25D366" : "#e5e7eb"}`,
                borderRadius: "14px", outline: "none", backgroundColor: otpArr[i] ? "#d1fae5" : "#fafafa"
              }}
            />
          ))}
        </div>

        {otpErr && <p style={{ color: "#ef4444", fontSize: "13px", marginBottom: "14px", fontWeight: "bold" }}>{otpErr}</p>}

        <button onClick={verifyOTP} disabled={otpArr.join("").length !== 4 || submitting}
          style={{
            width: "100%", padding: "14px",
            backgroundColor: otpArr.join("").length === 4 ? "#25D366" : "#e5e7eb",
            color: otpArr.join("").length === 4 ? "#fff" : "#aaa",
            border: "none", borderRadius: "12px", fontWeight: "bold", fontSize: "16px",
            cursor: otpArr.join("").length === 4 ? "pointer" : "not-allowed"
          }}>
          {submitting ? "Verifying..." : "✅ Verify Payment"}
        </button>
      </div>
    </div>
  );

  /* ─── STEP: Order Success ─── */
  if (step === "done") return (
    <div style={{
      display: "flex", alignItems: "center", justifyContent: "center", 
      minHeight: "80vh", padding: "20px", fontFamily: "Arial"
    }}>
      <div style={{
        backgroundColor: "#fff", borderRadius: "24px", padding: "40px 36px",
        maxWidth: "420px", width: "100%", boxShadow: "0 20px 60px rgba(0,0,0,.10)",
        textAlign: "center"
      }}>
        <div style={{
          width: 80, height: 80, backgroundColor: "#d1fae5", borderRadius: "50%",
          display: "flex", alignItems: "center", justifyContent: "center",
          margin: "0 auto 20px", fontSize: 40
        }}>✅</div>
        
        <h2 style={{ margin: "0 0 8px", fontSize: "24px", color: "#059669" }}>
          Order Placed Successfully!
        </h2>
        
        <p style={{ color: "#888", fontSize: "14px", marginBottom: "20px" }}>
          {selectedPayment === "stripe" && "Your card payment is being processed. You will receive confirmation shortly."}
          {selectedPayment === "whatsapp" && "Please send payment proof on WhatsApp. Admin will confirm after receiving payment."}
        </p>

        <div style={{
          backgroundColor: "#f0fdf4", borderRadius: "14px", padding: "18px",
          border: "1px solid #86efac", marginBottom: "22px", textAlign: "left"
        }}>
          <p style={{ margin: "0 0 12px", fontSize: "14px", fontWeight: "bold", color: "#065f46" }}>Bill Summary</p>
          {cartItems.map((item: any, i: number) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", fontSize: "14px", marginBottom: "6px" }}>
              <span>{item.name} × {item.quantity}</span>
              <span style={{ fontWeight: "bold" }}>₨{(item.price * item.quantity).toLocaleString()}</span>
            </div>
          ))}
          <div style={{ borderTop: "1px solid #86efac", paddingTop: "10px", marginTop: "8px", display: "flex", justifyContent: "space-between", fontSize: "14px" }}>
            <span>Total Gross:</span><span>₨{total.toLocaleString()}</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontWeight: "bold", color: "#16a34a", fontSize: "14px", marginTop: "4px" }}>
            <span>40% Paid:</span><span>₨{advanceAmount.toLocaleString()}</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontWeight: "bold", color: "#dc2626", fontSize: "14px", marginTop: "4px" }}>
            <span>60% On Delivery:</span><span>₨{remainingAmount.toLocaleString()}</span>
          </div>
        </div>

        <button onClick={() => navigate("/")} style={{
          width: "100%", padding: "12px", backgroundColor: "#f97316", color: "#fff",
          border: "none", borderRadius: "10px", fontWeight: "bold", cursor: "pointer"
        }}>
          🏠 Continue Shopping
        </button>
      </div>
    </div>
  );

  /* ─── STEP: Main Form with Payment Options ─── */
  return (
    <div style={{ maxWidth: "680px", margin: "0 auto", padding: "30px 16px 60px", fontFamily: "Arial, sans-serif" }}>
      <h1 style={{ fontSize: "28px", fontWeight: "bold", color: "#f97316", textAlign: "center", marginBottom: "28px" }}>Checkout</h1>

      <form onSubmit={handleProceed}>
        {/* Billing Information */}
        <div style={{ backgroundColor: "#fff", borderRadius: "16px", padding: "22px", marginBottom: "14px", boxShadow: "0 1px 6px rgba(0,0,0,.06)" }}>
          <h2 style={{ fontSize: "16px", fontWeight: "700", color: "#1f2937", marginBottom: "16px", paddingBottom: "10px", borderBottom: "1px solid #f0f0f0" }}>📋 Billing Details</h2>
          
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
            <div>
              <p style={{ margin: "0 0 5px", fontSize: "12px", fontWeight: "600" }}>First Name *</p>
              <input style={inpSt} placeholder="Aiman" value={form.firstName} onChange={e => setForm({ ...form, firstName: e.target.value })} required />
            </div>
            <div>
              <p style={{ margin: "0 0 5px", fontSize: "12px", fontWeight: "600" }}>Last Name *</p>
              <input style={inpSt} placeholder="Rao" value={form.lastName} onChange={e => setForm({ ...form, lastName: e.target.value })} required />
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginTop: "12px" }}>
            <div>
              <p style={{ margin: "0 0 5px", fontSize: "12px", fontWeight: "600" }}>City *</p>
              <input style={inpSt} placeholder="Lodhran" value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} required />
            </div>
            <div>
              <p style={{ margin: "0 0 5px", fontSize: "12px", fontWeight: "600" }}>Phone * (11 digits)</p>
              <input style={{ ...inpSt, borderColor: phoneErr ? "#ef4444" : "#e5e7eb" }} placeholder="03001234567" value={phone} inputMode="numeric" onChange={e => { setPhone(fmtPhone(e.target.value)); setPhoneErr(""); }} onBlur={validatePhone} required />
            </div>
          </div>
          {phoneErr && <p style={{ margin: "4px 0 0 12px", fontSize: "12px", color: "#ef4444" }}>❌ {phoneErr}</p>}

          <div style={{ marginTop: "12px" }}>
            <p style={{ margin: "0 0 5px", fontSize: "12px", fontWeight: "600" }}>Complete Address *</p>
            <input style={{ ...inpSt, borderColor: addressErr ? "#ef4444" : "#e5e7eb" }} placeholder="Ghar number, gali, mohalla" value={form.address} onChange={e => { setForm({ ...form, address: e.target.value }); setAddressErr(""); }} required />
            {addressErr && <p style={{ margin: "4px 0 0", fontSize: "12px", color: "#ef4444" }}>❌ {addressErr}</p>}
          </div>

          <div style={{ marginTop: "12px" }}>
            <p style={{ margin: "0 0 5px", fontSize: "12px", fontWeight: "600" }}>Email *</p>
            <input style={inpSt} type="email" placeholder="aiman@example.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
          </div>

          <div style={{ marginTop: "12px" }}>
            <p style={{ margin: "0 0 5px", fontSize: "12px", fontWeight: "600" }}>Notes (Optional)</p>
            <input style={inpSt} placeholder="Any special instructions..." value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
          </div>
        </div>

        {/* Bill Breakdown */}
        <div style={{ backgroundColor: "#fff", borderRadius: "16px", padding: "22px", marginBottom: "14px", boxShadow: "0 1px 6px rgba(0,0,0,.06)" }}>
          <h2 style={{ fontSize: "16px", fontWeight: "700", color: "#1f2937", marginBottom: "16px", paddingBottom: "10px", borderBottom: "1px solid #f0f0f0" }}>🛍️ Your Order</h2>
          {cartItems.map((item: any, i: number) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid #f9fafb", fontSize: "14px" }}>
              <span>{item.name} (×{item.quantity})</span>
              <span style={{ fontWeight: "bold" }}>₨{(item.price * item.quantity).toLocaleString()}</span>
            </div>
          ))}
          <div style={{ marginTop: "12px", display: "flex", flexDirection: "column", gap: "6px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "14px" }}><span>Subtotal</span><span>₨{subtotal.toLocaleString()}</span></div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "14px" }}><span>Shipping</span><span>₨{shipping.toLocaleString()}</span></div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "16px", fontWeight: "bold", borderTop: "1px solid #f0f0f0", paddingTop: "10px" }}><span>Total:</span><span>₨{total.toLocaleString()}</span></div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "14px", color: "#16a34a", fontWeight: "bold" }}><span>💳 Pay Now (40%):</span><span>₨{advanceAmount.toLocaleString()}</span></div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "14px", color: "#dc2626", fontWeight: "bold" }}><span>🏠 Pay on Delivery (60%):</span><span>₨{remainingAmount.toLocaleString()}</span></div>
          </div>
        </div>

        {/* Card Entry */}
        <div style={{ backgroundColor: "#fff", borderRadius: "16px", padding: "22px", marginBottom: "14px", boxShadow: "0 1px 6px rgba(0,0,0,.06)" }}>
          <h2 style={{ fontSize: "16px", fontWeight: "700", color: "#1f2937", marginBottom: "16px", paddingBottom: "10px", borderBottom: "1px solid #f0f0f0" }}>💳 Card Details (For Online Payment)</h2>
          
          {cardErr && <div style={{ color: "#dc2626", fontSize: "13px", marginBottom: "10px", fontWeight: "bold" }}>❌ {cardErr}</div>}
          
          <p style={{ fontSize: "12px", color: "#6b7280", marginBottom: "15px" }}>
            Card details will be used for Stripe online payment. 40% will be charged now, 60% on delivery.
          </p>

          <div style={{ marginBottom: "12px" }}>
            <p style={{ margin: "0 0 5px", fontSize: "12px" }}>Card Number</p>
            <input type="text" inputMode="numeric" placeholder="0000 0000 0000 0000" value={cardNum} onChange={e => setCardNum(fmtCard(e.target.value))} maxLength={19} style={inpSt} />
          </div>
          <div style={{ marginBottom: "12px" }}>
            <p style={{ margin: "0 0 5px", fontSize: "12px" }}>Card Holder Name</p>
            <input type="text" placeholder="AIMAN RAO" value={cardName} onChange={e => setCardName(e.target.value.toUpperCase())} style={inpSt} />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
            <div>
              <p style={{ margin: "0 0 5px", fontSize: "12px" }}>Expiry Date</p>
              <input type="text" inputMode="numeric" placeholder="MM/YY" value={expiry} onChange={e => setExpiry(fmtExpiry(e.target.value))} maxLength={5} style={inpSt} />
            </div>
            <div>
              <p style={{ margin: "0 0 5px", fontSize: "12px" }}>CVV</p>
              <input type="password" inputMode="numeric" placeholder="•••" value={cvv} onChange={e => setCvv(e.target.value.replace(/\D/g, "").slice(0, 4))} maxLength={4} style={inpSt} />
            </div>
          </div>
        </div>

        {/* Payment Methods */}
        <div style={{ backgroundColor: "#fff", borderRadius: "16px", padding: "22px", marginBottom: "14px", boxShadow: "0 1px 6px rgba(0,0,0,.06)" }}>
          <h2 style={{ fontSize: "16px", fontWeight: "700", color: "#1f2937", marginBottom: "16px" }}>💳 Choose Payment Method</h2>
          
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {/* 💳 Stripe Card */}
            <button
              type="button"
              onClick={handleStripePayment}
              disabled={submitting}
              style={{ ...btnSt, backgroundColor: "#635bff", color: "#fff" }}
            >
              {submitting ? "Processing..." : `💳 Pay Online (Card) - Rs. ${advanceAmount.toLocaleString()}`}
            </button>

            {/* 💬 WhatsApp JazzCash/EasyPaisa */}
            <button
              type="button"
              onClick={handleWhatsAppPayment}
              disabled={submitting}
              style={{ ...btnSt, backgroundColor: "#25D366", color: "#fff" }}
            >
              {submitting ? "Processing..." : "💬 WhatsApp Payment (JazzCash/EasyPaisa)"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}