import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase/firebase";
import { useNavigate } from "react-router-dom";

interface Offer {
  id: string; title: string; description: string; code: string;
  discountType: string; discountValue: number; validUntil: string;
  image: string; color?: string;
}

export default function Offers() {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchOffers = async () => {
      try {
        const snap = await getDocs(collection(db, "Offers"));
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const fetchedOffers = snap.docs.map(d => ({ id: d.id, ...d.data() } as Offer));

        // 🔥 Sakht Filter: Expired offers (like Eid offer) ko nikal deta hai
        const validOffers = fetchedOffers.filter(o => {
          if (!o.validUntil) return true; // Agar date nahi di toh hamesha dikhao
          const expiryDate = new Date(o.validUntil);
          return expiryDate >= today; // Sirf aaj ya aane wali dates wali offers
        });

        setOffers(validOffers);
      } catch (e) { console.error(e); } 
      finally { setLoading(false); }
    };
    fetchOffers();
  }, []);

  if (loading) return <div style={{ textAlign: "center", padding: "80px", color: "#f97316" }}>Offers loading...</div>;

  return (
    <div style={{ fontFamily: "Arial, sans-serif", backgroundColor: "#fafafa", minHeight: "100vh" }}>
      <div style={{ background: "linear-gradient(135deg,#1a1a2e 0%,#16213e 60%,#0f3460 100%)", padding: "50px 20px", textAlign: "center" }}>
        <h1 style={{ color: "#fff", fontSize: "40px", fontWeight: "bold" }}>🎉 Special Offers</h1>
      </div>

      <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "40px 20px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px,1fr))", gap: "24px" }}>
          {offers.map((offer) => (
            <div key={offer.id} style={{ backgroundColor: "#fff", borderRadius: "20px", overflow: "hidden", boxShadow: "0 4px 20px rgba(0,0,0,.09)" }}>
              <div style={{ position: "relative", height: "200px" }}>
                <img src={offer.image} alt={offer.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                <div style={{ position: "absolute", top: 14, right: 14, backgroundColor: offer.color || "#f97316", color: "#fff", padding: "6px 14px", borderRadius: "20px", fontWeight: "bold" }}>
                   {offer.discountType === "percentage" ? `${offer.discountValue}% OFF` : `Rs.${offer.discountValue} OFF`}
                </div>
              </div>
              <div style={{ padding: "20px" }}>
                <h3 style={{ fontSize: "18px", fontWeight: "bold" }}>{offer.title}</h3>
                <p style={{ color: "#f97316", fontWeight: "bold", fontSize: "13px" }}>CODE: {offer.code}</p>
                <p style={{ color: "#6b7280", fontSize: "14px", marginBottom: "15px" }}>{offer.description}</p>
                <button 
                  onClick={() => navigate("/services", { // Yahan apni services page ka path dein
                    state: { 
                      appliedOffer: offer.title, promoCode: offer.code,
                      discountType: offer.discountType, discountValue: offer.discountValue
                    } 
                  })}
                  style={{ width: "100%", padding: "12px", backgroundColor: offer.color || "#f97316", color: "#fff", border: "none", borderRadius: "10px", fontWeight: "bold", cursor: "pointer" }}>
                  🏠 Abhi Book Karein
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}