import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  collection, addDoc, serverTimestamp,
  doc, getDoc, getDocs, query, where,
} from "firebase/firestore";
import { auth, db } from "../firebase/firebase";
import { onAuthStateChanged, User } from "firebase/auth";

/* ─── helpers ─── */
const fmtCard = (v: string) => v.replace(/\D/g,"").slice(0,16).replace(/(.{4})/g,"$1 ").trim();
const fmtExpiry = (v: string) => v.replace(/\D/g,"").slice(0,4).replace(/^(\d{2})(\d)/,"$1/$2");
const brand = (n: string) => {
  const d = n.replace(/\s/g,"");
  if (/^4/.test(d)) return "VISA";
  if (/^5[1-5]/.test(d)) return "MASTERCARD";
  if (/^3[47]/.test(d)) return "AMEX";
  return "";
};
const fmtPhone = (v: string) => v.replace(/\D/g,"").slice(0,11);

const parseSubs = (arr: any[]) => (arr||[]).map((item: any, index: number) => {
  const price = Number(item.Price || item.price || 0);
  if (typeof item === "string") {
    const m = item.match(/title:\s*([^,]+)/i);
    const p = item.match(/price:\s*(\d+)/i);
    return { name: m?.[1]?.trim() || item, price: p ? +p[1] : 0, key: index };
  }
  const key = Object.keys(item).find(k => k.toLowerCase() !== "price");
  if (key) {
    const v = item[key];
    return { name: (typeof v === "string" && isNaN(+v) && v) ? v.trim() : key.trim(), price, key: index };
  }
  return { name: "Service", price, key: index };
});

const HOME_CITIES = ["lodhran", "bahawalpur", "kharora paka", "kehror pacca", "dunia pur", "shujabad", "shuja bad"];

const TIMES_MORN = ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30"];
const TIMES_AFT = ["12:00", "12:30", "13:00", "13:30", "14:00", "14:30", "15:00", "15:30"];
const TIMES_EVE = ["16:00", "16:30", "17:00", "17:30", "18:00", "18:30", "19:00", "19:30", "20:00", "20:30"];

