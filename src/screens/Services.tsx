import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase/firebase";
import { Link } from "react-router-dom";

interface Service {
  id: string;
  name: string;
  description: string;
  image: string;
  price?: number;
  subservice?: any[];
  subService?: any[];
}

// ── fallback image by name ──
const getServiceImage = (name: string, existingImage?: string): string => {
  if (existingImage && existingImage.startsWith("http")) return existingImage;
  const n = (name || "").toLowerCase();
  if (n.includes("bridal") || n.includes("bride"))
    return "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=800&q=80";
  if (n.includes("makeup") || n.includes("mackup") || n.includes("makup"))
    return "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=800&q=80";
  if (n.includes("facial"))
    return "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=800&q=80";
  if (n.includes("hair") && n.includes("col"))
    return "https://images.unsplash.com/photo-1522337660859-02fbefca4702?w=800&q=80";
  if (n.includes("hair"))
    return "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=800&q=80";
  if (n.includes("nail") || n.includes("mani") || n.includes("pedi"))
    return "https://images.unsplash.com/photo-1604654894610-df63bc536371?w=800&q=80";
  if (n.includes("wax"))
    return "https://images.unsplash.com/photo-1552693673-1bf958298935?w=800&q=80";
  if (n.includes("thread"))
    return "https://images.unsplash.com/photo-1588117305388-c26012077d5d?w=800&q=80";
  if (n.includes("massage"))
    return "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=800&q=80";
  if (n.includes("keratin"))
    return "https://img.freepik.com/free-photo/beautiful-hair-process-keratin-treatment_23-2149332441.jpg?w=800";
  if (n.includes("mehndi") || n.includes("henna"))
    return "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=800&q=80";
  return "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=800&q=80";
};

// ✅ Sirf yeh 6 services allowed hain
const ALLOWED_SERVICES = ["makeup", "mackup", "nail", "waxing", "facial", "massage", "hair"];

const isAllowed = (name: string): boolean => {
  const n = (name || "").toLowerCase();
  return ALLOWED_SERVICES.some(allowed => n.includes(allowed));
};

// ✅ Fixed display order
const SERVICE_ORDER = ["mackup", "makeup", "nail", "waxing", "facial", "massage", "hair"];
const getSortOrder = (name: string): number => {
  const n = (name || "").toLowerCase();
  const idx = SERVICE_ORDER.findIndex(s => n.includes(s));
  return idx === -1 ? 99 : idx;
};

export default function Services() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    getDocs(collection(db, "Service"))
      .then(snap => {
        const all = snap.docs.map(d => ({ id: d.id, ...d.data() } as Service));
        // ✅ Sirf allowed 6 services filter karo
        const filtered = all
          .filter(s => isAllowed(s.name))
          .sort((a, b) => getSortOrder(a.name) - getSortOrder(b.name));
        setServices(filtered);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  // ── exactly GitHub styles ──
  const styles: Record<string, React.CSSProperties> = {
    container:   { maxWidth: "1000px", margin: "40px auto", padding: "0 20px", fontFamily: "Arial, sans-serif" },
    header:      { textAlign: "center", marginBottom: "40px" },
    mainHeader:  { fontSize: "32px", color: "#f97316", fontWeight: 700, marginBottom: "10px" },
    subText:     { color: "#666", lineHeight: "1.6", maxWidth: "600px", margin: "10px auto", fontSize: "16px" },
    grid:        { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "30px", marginTop: "20px" },
    card:        { position: "relative", display: "flex", flexDirection: "column", alignItems: "center", marginBottom: "30px" },
    imageBox:    { width: "100%", height: "250px", borderRadius: "15px", overflow: "hidden" },
    img:         { width: "100%", height: "100%", objectFit: "cover", transition: "transform 0.3s" },
    contentBox:  { width: "85%", backgroundColor: "#ffffff", marginTop: "-60px", padding: "25px 15px", textAlign: "center", boxShadow: "0 10px 25px rgba(0,0,0,0.1)", borderRadius: "12px", zIndex: 2, border: "1px solid #eee" },
    serviceTitle:{ color: "#333", fontSize: "20px", marginBottom: "10px", fontWeight: 600 },
    description: { color: "#7f8c8d", fontSize: "14px", marginBottom: "20px", minHeight: "50px" },
    button:      { backgroundColor: "#333", color: "#fff", padding: "10px 25px", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "bold" },
    loader:      { textAlign: "center", padding: "50px", color: "#f97316", fontSize: "18px" },
  };

  return (
    <div style={styles.container}>
      {/* Header — exactly GitHub wala */}
      <div style={styles.header}>
        <h1 style={styles.mainHeader}>Female Services</h1>
        <p style={styles.subText}>
          What's your mood today? Pick a service and get relaxed.{" "}
          Your feedback helps us continue to work better for you.
        </p>
      </div>

      {loading ? (
        <div style={styles.loader}>Loading services...</div>
      ) : services.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px" }}>
          <p style={{ color: "#999", fontSize: "18px" }}>No services found.</p>
          <p style={{ color: "#bbb", fontSize: "14px", marginTop: "8px" }}>Admin panel se services add karein.</p>
        </div>
      ) : (
        <div style={styles.grid}>
          {services.map(s => {
            const img = getServiceImage(s.name, s.image);
            return (
              <div key={s.id} style={styles.card}>
                {/* Image box */}
                <div style={styles.imageBox}>
                  <img
                    src={img}
                    alt={s.name}
                    style={styles.img}
                    onMouseEnter={e => (e.currentTarget.style.transform = "scale(1.05)")}
                    onMouseLeave={e => (e.currentTarget.style.transform = "scale(1)")}
                  />
                </div>

                {/* Overlapping white content box — exact GitHub style */}
                <div style={styles.contentBox}>
                  <h3 style={styles.serviceTitle}>{s.name}</h3>
                  <p style={styles.description}>
                    {s.description || "Professional salon services tailored for you at your doorstep."}
                  </p>
                  <Link to={`/service-details/${s.id}`} style={{ textDecoration: "none" }}>
                    <button
                      className="more-info-btn"
                      style={styles.button}
                    >
                      More Info
                    </button>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* hover effect — exact GitHub wala */}
      <style>{`
        .more-info-btn:hover {
          background-color: #f97316 !important;
          transform: scale(1.05);
          transition: all 0.2s;
        }
      `}</style>
    </div>
  );
}
