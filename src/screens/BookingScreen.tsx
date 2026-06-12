import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { collection, addDoc, serverTimestamp, doc, getDoc, getDocs, query, where } from "firebase/firestore";
import { db, auth } from "../firebase/firebase";
import { onAuthStateChanged, User } from "firebase/auth";

/* ─── Config Constants ─── */
const HOME_CITIES = ["lodhran", "bahawalpur", "kharora paka", "kehror pacca", "dunia pur", "shujabad", "shuja bad"];
const HOME_CHARGES = 1000;
const WORK_START = 9;
const WORK_END = 21;
const WHATSAPP_NUMBER = "923001234567"; // Apna WhatsApp Number yahan likhein

/* ─── Helper Functions ─── */
const parseSubs = (arr: any[]): { name: string; price: number }[] =>
  (arr || []).map((item: any) => {
    const price = Number(item.Price || item.price || 0);
    if (typeof item === "string") {
      const m = item.match(/title:\s*([^,]+)/i), p = item.match(/price:\s*(\d+)/i);
      return { name: m?.[1]?.trim() || item, price: p ? +p[1] : 0 };
    }
    const key = Object.keys(item).find(k => k.toLowerCase() !== "price");
    if (key) {
      const v = item[key];
      return { name: (typeof v === "string" && isNaN(+v) && v) ? v.trim() : key.trim(), price };
    }
    return { name: "Service", price };
  });