const to12 = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return `${h % 12 || 12}:${(m || 0).toString().padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
};

/* ─── Step Indicator ─── */
function Steps({ step }: { step: 1 | 2 | 3 }) {
  const labels = ["Details & Slot", "Location", "Payment"];
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "20px 0 8px" }}>
      {labels.map((l, i) => (
        <div key={l} style={{ display: "flex", alignItems: "center" }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
            <div
              style={{
                width: 34, height: 34, borderRadius: "50%",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontWeight: "bold", fontSize: 14,
                backgroundColor: step > i + 1 ? "#f97316" : step === i + 1 ? "#fff" : "#f3f4f6",
                border: `2.5px solid ${step >= i + 1 ? "#f97316" : "#e5e7eb"}`,
                color: step > i + 1 ? "#fff" : step === i + 1 ? "#f97316" : "#9ca3af",
                transition: "all .3s",
              }}
            >
              {step > i + 1 ? "✓" : i + 1}
            </div>
            <span style={{ fontSize: 10, fontWeight: step === i + 1 ? "700" : "400", color: step === i + 1 ? "#f97316" : "#9ca3af", whiteSpace: "nowrap" }}>{l}</span>
          </div>
          {i < 2 && <div style={{ width: 60, height: 2.5, backgroundColor: step > i + 1 ? "#f97316" : "#e5e7eb", margin: "0 6px 18px", transition: "background .3s" }} />}
        </div>
      ))}
    </div>
  );
}

/* ─── Time Slot Button ─── */
function Slot({ time, taken, selected, onClick }: { time: string; taken: boolean; selected: boolean; onClick: () => void }) {
  return (
    <button
      onClick={!taken ? onClick : undefined}
      style={{
        padding: "10px 6px",
        borderRadius: 10,
        cursor: taken ? "not-allowed" : "pointer",
        backgroundColor: selected ? "#f97316" : taken ? "#fef2f2" : "#f9fafb",
        color: selected ? "#fff" : taken ? "#fca5a5" : "#374151",
        fontWeight: selected ? "700" : "500",
        fontSize: 12,
        transition: "all .2s",
        boxShadow: selected ? "0 3px 10px rgba(249,115,22,.35)" : "none",
        border: selected ? "2px solid #f97316" : taken ? "2px solid #fee2e2" : "2px solid #e5e7eb",
        position: "relative",
      }}
    >
      {to12(time)}
      {taken && <div style={{ position: "absolute", top: 2, right: 4, fontSize: 8, color: "#fca5a5" }}>Full</div>}
    </button>
  );
}

/* ─── Card Visual ─── */
function CardVisual({ num, name, exp, cvv, flipped }: { num: string; name: string; exp: string; cvv: string; flipped: boolean }) {
  const d = num.replace(/\s/g, "");
  const b = brand(num);
  return (
    <div style={{ perspective: "1000px", width: "100%", height: 180, marginBottom: 8, cursor: "pointer" }}>
      <div
        style={{
          position: "relative", width: "100%", height: "100%",
          transformStyle: "preserve-3d",
          transition: "transform .6s cubic-bezier(.4,0,.2,1)",
          transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)",
        }}
      >
        {/* Front */}
        <div
          style={{
            position: "absolute", inset: 0, borderRadius: 18,
            background: b === "VISA" ? "linear-gradient(135deg,#1a1a2e 0%,#16213e 60%,#0f3460 100%)"
              : b === "MASTERCARD" ? "linear-gradient(135deg,#c62828 0%,#b71c1c 50%,#880e4f 100%)"
              : b === "AMEX" ? "linear-gradient(135deg,#1565c0,#0d47a1)"
              : "linear-gradient(135deg,#1a1a2e 0%,#f97316 200%)",
            padding: 22, boxSizing: "border-box",
            backfaceVisibility: "hidden",
            boxShadow: "0 20px 60px rgba(0,0,0,.35)",
          }}
        >
          <div style={{ width: 44, height: 34, borderRadius: 6, background: "linear-gradient(135deg,#ffd700,#c8a800)", marginBottom: 18, border: "1px solid rgba(255,255,255,.3)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ width: 20, height: 14, border: "1px solid rgba(0,0,0,.3)", borderRadius: 3, backgroundColor: "rgba(255,255,255,.2)" }} />
          </div>
          <p style={{ color: "rgba(255,255,255,.35)", fontSize: 9, margin: "0 0 4px", letterSpacing: 1, textTransform: "uppercase" }}>Card Number</p>
          <p style={{ color: "#fff", fontSize: 20, letterSpacing: "4px", fontFamily: "monospace", margin: "0 0 16px", fontWeight: "bold", textShadow: "0 2px 4px rgba(0,0,0,.3)" }}>
            {d.slice(0, 4) || "••••"}&nbsp;{d.slice(4, 8) || "••••"}&nbsp;{d.slice(8, 12) || "••••"}&nbsp;{d.slice(12, 16) || "••••"}
          </p>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
            <div>
              <p style={{ color: "rgba(255,255,255,.35)", fontSize: 9, margin: "0 0 3px", letterSpacing: 1, textTransform: "uppercase" }}>Card Holder</p>
              <p style={{ color: "#fff", fontSize: 13, fontWeight: "bold", margin: 0, textTransform: "uppercase", letterSpacing: 1 }}>{name || "YOUR NAME"}</p>
            </div>
            <div style={{ textAlign: "right" }}>
              <p style={{ color: "rgba(255,255,255,.35)", fontSize: 9, margin: "0 0 3px", letterSpacing: 1, textTransform: "uppercase" }}>Expires</p>
              <p style={{ color: "#fff", fontSize: 13, fontWeight: "bold", margin: 0 }}>{exp || "MM/YY"}</p>
            </div>
            {b && (
              <div style={{ backgroundColor: "rgba(255,255,255,.15)", borderRadius: 8, padding: "4px 12px", backdropFilter: "blur(4px)" }}>
                <p style={{ color: "#fff", fontWeight: "800", fontSize: 13, margin: 0 }}>{b}</p>
              </div>
            )}
          </div>
        </div>
        {/* Back */}
        <div
          style={{
            position: "absolute", inset: 0, borderRadius: 18,
            background: "linear-gradient(135deg,#1a1a2e,#2d3748)",
            backfaceVisibility: "hidden", transform: "rotateY(180deg)",
            boxShadow: "0 20px 60px rgba(0,0,0,.35)", overflow: "hidden",
          }}
        >
          <div style={{ height: 48, backgroundColor: "rgba(0,0,0,.6)", marginTop: 28 }} />
          <div style={{ padding: "14px 22px", display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ flex: 1, height: 36, backgroundColor: "rgba(255,255,255,.08)", borderRadius: 6, backgroundImage: "repeating-linear-gradient(45deg,rgba(255,255,255,.05) 0px,rgba(255,255,255,.05) 2px,transparent 2px,transparent 8px)" }} />
            <div style={{ backgroundColor: "#fff", borderRadius: 8, padding: "8px 16px", minWidth: 64, textAlign: "center", boxShadow: "0 2px 8px rgba(0,0,0,.2)" }}>
              <p style={{ margin: 0, fontSize: 18, fontWeight: "bold", color: "#1a1a2e", letterSpacing: "4px", fontFamily: "monospace" }}>{cvv || "•••"}</p>
            </div>
          </div>
          <p style={{ color: "rgba(255,255,255,.4)", fontSize: 10, textAlign: "center", marginTop: 4 }}>CVV — Back of card</p>
        </div>
      </div>
    </div>
  );
}

/* ═════════════════════════════════
   MAIN BOOKING COMPONENT
═════════════════════════════════ */
function BookingScreen() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [user, setUser] = useState<User | null>(null);
  const [svc, setSvc] = useState<any>(null);
  const [subs, setSubs] = useState<{ name: string; price: number; key: number }[]>([]);
  const [loadP, setLP] = useState(true);
  const [step, setStep] = useState<1 | 2 | 3>(1);

  const [uName, setUN] = useState("");
  const [uPhone, setUP] = useState("");
  const [phoneErr, setPE] = useState("");
  const [selSub, setSS] = useState(0);
  const [selDate, setSD] = useState("");
  const [selTime, setST] = useState("");
  const [taken, setTK] = useState<string[]>([]);
  const [calWeek, setCW] = useState(0);
  const [locType, setLT] = useState<"home" | "salon">("home");

  const [city, setCity] = useState("");
  const [addr, setAddr] = useState("");
  const [notes, setNotes] = useState("");

  const [cardNum, setCN] = useState("");
  const [cardName, setCNm] = useState("");
  const [exp, setExp] = useState("");
  const [cvv, setCvv] = useState("");
  const [flipped, setFlp] = useState(false);
  const [cardErr, setCE] = useState("");
  const [sub2, setSub2] = useState(false);

  const [otp, setOtp] = useState("");
  const [otpIn, setOI] = useState(["", "", "", "", "", ""]);
  const [otpErr, setOE] = useState("");
  const [otpStep, setOS] = useState(false);

  const [bRef, setBR] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    const u = onAuthStateChanged(auth, (u) => {
      setUser(u);
      if (u?.displayName) setUN(u.displayName);
    });
    return u;
  }, []);

  useEffect(() => {
    getDoc(doc(db, "Service", id || ""))
      .then((s) => {
        if (s.exists()) {
          const d = s.data();
          setSvc(d);
          setSubs(parseSubs(d.subservice || d.subService || []));
        }
      })
      .finally(() => setLP(false));
  }, [id]);

  useEffect(() => {
    if (!selDate) return;
    getDocs(query(collection(db, "Bookings"), where("bookingDate", "==", selDate)))
      .then((snap) => setTK(snap.docs.map((d) => (d.data() as any).bookingTime || "")))
      .catch(() => {});
  }, [selDate]);

  const sub = subs[selSub];
  const base = sub?.price || Number(svc?.price) || 0;
  const cityL = city.toLowerCase().trim();
  const isHOk = HOME_CITIES.some((c) => cityL === c || cityL.includes(c) || (c.includes(cityL) && cityL.length > 3));
  const delivery = locType === "home" && isHOk ? 1000 : 0;
  const total = base + delivery;

  const getWD = () => {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const days: Date[] = []; const start = new Date(today);
    start.setDate(today.getDate() + calWeek * 7);
    for (let i = 0; i < 7; i++) { const d = new Date(start); d.setDate(start.getDate() + i); if (d >= today) days.push(d); }
    return days.slice(0, 7);
  };
  const fmtD = (d: Date) => d.toISOString().split("T")[0];
  const dayN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const vS1 = (): string | null => {
    if (!user) return "Please login karein!";
    if (!uName.trim()) return "Apna naam darj karein.";
    if (uPhone.length !== 11 || !uPhone.startsWith("0")) return "Valid 11-digit phone number darj karein.";
    if (!selDate) return "Date select karein.";
    if (!selTime) return "Time select karein.";
    return null;
  };

  const vS2 = (): string | null => {
    if (!locType) return "Service location chunein.";
    if (locType === "home") {
      if (!city.trim()) return "Apna shehar darj karein.";
      if (!isHOk) return "Is shehar mein ghar par service nahi.\nAvailable: Lodhran, Bahawalpur, Kharora Paka, Dunia Pur, Shujabad\n\nYa 'Salon Par Aao' option chunein.";
      if (!addr.trim()) return "Ghar ka mukammal address darj karein.";
    } else {
      if (!city.trim()) return "Apna shehar darj karein.";
    }
    return null;
  };

  const vCard = (): string | null => {
    const d = cardNum.replace(/\s/g, "");
    if (d.length < 13) return "Card number sahi darj karein (min 13 digits).";
    if (!cardName.trim()) return "Card holder naam darj karein.";
    const p = exp.split("/");
    if (p.length !== 2 || p[0].length !== 2 || p[1].length !== 2) return "Expiry MM/YY format mein darj karein.";
    const mo = parseInt(p[0]); const yr = parseInt("20" + p[1]); const now = new Date();
    if (mo < 1 || mo > 12) return "Month 01-12 ke darmiyan hona chahiye.";
    if (yr < now.getFullYear() || (yr === now.getFullYear() && mo < now.getMonth() + 1)) return "Card expired ho gaya hai!";
    if (cvv.length < 3) return "CVV 3 ya 4 digits ka hona chahiye.";
    return null;
  };

  const goS2 = () => {
    if (!user) { alert("❌ Please login karein!"); navigate("/login"); return; }
    const e = vS1(); if (e) { alert("❌ " + e); return; }
    setStep(2); window.scrollTo(0, 0);
  };

  const goS3 = () => {
    const e = vS2(); if (e) { alert("❌ " + e); return; }
    setStep(3); window.scrollTo(0, 0);
  };

  const submit = async () => {
    const ce = vCard(); if (ce) { setCE(ce); return; }
    setCE(""); setSub2(true);
    const g = Math.floor(100000 + Math.random() * 900000).toString();
    setOtp(g); setOI(["", "", "", "", "", ""]); setOE(""); setOS(true);
    alert(`📧 OTP bheja gaya!\nEmail: ${user?.email}\nOTP: ${g}`);
    setSub2(false);
  };

  const chOtp = (v: string, i: number) => {
    const c = v.replace(/\D/g, "").slice(-1);
    const a = [...otpIn]; a[i] = c; setOI(a); setOE("");
    if (c && i < 5) document.getElementById(`bk${i + 1}`)?.focus();
    if (!c && i > 0) document.getElementById(`bk${i - 1}`)?.focus();
  };

  const verify = async () => {
    if (otpIn.join("") !== otp) { setOE("❌ Galat OTP! Dobara check karein."); return; }
    setOE(""); setSub2(true);
    try {
      const ref = `PRB-${Date.now().toString().slice(-6)}`;
      await addDoc(collection(db, "Bookings"), {
        bookingRef: ref, userId: user!.uid, userName: uName, userEmail: user!.email, userPhone: uPhone,
        userAddress: locType === "home" ? addr : "Salon Visit", city, serviceType: locType,
        serviceName: svc?.name || "Service", serviceId: id, subService: sub?.name || "—",
        subServicePrice: base, homeCharges: delivery, totalPrice: total,
        bookingDate: selDate, bookingTime: selTime, specialNotes: notes || "",
        paymentMethod: "card", cardBrand: brand(cardNum),
        cardLast4: cardNum.replace(/\s/g, "").slice(-4),
        paymentStatus: "Card Charged", status: "Pending", createdAt: serverTimestamp(),
      });
      setBR(ref); setDone(true); setOS(false);
    } catch { alert("⚠️ Error! Please try again."); }
    finally { setSub2(false); }
  };

  if (loadP) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "80vh" }}>
      <div style={{ textAlign: "center" }}>
        <div style={{ width: 48, height: 48, border: "4px solid #f97316", borderTop: "4px solid transparent", borderRadius: "50%", margin: "0 auto 16px", animation: "spin 1s linear infinite" }} />
        <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
        <p style={{ color: "#888", fontFamily: "Arial" }}>Loading...</p>
      </div>
    </div>
  );

  if (done) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "80vh", padding: 20, fontFamily: "Arial" }}>
      <div style={{ backgroundColor: "#fff", borderRadius: 24, padding: "40px 32px", maxWidth: 460, width: "100%", textAlign: "center", boxShadow: "0 20px 60px rgba(0,0,0,.1)" }}>
        <div style={{ width: 88, height: 88, backgroundColor: "#d1fae5", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px", fontSize: 42 }}>✅</div>
        <h2 style={{ fontSize: 24, color: "#059669", marginBottom: 6 }}>Booking Confirmed!</h2>
        <p style={{ color: "#888", fontSize: 14, marginBottom: 24 }}>Admin confirm karega aur notification aayegi 🔔</p>
        <div style={{ backgroundColor: "#f0fdf4", borderRadius: 16, padding: 20, border: "1px solid #86efac", textAlign: "left", marginBottom: 22 }}>
          <p style={{ margin: "0 0 4px", fontSize: 11, color: "#888" }}>Booking Reference</p>
          <p style={{ margin: "0 0 16px", fontSize: 24, fontWeight: "bold", color: "#059669" }}>#{bRef}</p>
          {([
            ["📋 Service", `${svc?.name || ""}${sub ? ` • ${sub.name}` : ""}`],
            ["📅 Date", selDate],
            ["⏰ Time", to12(selTime)],
            ["📍 Location", locType === "home" ? `🏠 Ghar — ${city}` : "💇 Salon Visit"],
            ["💳 Payment", `${brand(cardNum) || "Card"} ••••${cardNum.replace(/\s/g, "").slice(-4)}`],
            ["💰 Total", `Rs. ${total.toLocaleString()}`],
          ] as [string, string][]).map(([k, v]) => (
            <div key={k} style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #ecfdf5", padding: "6px 0", fontSize: 13 }}>
              <span style={{ color: "#6b7280" }}>{k}</span>
              <span style={{ fontWeight: "600", color: "#1f2937" }}>{v}</span>
            </div>
          ))}
          {notes && <p style={{ margin: "10px 0 0", fontSize: 12, color: "#888", fontStyle: "italic" }}>📝 Notes: {notes}</p>}
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={() => navigate("/")} style={{ flex: 1, padding: 14, backgroundColor: "#f97316", color: "#fff", border: "none", borderRadius: 12, fontWeight: "bold", cursor: "pointer", fontSize: 14 }}>🏠 Home</button>
          <button onClick={() => navigate("/profile")} style={{ flex: 1, padding: 14, backgroundColor: "#1f2937", color: "#fff", border: "none", borderRadius: 12, fontWeight: "bold", cursor: "pointer", fontSize: 14 }}>📋 My Bookings</button>
        </div>
      </div>
    </div>
  );

  if (otpStep) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "80vh", padding: 20, backgroundColor: "#f9fafb", fontFamily: "Arial" }}>
      <div style={{ backgroundColor: "#fff", borderRadius: 24, padding: "40px 32px", maxWidth: 400, width: "100%", textAlign: "center", boxShadow: "0 20px 60px rgba(0,0,0,.1)" }}>
        <div style={{ width: 72, height: 72, backgroundColor: "#fff7ed", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", fontSize: 32 }}>📧</div>
        <h2 style={{ fontSize: 22, color: "#1f2937", marginBottom: 6 }}>Verify karein</h2>
        <p style={{ color: "#888", fontSize: 13, marginBottom: 4 }}>OTP bheja gaya:</p>
        <p style={{ color: "#f97316", fontWeight: "bold", fontSize: 14, marginBottom: 24 }}>{user?.email}</p>
        <div style={{ display: "flex", gap: 8, justifyContent: "center", marginBottom: 20 }}>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <input key={i} id={`bk${i}`} type="text" inputMode="numeric" maxLength={1} value={otpIn[i]}
              onChange={(e) => chOtp(e.target.value, i)}
              onKeyDown={(e) => { if (e.key === "Backspace" && !otpIn[i] && i > 0) document.getElementById(`bk${i - 1}`)?.focus(); }}
              style={{ width: 48, height: 58, textAlign: "center", fontSize: 24, fontWeight: "bold", border: `2px solid ${otpErr ? "#ef4444" : otpIn[i] ? "#f97316" : "#e5e7eb"}`, borderRadius: 14, outline: "none", backgroundColor: otpIn[i] ? "#fff7ed" : "#fafafa", transition: "border .15s" }}
              autoFocus={i === 0}
            />
          ))}
        </div>
        {otpErr && <p style={{ color: "#ef4444", fontSize: 13, marginBottom: 12, fontWeight: "bold" }}>{otpErr}</p>}
        <button onClick={verify} disabled={otpIn.join("").length !== 6 || sub2}
          style={{ width: "100%", padding: 15, backgroundColor: otpIn.join("").length === 6 ? "#f97316" : "#e5e7eb", color: otpIn.join("").length === 6 ? "#fff" : "#aaa", border: "none", borderRadius: 14, fontWeight: "bold", fontSize: 16, cursor: otpIn.join("").length === 6 ? "pointer" : "not-allowed", marginBottom: 12, boxShadow: otpIn.join("").length === 6 ? "0 4px 15px rgba(249,115,22,.4)" : "none" }}>
          {sub2 ? "⏳ Processing..." : "✅ Verify & Confirm"}
        </button>
        <button onClick={() => { const g = Math.floor(100000 + Math.random() * 900000).toString(); setOtp(g); setOI(["", "", "", "", "", ""]); setOE(""); alert(`📧 Naya OTP:\nEmail: ${user?.email}\nOTP: ${g}`); }}
          style={{ background: "none", border: "none", color: "#f97316", cursor: "pointer", fontSize: 13, fontWeight: "bold", textDecoration: "underline" }}>
          🔄 OTP Dobara Bhejein
        </button>
      </div>
    </div>
  );

  const card = brand(cardNum);

  return (
    <div style={{ fontFamily: "Arial,sans-serif", backgroundColor: "#f9fafb", minHeight: "100vh", paddingBottom: 40 }}>
      <div style={{ backgroundColor: "#fff", borderBottom: "1px solid #f0f0f0", position: "sticky", top: 0, zIndex: 100, boxShadow: "0 1px 8px rgba(0,0,0,.06)" }}>
        <div style={{ maxWidth: 640, margin: "0 auto", padding: "0 16px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, paddingTop: 12 }}>
            <button onClick={() => (step === 1 ? navigate(-1) : setStep((step - 1) as 1 | 2 | 3))}
              style={{ width: 36, height: 36, borderRadius: "50%", border: "none", backgroundColor: "#f3f4f6", cursor: "pointer", fontSize: 18, display: "flex", alignItems: "center", justifyContent: "center", color: "#555" }}>←</button>
            <div>
              <p style={{ margin: 0, fontSize: 11, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "1px" }}>Book Appointment</p>
              <h1 style={{ margin: 0, fontSize: "clamp(18px,4vw,24px)", fontWeight: "800", color: "#1f2937" }}>{svc?.name}</h1>
            </div>
          </div>
          <Steps step={step} />
        </div>
      </div>

      <div style={{ maxWidth: 640, margin: "0 auto", padding: "20px 16px" }}>

        {step === 1 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ backgroundColor: "#fff", borderRadius: 18, padding: 22, boxShadow: "0 2px 12px rgba(0,0,0,.06)" }}>
              <h3 style={{ margin: "0 0 16px", fontSize: 16, fontWeight: "700", color: "#1f2937", display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ width: 28, height: 28, borderRadius: "50%", backgroundColor: "#fff7ed", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>👤</span>
                Your Details
              </h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: "700", color: "#6b7280", marginBottom: 6, textTransform: "uppercase", letterSpacing: ".5px" }}>Full Name</label>
                  <input value={uName} onChange={(e) => setUN(e.target.value)} placeholder="e.g. Aiman Rao"
                    style={{ width: "100%", padding: "13px 16px", borderRadius: 12, border: "1.5px solid #e5e7eb", outline: "none", fontSize: 15, boxSizing: "border-box", transition: "border .2s" }}
                    onFocus={(e) => (e.target.style.borderColor = "#f97316")} onBlur={(e) => (e.target.style.borderColor = "#e5e7eb")} />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: "700", color: "#6b7280", marginBottom: 6, textTransform: "uppercase", letterSpacing: ".5px" }}>Phone Number</label>
                  <div style={{ display: "flex", border: `1.5px solid ${phoneErr ? "#ef4444" : uPhone.length === 11 ? "#10b981" : "#e5e7eb"}`, borderRadius: 12, overflow: "hidden", transition: "border .2s" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "0 14px", backgroundColor: "#f9fafb", borderRight: "1.5px solid #e5e7eb", flexShrink: 0 }}>
                      <span style={{ fontSize: 18 }}>🇵🇰</span>
                      <span style={{ fontSize: 13, fontWeight: "bold", color: "#555" }}>+92</span>
                    </div>
                    <input type="tel" inputMode="numeric" placeholder="03001234567" value={uPhone} maxLength={11}
                      onChange={(e) => { setUP(fmtPhone(e.target.value)); setPE(""); }}
                      onBlur={() => { if (uPhone.length > 0 && (uPhone.length !== 11 || !uPhone.startsWith("0"))) setPE("11 digit Pakistani number darj karein"); else setPE(""); }}
                      style={{ flex: 1, padding: "13px 16px", border: "none", outline: "none", fontSize: 17, fontFamily: "monospace", letterSpacing: "2px", backgroundColor: "transparent" }} />
                    {uPhone.length === 11 && uPhone.startsWith("0") && <div style={{ display: "flex", alignItems: "center", padding: "0 14px", color: "#10b981", fontSize: 18 }}>✓</div>}
                  </div>
                  {phoneErr && <p style={{ margin: "5px 0 0", fontSize: 11, color: "#ef4444", fontWeight: "600" }}>❌ {phoneErr}</p>}
                  {uPhone.length > 0 && uPhone.length < 11 && <p style={{ margin: "5px 0 0", fontSize: 11, color: "#f59e0b", fontWeight: "600" }}>{uPhone.length}/11 digits</p>}
                </div>
              </div>
            </div>

            {subs.length > 0 && (
              <div style={{ backgroundColor: "#fff", borderRadius: 18, padding: 22, boxShadow: "0 2px 12px rgba(0,0,0,.06)" }}>
                <h3 style={{ margin: "0 0 14px", fontSize: 16, fontWeight: "700", color: "#1f2937", display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ width: 28, height: 28, borderRadius: "50%", backgroundColor: "#fff7ed", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>💇</span>
                  Select Service Type
                </h3>
                <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
                  {subs.map((s, i) => (
                    <div key={s.key} onClick={() => setSS(i)}
                      style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 16px", borderRadius: 14, cursor: "pointer", border: `2px solid ${selSub === i ? "#f97316" : "#f0f0f0"}`, backgroundColor: selSub === i ? "#fff7ed" : "#fafafa", transition: "all .2s" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        <div style={{ width: 20, height: 20, borderRadius: "50%", border: `3px solid ${selSub === i ? "#f97316" : "#d1d5db"}`, backgroundColor: selSub === i ? "#f97316" : "#fff", display: "flex", alignItems: "center", justifyContent: "center", transition: "all .2s", flexShrink: 0 }}>
                          {selSub === i && <div style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: "#fff" }} />}
                        </div>
                        <span style={{ fontSize: 15, fontWeight: selSub === i ? "700" : "500", color: "#1f2937" }}>{s.name}</span>
                      </div>
                      <span style={{ fontSize: 17, fontWeight: "bold", color: "#f97316" }}>Rs. {s.price.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div style={{ backgroundColor: "#fff", borderRadius: 18, padding: 22, boxShadow: "0 2px 12px rgba(0,0,0,.06)" }}>
              <h3 style={{ margin: "0 0 16px", fontSize: 16, fontWeight: "700", color: "#1f2937", display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ width: 28, height: 28, borderRadius: "50%", backgroundColor: "#fff7ed", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>📅</span>
                Pick a Date
              </h3>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                <button onClick={() => setCW((w) => Math.max(0, w - 1))} disabled={calWeek === 0}
                  style={{ width: 32, height: 32, borderRadius: "50%", border: "1.5px solid #e5e7eb", backgroundColor: calWeek === 0 ? "#f9fafb" : "#fff", cursor: calWeek === 0 ? "not-allowed" : "pointer", color: calWeek === 0 ? "#d1d5db" : "#555", fontSize: 16, display: "flex", alignItems: "center", justifyContent: "center" }}>‹</button>
                <span style={{ fontSize: 13, fontWeight: "600", color: "#374151" }}>{calWeek === 0 ? "This Week" : `Week ${calWeek + 1}`}</span>
                <button onClick={() => setCW((w) => w + 1)}
                  style={{ width: 32, height: 32, borderRadius: "50%", border: "1.5px solid #e5e7eb", backgroundColor: "#fff", cursor: "pointer", color: "#555", fontSize: 16, display: "flex", alignItems: "center", justifyContent: "center" }}>›</button>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 6, marginBottom: 20 }}>
                {getWD().map((d) => {
                  const ds = fmtD(d); const isTd = ds === fmtD(new Date()); const isSl = ds === selDate;
                  return (
                    <div key={ds} onClick={() => { setSD(ds); setST(""); }}
                      style={{ textAlign: "center", padding: "10px 4px", borderRadius: 12, cursor: "pointer", border: `2px solid ${isSl ? "#f97316" : "transparent"}`, backgroundColor: isSl ? "#fff7ed" : isTd ? "#f9fafb" : "#fff", boxShadow: isSl ? "0 2px 8px rgba(249,115,22,.2)" : "0 1px 4px rgba(0,0,0,.05)", transition: "all .2s" }}>
                      <p style={{ margin: "0 0 2px", fontSize: 9, fontWeight: "700", color: isSl ? "#f97316" : "#9ca3af", textTransform: "uppercase", letterSpacing: ".5px" }}>{dayN[d.getDay()]}</p>
                      <p style={{ margin: 0, fontSize: 16, fontWeight: "700", color: isSl ? "#f97316" : isTd ? "#1f2937" : "#374151" }}>{d.getDate()}</p>
                      {isTd && !isSl && <p style={{ margin: "2px 0 0", fontSize: 8, color: "#f97316", fontWeight: "600" }}>Today</p>}
                    </div>
                  );
                })}
              </div>

              {selDate && (
                <div>
                  <h4 style={{ margin: "0 0 12px", fontSize: 14, fontWeight: "700", color: "#374151", display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ width: 24, height: 24, borderRadius: "50%", backgroundColor: "#fff7ed", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12 }}>⏰</span>
                    Pick a Time
                    <span style={{ fontSize: 11, color: "#9ca3af", fontWeight: "400" }}>({[...TIMES_MORN, ...TIMES_AFT, ...TIMES_EVE].filter((t) => !taken.includes(t)).length} slots available)</span>
                  </h4>
                  <div style={{ marginBottom: 14 }}>
                    <p style={{ margin: "0 0 8px", fontSize: 11, fontWeight: "700", color: "#9ca3af", textTransform: "uppercase", letterSpacing: "1px" }}>🌅 Morning</p>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 7 }}>
                      {TIMES_MORN.map((t) => <Slot key={t} time={t} taken={taken.includes(t)} selected={selTime === t} onClick={() => setST(t)} />)}
                    </div>
                  </div>
                  <div style={{ marginBottom: 14 }}>
                    <p style={{ margin: "0 0 8px", fontSize: 11, fontWeight: "700", color: "#9ca3af", textTransform: "uppercase", letterSpacing: "1px" }}>☀️ Afternoon</p>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 7 }}>
                      {TIMES_AFT.map((t) => <Slot key={t} time={t} taken={taken.includes(t)} selected={selTime === t} onClick={() => setST(t)} />)}
                    </div>
                  </div>
                  <div>
                    <p style={{ margin: "0 0 8px", fontSize: 11, fontWeight: "700", color: "#9ca3af", textTransform: "uppercase", letterSpacing: "1px" }}>🌆 Evening</p>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 7 }}>
                      {TIMES_EVE.map((t) => <Slot key={t} time={t} taken={taken.includes(t)} selected={selTime === t} onClick={() => setST(t)} />)}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div style={{ backgroundColor: "#fff", borderRadius: 18, padding: 18, boxShadow: "0 2px 12px rgba(0,0,0,.06)" }}>
              {sub && <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, color: "#555", marginBottom: 6 }}><span>{sub.name}</span><span>Rs. {base.toLocaleString()}</span></div>}
              <div style={{ display: "flex", justifyContent: "space-between", fontWeight: "bold", fontSize: 20, color: "#f97316", borderTop: "1px dashed #f0f0f0", paddingTop: 10, marginTop: 4 }}>
                <span>Subtotal</span><span>Rs. {base.toLocaleString()}</span>
              </div>
              <p style={{ margin: "6px 0 0", fontSize: 11, color: "#9ca3af" }}>Home delivery charge aglay step mein calculate hogi</p>
            </div>

            <button onClick={goS2} style={{ width: "100%", padding: 17, backgroundColor: "#f97316", color: "#fff", border: "none", borderRadius: 16, fontSize: 17, fontWeight: "bold", cursor: "pointer", boxShadow: "0 6px 20px rgba(249,115,22,.4)", letterSpacing: ".3px" }}>Continue →</button>
          </div>
        )}

        {step === 2 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ backgroundColor: "#fff", borderRadius: 18, padding: 16, boxShadow: "0 2px 12px rgba(0,0,0,.06)", display: "flex", gap: 14, alignItems: "center", flexWrap: "wrap" }}>
              <div style={{ flex: 1 }}>
                <p style={{ margin: "0 0 2px", fontWeight: "700", fontSize: 14, color: "#1f2937" }}>{svc?.name}{sub ? ` • ${sub.name}` : ""}</p>
                <p style={{ margin: 0, fontSize: 12, color: "#9ca3af" }}>📅 {selDate} &nbsp;⏰ {to12(selTime)}</p>
              </div>
              <p style={{ margin: 0, fontWeight: "bold", fontSize: 18, color: "#f97316", flexShrink: 0 }}>Rs. {base.toLocaleString()}</p>
            </div>

            <div style={{ backgroundColor: "#fff", borderRadius: 18, padding: 22, boxShadow: "0 2px 12px rgba(0,0,0,.06)" }}>
              <h3 style={{ margin: "0 0 14px", fontSize: 16, fontWeight: "700", color: "#1f2937", display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ width: 28, height: 28, borderRadius: "50%", backgroundColor: "#fff7ed", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>📍</span>
                Service Kahan Chahiye?
              </h3>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                {[
                  { key: "home", icon: "🏠", title: "Ghar Par", desc: "Expert ghar aayegi\n+Rs.1,000 delivery", color: "#f97316", bg: "linear-gradient(135deg,#fff7ed,#fed7aa)" },
                  { key: "salon", icon: "💇", title: "Salon Par Aao", desc: "No extra charge", color: "#7c3aed", bg: "linear-gradient(135deg,#f5f3ff,#e9d5ff)" },
                ].map((o) => (
                  <div key={o.key} onClick={() => setLT(o.key as "home" | "salon")}
                    style={{ padding: "18px 14px", borderRadius: 16, cursor: "pointer", textAlign: "center", border: `2.5px solid ${locType === o.key ? o.color : "#f0f0f0"}`, background: locType === o.key ? o.bg : "#fafafa", boxShadow: locType === o.key ? `0 4px 14px ${o.color}30` : "none", transition: "all .2s" }}>
                    <div style={{ fontSize: 34, marginBottom: 8 }}>{o.icon}</div>
                    <p style={{ margin: "0 0 5px", fontWeight: "700", fontSize: 14, color: locType === o.key ? o.color : "#374151" }}>{o.title}</p>
                    <p style={{ margin: 0, fontSize: 11, color: "#9ca3af", lineHeight: 1.5, whiteSpace: "pre-line" }}>{o.desc}</p>
                    {locType === o.key && <div style={{ marginTop: 8, width: 20, height: 20, borderRadius: "50%", backgroundColor: o.color, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, color: "#fff", margin: "8px auto 0" }}>✓</div>}
                  </div>
                ))}
              </div>
            </div>

            {locType === "home" ? (
              <div style={{ backgroundColor: "#fff", borderRadius: 18, padding: 22, boxShadow: "0 2px 12px rgba(0,0,0,.06)" }}>
                <h3 style={{ margin: "0 0 16px", fontSize: 16, fontWeight: "700", color: "#1f2937", display: "flex", alignItems: "center", gap: 8 }}><span style={{ fontSize: 20 }}>🏠</span> Ghar Ka Address</h3>
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  <div>
                    <label style={{ display: "block", fontSize: 12, fontWeight: "700", color: "#6b7280", marginBottom: 6, textTransform: "uppercase", letterSpacing: ".5px" }}>Shehar / City</label>
                    <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="Lodhran, Bahawalpur, Shujabad..."
                      style={{ width: "100%", padding: "13px 16px", borderRadius: 12, border: "1.5px solid #e5e7eb", outline: "none", fontSize: 15, boxSizing: "border-box" }}
                      onFocus={(e) => (e.target.style.borderColor = "#f97316")} onBlur={(e) => (e.target.style.borderColor = "#e5e7eb")} />
                    {city && (
                      <div style={{ marginTop: 8, padding: "10px 14px", borderRadius: 10, fontSize: 13, fontWeight: "600", backgroundColor: isHOk ? "#d1fae5" : "#fee2e2", color: isHOk ? "#065f46" : "#991b1b", display: "flex", alignItems: "center", gap: 8 }}>
                        <span style={{ fontSize: 16 }}>{isHOk ? "✅" : "❌"}</span>
                        {isHOk ? "Ghar par service available! (+Rs.1,000 delivery)" : "Is shehar mein ghar par service nahi — Salon option chunein."}
                      </div>
                    )}
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: 12, fontWeight: "700", color: "#6b7280", marginBottom: 6, textTransform: "uppercase", letterSpacing: ".5px" }}>Ghar Ka Mukammal Address</label>
                    <textarea value={addr} onChange={(e) => setAddr(e.target.value)} rows={3} placeholder="Ghar number, gali number, mohalla/sector, landmark..."
                      style={{ width: "100%", padding: "13px 16px", borderRadius: 12, border: "1.5px solid #e5e7eb", outline: "none", fontSize: 14, boxSizing: "border-box", resize: "none", lineHeight: 1.6 }}
                      onFocus={(e) => (e.target.style.borderColor = "#f97316")} onBlur={(e) => (e.target.style.borderColor = "#e5e7eb")} />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: 12, fontWeight: "700", color: "#6b7280", marginBottom: 6, textTransform: "uppercase", letterSpacing: ".5px" }}>Special Notes (optional)</label>
                    <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} placeholder="Koi khaas hidayat..."
                      style={{ width: "100%", padding: "13px 16px", borderRadius: 12, border: "1.5px solid #e5e7eb", outline: "none", fontSize: 14, boxSizing: "border-box", resize: "none" }}
                      onFocus={(e) => (e.target.style.borderColor = "#f97316")} onBlur={(e) => (e.target.style.borderColor = "#e5e7eb")} />
                  </div>
                </div>
              </div>
            ) : (
              <div style={{ backgroundColor: "#fff", borderRadius: 18, padding: 22, boxShadow: "0 2px 12px rgba(0,0,0,.06)" }}>
                <h3 style={{ margin: "0 0 16px", fontSize: 16, fontWeight: "700", color: "#1f2937", display: "flex", alignItems: "center", gap: 8 }}><span style={{ fontSize: 20 }}>💇</span> Salon Information</h3>
                <div style={{ backgroundColor: "#f5f3ff", borderRadius: 14, padding: "18px 20px", marginBottom: 16 }}>
                  <div style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
                    <div style={{ width: 48, height: 48, borderRadius: 12, backgroundColor: "#7c3aed", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, flexShrink: 0 }}>💄</div>
                    <div>
                      <p style={{ margin: "0 0 3px", fontWeight: "bold", fontSize: 16, color: "#5b21b6" }}>Parisa Salon</p>
                      <p style={{ margin: "0 0 4px", fontSize: 13, color: "#6b7280" }}>📍 Super Chowk, Lodhran City, Punjab</p>
                      <p style={{ margin: "0 0 4px", fontSize: 13, color: "#6b7280" }}>📞 0320-8704437</p>
                      <p style={{ margin: "0 0 8px", fontSize: 12, color: "#9ca3af" }}>⏰ Mon–Sat: 9 AM – 9 PM</p>
                      <span style={{ backgroundColor: "#7c3aed", color: "#fff", padding: "4px 12px", borderRadius: 20, fontSize: 11, fontWeight: "bold" }}>✅ No Extra Charge</span>
                    </div>
                  </div>
                </div>
                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: "700", color: "#6b7280", marginBottom: 6, textTransform: "uppercase", letterSpacing: ".5px" }}>Your City</label>
                  <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="Apna shehar darj karein"
                    style={{ width: "100%", padding: "13px 16px", borderRadius: 12, border: "1.5px solid #e5e7eb", outline: "none", fontSize: 15, boxSizing: "border-box", marginBottom: 12 }}
                    onFocus={(e) => (e.target.style.borderColor = "#f97316")} onBlur={(e) => (e.target.style.borderColor = "#e5e7eb")} />
                  <label style={{ display: "block", fontSize: 12, fontWeight: "700", color: "#6b7280", marginBottom: 6, textTransform: "uppercase", letterSpacing: ".5px" }}>Special Notes (optional)</label>
                  <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} placeholder="Koi khaas requirement..."
                    style={{ width: "100%", padding: "13px 16px", borderRadius: 12, border: "1.5px solid #e5e7eb", outline: "none", fontSize: 14, boxSizing: "border-box", resize: "none" }}
                    onFocus={(e) => (e.target.style.borderColor = "#f97316")} onBlur={(e) => (e.target.style.borderColor = "#e5e7eb")} />
                </div>
              </div>
            )}

            <button onClick={goS3} style={{ width: "100%", padding: 17, backgroundColor: "#f97316", color: "#fff", border: "none", borderRadius: 16, fontSize: 17, fontWeight: "bold", cursor: "pointer", boxShadow: "0 6px 20px rgba(249,115,22,.4)" }}>Continue to Payment →</button>
          </div>
        )}

        {step === 3 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ backgroundColor: "#fff", borderRadius: 18, padding: 18, boxShadow: "0 2px 12px rgba(0,0,0,.06)" }}>
              <h3 style={{ margin: "0 0 14px", fontSize: 14, fontWeight: "700", color: "#374151" }}>📋 Booking Summary</h3>
              {([
                ["Service", `${svc?.name || ""}${sub ? ` • ${sub.name}` : ""}`],
                ["Date & Time", `${selDate} · ${to12(selTime)}`],
                ["Location", locType === "home" ? `🏠 Ghar — ${city}` : `💇 Salon Visit, ${city}`],
                ["Service Fee", `Rs. ${base.toLocaleString()}`],
                ...(delivery > 0 ? [["🏠 Delivery", `Rs. ${delivery.toLocaleString()}`]] : []),
              ] as [string, string][]).map(([k, v]) => (
                <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "7px 0", borderBottom: "1px solid #f9fafb", fontSize: 13 }}>
                  <span style={{ color: "#9ca3af", fontWeight: "600" }}>{k}</span>
                  <span style={{ color: "#1f2937", fontWeight: "600", textAlign: "right", maxWidth: "60%" }}>{v}</span>
                </div>
              ))}
              <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 0 0", fontSize: 16, fontWeight: "bold" }}>
                <span style={{ color: "#1f2937" }}>Total Amount</span>
                <span style={{ color: "#f97316", fontSize: 18 }}>Rs. {total.toLocaleString()}</span>
              </div>
            </div>

            <div style={{ backgroundColor: "#fff", borderRadius: 18, padding: 22, boxShadow: "0 2px 12px rgba(0,0,0,.06)" }}>
              <h3 style={{ margin: "0 0 16px", fontSize: 16, fontWeight: "700", color: "#1f2937", display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ width: 28, height: 28, borderRadius: "50%", backgroundColor: "#fff7ed", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>💳</span>
                Card Payment
              </h3>
              <div onClick={() => setFlp(!flipped)}><CardVisual num={cardNum} name={cardName} exp={exp} cvv={cvv} flipped={flipped} /></div>
              <p style={{ textAlign: "center", fontSize: 10, color: "#d1d5db", marginBottom: 18 }}>Card ko tap karein flip ke liye</p>

              {cardErr && (
                <div style={{ backgroundColor: "#fef2f2", borderRadius: 10, padding: "10px 14px", marginBottom: 14, fontSize: 13, color: "#dc2626", fontWeight: "600", display: "flex", gap: 8, alignItems: "center" }}>
                  <span>❌</span>{cardErr}
                </div>
              )}

              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: "700", color: "#6b7280", marginBottom: 6, textTransform: "uppercase", letterSpacing: ".5px" }}>Card Number</label>
                  <div style={{ position: "relative" }}>
                    <input type="text" inputMode="numeric" placeholder="0000  0000  0000  0000" value={cardNum} onChange={(e) => setCN(fmtCard(e.target.value))} maxLength={19}
                      style={{ width: "100%", padding: "14px 60px 14px 16px", borderRadius: 12, border: "1.5px solid #e5e7eb", outline: "none", fontSize: 17, letterSpacing: "3px", fontFamily: "monospace", boxSizing: "border-box", transition: "border .2s" }}
                      onFocus={(e) => (e.target.style.borderColor = "#f97316")} onBlur={(e) => (e.target.style.borderColor = "#e5e7eb")} />
                    {card && <div style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", backgroundColor: card === "VISA" ? "#1a1a2e" : card === "MASTERCARD" ? "#c62828" : "#f97316", color: "#fff", padding: "3px 10px", borderRadius: 6, fontSize: 10, fontWeight: "800" }}>{card}</div>}
                  </div>
                </div>
                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: "700", color: "#6b7280", marginBottom: 6, textTransform: "uppercase", letterSpacing: ".5px" }}>Card Holder Name</label>
                  <input type="text" placeholder="AIMAN RAO" value={cardName} onChange={(e) => setCNm(e.target.value.toUpperCase())}
                    style={{ width: "100%", padding: "14px 16px", borderRadius: 12, border: "1.5px solid #e5e7eb", outline: "none", fontSize: 15, textTransform: "uppercase", letterSpacing: "1px", boxSizing: "border-box" }}
                    onFocus={(e) => (e.target.style.borderColor = "#f97316")} onBlur={(e) => (e.target.style.borderColor = "#e5e7eb")} />
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <div>
                    <label style={{ display: "block", fontSize: 12, fontWeight: "700", color: "#6b7280", marginBottom: 6, textTransform: "uppercase", letterSpacing: ".5px" }}>Expiry Date</label>
                    <input type="text" inputMode="numeric" placeholder="MM / YY" value={exp} onChange={(e) => setExp(fmtExpiry(e.target.value))} maxLength={5}
                      style={{ width: "100%", padding: "14px 16px", borderRadius: 12, border: "1.5px solid #e5e7eb", outline: "none", fontSize: 17, letterSpacing: "3px", fontFamily: "monospace", boxSizing: "border-box" }}
                      onFocus={(e) => (e.target.style.borderColor = "#f97316")} onBlur={(e) => (e.target.style.borderColor = "#e5e7eb")} />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: 12, fontWeight: "700", color: "#6b7280", marginBottom: 6, textTransform: "uppercase", letterSpacing: ".5px" }}>CVV / CVC</label>
                    <input type="password" inputMode="numeric" placeholder="• • •" value={cvv} onChange={(e) => setCvv(e.target.value.replace(/\D/g, "").slice(0, 4))} maxLength={4}
                      style={{ width: "100%", padding: "14px 16px", borderRadius: 12, border: "1.5px solid #e5e7eb", outline: "none", fontSize: 22, letterSpacing: "6px", boxSizing: "border-box" }}
                      onFocus={(e) => { e.target.style.borderColor = "#f97316"; setFlp(true); }}
                      onBlur={(e) => { e.target.style.borderColor = "#e5e7eb"; setFlp(false); }} />
                  </div>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 14, padding: "10px 14px", backgroundColor: "#f0fdf4", borderRadius: 10 }}>
                <span style={{ fontSize: 18 }}>🔒</span>
                <p style={{ margin: 0, fontSize: 12, color: "#065f46", fontWeight: "500" }}>Aapki payment info 256-bit SSL encryption se protected hai.</p>
              </div>
            </div>

            <button onClick={submit} disabled={sub2}
              style={{ width: "100%", padding: 18, backgroundColor: "#f97316", color: "#fff", border: "none", borderRadius: 16, fontSize: 18, fontWeight: "bold", cursor: sub2 ? "not-allowed" : "pointer", boxShadow: "0 8px 24px rgba(249,115,22,.45)", letterSpacing: ".3px", display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}>
              {sub2 ? "⏳ Processing..." : <>🔒 Confirm & Pay — Rs. {total.toLocaleString()}</>}
            </button>
            <p style={{ textAlign: "center", fontSize: 11, color: "#d1d5db", marginTop: 4 }}>Email OTP se payment verify hogi</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default BookingScreen;