const toLabel = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return `${h % 12 || 12}:${m.toString().padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
};

const genSlots = (): string[] => {
  const slots: string[] = [];
  for (let h = WORK_START; h < WORK_END; h++) {
    slots.push(`${h.toString().padStart(2, "0")}:00`);
  }
  return slots;
};

const StepIndicator = ({ step }: { step: number }) => (
  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 0, marginBottom: 30 }}>
    {[1, 2, 3].map((s, i) => (
      <div key={s} style={{ display: "flex", alignItems: "center" }}>
        <div style={{
          width: 36,
          height: 36,
          borderRadius: "50%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontWeight: "bold",
          fontSize: 14,
          border: `2px solid ${step >= s ? "#f97316" : "#e5e7eb"}`,
          backgroundColor: step > s ? "#f97316" : step === s ? "#fff7ed" : "#fff",
          color: step > s ? "#fff" : step === s ? "#f97316" : "#9ca3af"
        }}>
          {step > s ? "✓" : s}
        </div>
        {i < 2 && <div style={{ width: 60, height: 2, backgroundColor: step > s + 1 ? "#f97316" : step === s + 1 ? "#fed7aa" : "#e5e7eb" }} />}
      </div>
    ))}
  </div>
);

export default function BookingScreen() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [user, setUser] = useState<User | null>(null);
  const [svc, setSvc] = useState<any>(null);
  const [subs, setSubs] = useState<{ name: string; price: number }[]>([]);
  const [loadingPage, setLP] = useState(true);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [userName, setUserName] = useState("");
  const [userPhone, setUserPhone] = useState("");
  const [selSub, setSelSub] = useState(0);
  const [selDate, setSelDate] = useState("");
  const [selTime, setSelTime] = useState("");
  const [takenSlots, setTakenSlots] = useState<string[]>([]);
  const [locType, setLocType] = useState<"home" | "salon">("home");
  const [city, setCity] = useState("");
  const [addr, setAddr] = useState("");
  const [submitting, setSubmitting] = useState(false);

  /* ─── New Validation Error States ─── */
  const [addressErr, setAddressErr] = useState("");

  /* ─── Offer Code States ─── */
  const [offerCode, setOfferCode] = useState("");
  const [discountPercent, setDiscountPercent] = useState(0);
  const [isPromoApplied, setIsPromoApplied] = useState(false);
  const [checkingPromo, setCheckingPromo] = useState(false);

  // User Authentication Monitor
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        if (u.displayName) {
          setUserName(u.displayName);
        } else {
          const uSnap = await getDoc(doc(db, "users", u.uid));
          if (uSnap.exists()) setUserName(uSnap.data().displayName || "Aiman Rao");
        }
      }
    });
    return () => unsubscribe();
  }, []);

  // Fetch Service Core Details
  useEffect(() => {
    if (!id) return;
    getDoc(doc(db, "Service", id)).then(s => {
      if (s.exists()) {
        const d = s.data();
        setSvc(d);
        setSubs(parseSubs(d.subservice || d.subService || []));
      }
    }).catch(err => console.error(err))
      .finally(() => setLP(false));
  }, [id]);

  // Realtime Booked Slots Sync
  useEffect(() => {
    if (!selDate) return;
    getDocs(query(collection(db, "Bookings"), where("bookingDate", "==", selDate)))
      .then(snap => setTakenSlots(snap.docs.map(d => d.data().bookingTime || "")))
      .catch(() => {});
  }, [selDate]);

  /* ─── ✅ FIXED: Firestore Offers Sync Logic ─── */
  const handleApplyPromo = async () => {
    const code = offerCode.trim().toUpperCase();
    if (!code) {
      setDiscountPercent(0);
      setIsPromoApplied(false);
      return;
    }

    setCheckingPromo(true);
    try {
      const q = query(collection(db, "Offers"), where("code", "==", code));
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        const offerData = querySnapshot.docs[0].data();
        const pct = Number(offerData.discountValue !== undefined ? offerData.discountValue : (offerData.discount || 0));
        
        if (pct > 0) {
          setDiscountPercent(pct);
          setIsPromoApplied(true);
          alert(`🎉 Success: ${pct}% discount apply ho gaya hai!`);
        } else {
          alert("Is code ka discount value 0 hai.");
          setDiscountPercent(0);
          setIsPromoApplied(false);
        }
      } else {
        alert("Invalid Offer Code! Yeh code database me maujood nahi hai.");
        setDiscountPercent(0);
        setIsPromoApplied(false);
      }
    } catch (error) {
      console.error("Firestore promo validation error:", error);
      alert("Offer code check karne me error aya hai.");
    } finally {
      setCheckingPromo(false);
    }
  };

  /* Invoice Logic Calculations */
  const sub = subs[selSub];
  const base = sub?.price || Number(svc?.price) || 0;
  const cityLow = city.toLowerCase().trim();
  const isHomeOk = HOME_CITIES.some(c => cityLow === c || cityLow.includes(c) || (c.includes(cityLow) && cityLow.length > 3));
  const delivery = locType === "home" && isHomeOk ? HOME_CHARGES : 0;
  
  const grossTotal = base + delivery;
  const discountAmount = Math.round((grossTotal * discountPercent) / 100);
  const total = grossTotal - discountAmount;
  const advanceAmount = Math.round(total * 0.4);

  /* ─── Handler to move from Step 2 to Step 3 with Strict Address Check ─── */
  const handleGoToStep3 = () => {
    if (locType === "home") {
      // Check if address contains at least one number/digit (\d)
      const hasNumber = /\d/.test(addr);
      if (!hasNumber) {
        setAddressErr("Address mein House number, Street number ya Plot number (digits/ginti) likhna zaroori hai!");
        return;
      }
      if (addr.trim().length < 5) {
        setAddressErr("Meharbani karke mukammal pata darj karein!");
        return;
      }
    }
    
    setAddressErr(""); // Clear error if validation passes
    setStep(3);
  };

  // Core Booking Generation Block
  const createBooking = async (method: "Stripe" | "WhatsApp") => {
    if (!user) {
      alert("Please login first!");
      navigate("/login");
      return null;
    }
    try {
      const docRef = await addDoc(collection(db, "Bookings"), {
        serviceId: id || "",
        serviceName: svc?.name || "",
        subService: sub?.name || "Main Package",
        bookingDate: selDate,
        bookingTime: selTime,
        userId: user.uid,
        userName: userName.trim(),
        phone: userPhone.trim(),
        location: locType,
        city: city.trim(),
        address: locType === "home" ? addr.trim() : "Salon Appointment",
        grossPrice: grossTotal,
        discountApplied: discountAmount,
        promoCode: isPromoApplied ? offerCode.toUpperCase().trim() : "",
        totalPrice: total,
        advance: advanceAmount,
        status: "Pending",
        paymentMethod: method,
        createdAt: serverTimestamp(),
      });
      return docRef.id;
    } catch (err) {
      console.error("Create booking database crash:", err);
      alert("Booking save nahi ho saki.");
      return null;
    }
  };

  // Stripe Payment Handler
  const handleStripePayment = async (bookingId: string) => {
    if (!user) return;
    try {
      setSubmitting(true);
      const payload = {
        amount: Number(advanceAmount),
        bookingId: String(bookingId),
        userEmail: String(user.email || "")
      };

      const response = await fetch(
        "http://127.0.0.1:8001/service-web-project-ab098/us-central1/createStripeCheckout",
        {
          method: "POST",
          mode: "cors",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ data: payload })
        }
      );

      if (!response.ok) {
        const errorBody = await response.text();
        throw new Error(`HTTP ${response.status}: ${errorBody}`);
      }

      const jsonResponse = await response.json();
      const sessionUrl = jsonResponse?.data?.sessionUrl || jsonResponse?.sessionUrl;
      
      if (sessionUrl) {
        window.location.href = sessionUrl;
      } else {
        alert("❌ Stripe session URL not received.");
      }
    } catch (error: any) {
      console.error("❌ Stripe Checkout Error:", error);
      alert(`Stripe Error: ${error.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  // WhatsApp Payment Handler
  const handleWhatsAppPayment = async () => {
    if (!userName.trim() || !userPhone.trim()) {
      alert("Please finish filling out input fields.");
      return;
    }
    
    setSubmitting(true);
    const bid = await createBooking("WhatsApp");
    setSubmitting(false);

    if (bid) {
      const message = `✨ *NEW BOOKING CONFIRMATION* ✨\n\n` +
        `🆔 *Booking ID:* ${bid}\n` +
        `👤 *Client Name:* ${userName.trim()}\n` +
        `📞 *Phone:* ${userPhone.trim()}\n\n` +
        `🛠️ *Service:* ${svc?.name}\n` +
        `📦 *Option:* ${sub?.name || "Main Package"}\n` +
        `📅 *Date:* ${selDate}\n` +
        `🕒 *Time:* ${toLabel(selTime)}\n` +
        `📍 *Type:* ${locType === "home" ? `Home Service 🏠 (${city.trim()})` : "Salon Visit 🏢"}\n` +
        `${locType === "home" ? `🏠 *Address:* ${addr.trim()}\n` : ""}\n` +
        `💳 *INVOICE DETAILS* 💳\n` +
        `• Base Price: Rs. ${base}\n` +
        `${locType === "home" ? `• Travel Charges: Rs. ${delivery}\n` : ""}` +
        `${discountAmount > 0 ? `• Discount Applied (${discountPercent}%): -Rs. ${discountAmount}\n` : ""}` +
        `💰 *Total Gross:* Rs. ${total}\n` +
        `🟢 *40% Advance Required:* *Rs. ${advanceAmount}*\n\n` +
        `Kindly share receipt details here for manual confirmation. Thank you!`;

      const encodedMessage = encodeURIComponent(message);
      window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodedMessage}`, "_blank");
    }
  };

  const createAndPay = async () => {
    if (!userName.trim() || !userPhone.trim()) {
      alert("Please finish filling out input fields.");
      return;
    }
    const bid = await createBooking("Stripe");
    if (bid) await handleStripePayment(bid);
  };

  if (loadingPage) return (
    <div style={{ textAlign: "center", padding: 100, color: "#f97316", fontFamily: "sans-serif" }}>
      Loading Booking configurations...
    </div>
  );

  const inpStyles: React.CSSProperties = {
    width: "100%",
    padding: "12px 14px",
    borderRadius: 10,
    border: "1.5px solid #e5e7eb",
    outline: "none",
    fontSize: 14,
    boxSizing: "border-box",
    marginBottom: 15
  };

  const btnStyles: React.CSSProperties = {
    backgroundColor: "#f97316",
    color: "#fff",
    border: "none",
    padding: "14px 28px",
    borderRadius: 10,
    fontSize: 16,
    fontWeight: "bold",
    cursor: "pointer",
    width: "100%",
    marginTop: 10
  };

  return (
    <div style={{ fontFamily: "sans-serif", backgroundColor: "#f9fafb", minHeight: "100vh", padding: "40px 20px" }}>
      <div style={{ maxWidth: "550px", margin: "0 auto", backgroundColor: "#fff", padding: "30px 25px", borderRadius: 16, boxShadow: "0 4px 20px rgba(0,0,0,0.05)" }}>
        <h2 style={{ textAlign: "center", color: "#333", margin: "0 0 10px" }}>Book {svc?.name}</h2>
        <StepIndicator step={step} />

        {/* STEP 1 */}
        {step === 1 && (
          <div>
            <h3 style={{ color: "#4b5563", fontSize: 16, marginBottom: 15 }}>Step 1: Your Info & Options</h3>
            <label style={{ fontSize: 13, color: "#6b7280", fontWeight: "bold" }}>Full Name</label>
            <input type="text" style={inpStyles} value={userName} onChange={e => setUserName(e.target.value)} placeholder="Enter full name" />

            <label style={{ fontSize: 13, color: "#6b7280", fontWeight: "bold" }}>Phone Number</label>
            <input type="text" style={inpStyles} value={userPhone} onChange={e => setUserPhone(e.target.value)} placeholder="e.g. 03001234567" />

            {subs.length > 0 && (
              <div style={{ marginBottom: 15 }}>
                <label style={{ fontSize: 13, color: "#6b7280", fontWeight: "bold", display: "block", marginBottom: 8 }}>Select Service Option</label>
                <select style={inpStyles} value={selSub} onChange={e => setSelSub(+e.target.value)}>
                  {subs.map((s, idx) => (
                    <option key={idx} value={idx}>{s.name} (Rs. {s.price})</option>
                  ))}
                </select>
              </div>
            )}

            {/* Offer Code Layout Field */}
            <label style={{ fontSize: 13, color: "#6b7280", fontWeight: "bold" }}>Offer Code (Optional)</label>
            <div style={{ display: "flex", gap: 10, marginBottom: 15 }}>
              <input 
                type="text" 
                style={{ ...inpStyles, marginBottom: 0, flex: 1 }} 
                value={offerCode} 
                onChange={e => setOfferCode(e.target.value)} 
                placeholder="Enter promo code (e.g. FIRST05)" 
              />
              <button 
                type="button" 
                disabled={checkingPromo}
                onClick={handleApplyPromo}
                style={{ backgroundColor: "#2563eb", color: "#fff", border: "none", padding: "0 20px", borderRadius: 10, fontWeight: "bold", cursor: "pointer", fontSize: 13 }}
              >
                {checkingPromo ? "Checking..." : "Apply"}
              </button>
            </div>
            {isPromoApplied && <p style={{ color: "#16a34a", fontSize: 13, marginTop: -8, marginBottom: 15, fontWeight: "bold" }}>🎉 Coupon applied successfully ({discountPercent}% Off)!</p>}

            <button style={btnStyles} onClick={() => {
              if (!userName.trim() || !userPhone.trim()) alert("Kindly fill validation details layout.");
              else setStep(2);
            }}>Continue to Schedule</button>
          </div>
        )}

        {/* STEP 2 */}
        {step === 2 && (
          <div>
            <h3 style={{ color: "#4b5563", fontSize: 16, marginBottom: 15 }}>Step 2: Date & Location Selection</h3>

            <label style={{ fontSize: 13, color: "#6b7280", fontWeight: "bold" }}>Booking Date</label>
            <input type="date" style={inpStyles} min={new Date().toISOString().split("T")[0]} value={selDate} onChange={e => setSelDate(e.target.value)} />

            {selDate && (
              <div style={{ marginBottom: 15 }}>
                <label style={{ fontSize: 13, color: "#6b7280", fontWeight: "bold", display: "block", marginBottom: 8 }}>Available Time Slots</label>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
                  {genSlots().map(time => {
                    const isTaken = takenSlots.includes(time);
                    const isSelected = selTime === time;
                    return (
                      <button key={time} disabled={isTaken} onClick={() => setSelTime(time)} style={{
                        padding: "10px",
                        borderRadius: 8,
                        border: "1px solid",
                        fontSize: 12,
                        fontWeight: "bold",
                        cursor: isTaken ? "not-allowed" : "pointer",
                        backgroundColor: isSelected ? "#f97316" : isTaken ? "#e5e7eb" : "#fff",
                        color: isSelected ? "#fff" : isTaken ? "#9ca3af" : "#374151",
                        borderColor: isSelected ? "#f97316" : "#d1d5db"
                      }}>{toLabel(time)} {isTaken && "(Full)"}</button>
                    );
                  })}
                </div>
              </div>
            )}

            <label style={{ fontSize: 13, color: "#6b7280", fontWeight: "bold", display: "block", marginTop: 15, marginBottom: 8 }}>Service Location</label>
            <div style={{ display: "flex", gap: 15, marginBottom: 15 }}>
              <button onClick={() => { setLocType("home"); setAddressErr(""); }} style={{ flex: 1, padding: "12px", borderRadius: 10, fontWeight: "bold", border: "1.5px solid", cursor: "pointer", backgroundColor: locType === "home" ? "#fff7ed" : "#fff", borderColor: locType === "home" ? "#f97316" : "#e5e7eb", color: locType === "home" ? "#f97316" : "#4b5563" }}>🏠 Home Service</button>
              <button onClick={() => { setLocType("salon"); setAddressErr(""); }} style={{ flex: 1, padding: "12px", borderRadius: 10, fontWeight: "bold", border: "1.5px solid", cursor: "pointer", backgroundColor: locType === "salon" ? "#fff7ed" : "#fff", borderColor: locType === "salon" ? "#e5e7eb" : "#f97316", color: locType === "salon" ? "#f97316" : "#4b5563" }}>🏢 Visit Salon</button>
            </div>

            {locType === "home" && (
              <div>
                <label style={{ fontSize: 13, color: "#6b7280", fontWeight: "bold" }}>City</label>
                <input type="text" style={inpStyles} value={city} onChange={e => setCity(e.target.value)} placeholder="e.g. Lodhran, Bahawalpur" />
                {city && !isHomeOk && <p style={{ color: "#ef4444", fontSize: 12, marginTop: -10, marginBottom: 10 }}>Our Home service coverage is unavailable for this city area.</p>}
                
                <label style={{ fontSize: 13, color: "#6b7280", fontWeight: "bold" }}>Complete Address</label>
                <input type="text" style={inpStyles} value={addr} onChange={e => { setAddr(e.target.value); setAddressErr(""); }} placeholder="Street number, House number, Area context" />
                
                {/* Error layout indicator for bad address entry */}
                {addressErr && <p style={{ color: "#ef4444", fontSize: 13, marginTop: -10, marginBottom: 15, fontWeight: "500" }}>⚠️ {addressErr}</p>}
              </div>
            )}

            <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
              <button style={{ ...btnStyles, backgroundColor: "#6b7280" }} onClick={() => setStep(1)}>Back</button>
              <button style={btnStyles} disabled={!selDate || !selTime || (locType === "home" && (!addr || !isHomeOk))} onClick={handleGoToStep3}>Final Confirmation</button>
            </div>
          </div>
        )}

        {/* STEP 3 */}
        {step === 3 && (
          <div>
            <h3 style={{ color: "#4b5563", fontSize: 16, marginBottom: 15 }}>Step 3: Review Invoice Bill</h3>
            <div style={{ backgroundColor: "#f3f4f6", padding: 15, borderRadius: 12, marginBottom: 20, fontSize: 14, lineHeight: 1.6 }}>
              <p><strong>Service:</strong> {svc?.name} {sub ? `— ${sub.name}` : ""}</p>
              <p><strong>Date & Time:</strong> {selDate} @ {toLabel(selTime)}</p>
              <p><strong>Appointment Mode:</strong> {locType === "home" ? `Home Service (${city})` : "Salon Visit"}</p>
              <hr style={{ border: "none", borderTop: "1px solid #d1d5db", margin: "10px 0" }} />
              <p>Base Fee: <span style={{ float: "right" }}>Rs. {base}</span></p>
              {locType === "home" && <p>Home Travel Fee: <span style={{ float: "right" }}>Rs. {delivery}</span></p>}
              
              {/* Discount Amount Display */}
              {discountAmount > 0 && (
                <p style={{ color: "#ef4444" }}>Discount ({discountPercent}%): <span style={{ float: "right" }}>- Rs. {discountAmount}</span></p>
              )}
              
              <p style={{ fontSize: 16, fontWeight: "bold", color: "#333" }}>Total Gross: <span style={{ float: "right", color: "#f97316" }}>Rs. {total}</span></p>
              <p style={{ fontSize: 14, fontWeight: "bold", color: "#16a34a", marginTop: 5 }}>40% Online Advance Required: <span style={{ float: "right" }}>Rs. {advanceAmount}</span></p>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <div style={{ display: "flex", gap: 10 }}>
                <button style={{ ...btnStyles, backgroundColor: "#6b7280", flex: 1, marginTop: 0 }} disabled={submitting} onClick={() => setStep(2)}>Back</button>
                <button style={{ ...btnStyles, backgroundColor: "#16a34a", flex: 2, marginTop: 0 }} disabled={submitting} onClick={createAndPay}>
                  {submitting ? "Processing Stripe Window..." : "💳 Pay via Stripe"}
                </button>
              </div>
              
              <button 
                style={{ ...btnStyles, backgroundColor: "#25D366", marginTop: 0 }} 
                disabled={submitting} 
                onClick={handleWhatsAppPayment}
              >
                {submitting ? "Processing WhatsApp..." : "🟢 Order details WhatsApp par bhejein"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}