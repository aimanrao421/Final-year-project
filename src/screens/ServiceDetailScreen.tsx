import { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { auth, db } from "../firebase/firebase";
import { doc, getDoc } from "firebase/firestore";

/* ─── Static content ─── */
const serviceContent: Record<string, any> = {
  Mackup:    { title:"Makeup",          subtitle:"Sparkle and shine with our makeup line",           theory:"Want smokey or shimmery eye makeup? Our stylist works their magic with brushes to create the look that you desire!", theory2:"Your stylist will arrive at your home at the designated time. A comfortable chair next to a table with good lighting will be ideal.", image:"https://as1.ftcdn.net/v2/jpg/03/86/31/68/1000_F_386316827_qvzLMs3oKqpHiFou9WHIgDpe2boP8xwo.jpg", faqs:[{q:"Do I need to provide products?",a:"No, our artists bring all professional products, brushes, and tools."},{q:"Is the quality same as salon?",a:"Yes, our trained artists use high-quality brands."}] },
  Waxing:    { title:"Waxing",          subtitle:"Get smooth and silky skin!",                       theory:"Quick and professional waxing removes unwanted hair. The effects last between 3-4 weeks, depending on the rate of hair growth.", theory2:"For best results, gently exfoliate your skin a day or two before waxing. Avoid moisturizing on the day.", image:"https://media.istockphoto.com/id/2169711878/photo/asian-female-hair-removal-herself.jpg?s=1024x1024&w=is&k=20&c=cX__4dczSxopGjrdbOzfNWzYvZM3snvNx6pgBGp0w-8=", faqs:[{q:"Is waxing painful?",a:"We use professional techniques to minimize discomfort."},{q:"How long does waxing last?",a:"Results typically last 3-4 weeks."}] },
  Facial:    { title:"Facial",          subtitle:"Rejuvenate your skin with our organic facials",    theory:"Deep cleansing and organic masks for an instant glow. Our experts target acne, tan, and aging using premium kits tailored for your skin.", theory2:"Your professional will bring a steam machine and all necessary tools. Ensure a peaceful corner for a relaxing experience.", image:"https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?q=80&w=1200", faqs:[{q:"Which facial is best for me?",a:"Our expert will analyze your skin type and recommend the perfect kit."}] },
  Hair:      { title:"Hair Styling",    subtitle:"Your hair, your best accessory",                   theory:"From trendy haircuts to elegant updos, our hair experts are here to give you the perfect look for weddings or parties.", theory2:"We specialize in braids, curls, and sleek straight styles. We bring all high-end styling products with us.", image:"https://as2.ftcdn.net/v2/jpg/10/37/91/97/1000_F_1037919738_zJiR9aks5nJ39nRKRnIqL6XDbfk77IyI.jpg", faqs:[{q:"Do you provide hair accessories?",a:"We provide pins and sprays. For specific jewelry, please keep it ready."}] },
  Nails:     { title:"Nail Services",   subtitle:"Treat your hands and feet to luxury",              theory:"Luxurious Mani-Pedi and nail art services at your doorstep. We clean, shape, and polish your nails to perfection.", theory2:"Our technicians bring sterilized tools and a wide range of gel colors. Just relax and let us pamper your hands and feet.", image:"https://media.istockphoto.com/id/1140436562/photo/spa-treatment-and-product-for-female-feet-and-foot-spa-foot-bath-in-bowl-with-tropical.jpg?s=1024x1024&w=is&k=20&c=93QUu0sy09bHfOnE9PR1xXs94p1Le6t7bCbQ51vEfNw=", faqs:[{q:"Are tools sterilized?",a:"Yes, we use medical-grade sterilization for every tool and client."}] },
  Massage:   { title:"Massage",         subtitle:"De-stress and relax with professional therapy",    theory:"Professional massage therapies using aromatic oils to soothe sore muscles and calm your mind right in your comfort zone.", theory2:"Our trained therapists bring everything needed for a spa-like experience. Please drink plenty of water after your session.", image:"https://media.istockphoto.com/id/1480533125/photo/asian-woman-has-thai-massage-of-neck-stretching-for-treat-painful-from-office-syndrome.jpg?s=1024x1024&w=is&k=20&c=87cVi4sj-rk85wlseoYqrccpQJembKjM73nJnKwBe90=", faqs:[{q:"What should I prepare?",a:"Just a quiet room and a place for the therapist to set up her oils."}] },
  Threading: { title:"Threading",       subtitle:"Clean, defined features at your doorstep",        theory:"Professional eyebrow and facial threading for perfectly shaped, clean features.", theory2:"High-quality thread and techniques for minimal discomfort and maximum precision.", image:"https://images.unsplash.com/photo-1588117305388-c26012077d5d?w=800", faqs:[{q:"How long does it last?",a:"Results last 2-4 weeks depending on hair growth."}] },
  Bridal:    { title:"Bridal Makeup",   subtitle:"Look stunning on your special day",               theory:"Complete bridal makeup package including hair styling, dressing assistance and full glam look at your home.", theory2:"Our bridal experts arrive at your home well in advance to ensure you look perfect on your big day.", image:"https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=800", faqs:[{q:"How early should I book?",a:"We recommend booking at least 2 weeks in advance for bridal services."}] },
};

const getContent = (name: string) => {
  if (!name) return serviceContent["Mackup"];
  const l = name.toLowerCase();
  const key = Object.keys(serviceContent).find(k => l.includes(k.toLowerCase()) || k.toLowerCase().includes(l));
  return key ? serviceContent[key] : { title: name, subtitle: "Professional home service", theory: "Our professional arrives with all equipment needed.", theory2: "Relax while we bring salon-quality service to your doorstep.", image: "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=800", faqs: [] };
};

/* ─── Parse subservices from Firebase ─── */
const parseSubServices = (service: any): { name: string; price: string | number }[] => {
  const rawSubs = service?.subservice || service?.subService || service?.SubService || [];
  if (!Array.isArray(rawSubs) || rawSubs.length === 0) return [];
  return rawSubs.map((item: any) => {
    const price = item.Price || item.price || "—";
    if (typeof item === "string") {
      const m = item.match(/title:\s*([^,]+)/i), p = item.match(/price:\s*(\d+)/i);
      return { name: m?.[1]?.trim() || item, price: p ? p[1] : "—" };
    }
    const nameKey = Object.keys(item).find(k => k.toLowerCase() !== "price");
    if (nameKey) {
      const v = item[nameKey];
      return { name: (typeof v === "string" && isNaN(Number(v)) && v.trim()) ? v.trim() : nameKey.trim(), price };
    }
    return { name: "Service", price };
  });
};

export default function ServiceDetailScreen() {
  const { id }   = useParams();
  const navigate = useNavigate();
  const [service,    setService]    = useState<any>(null);
  const [loading,    setLoading]    = useState(true);
  const [isClicked,  setIsClicked]  = useState(false);

  useEffect(() => {
    getDoc(doc(db, "Service", id || ""))
      .then(s => { if (s.exists()) setService({ id: s.id, ...s.data() }); })
      .finally(() => setLoading(false));
  }, [id]);

  // WhatsApp ke bajaye direct dynamic Booking page par navigate karne ka handler
  const handleBookingRedirect = () => {
    if (!auth.currentUser) {
      alert("Oops! Appointment book karne ke liye pehle login karna zaroori hai!");
      navigate("/login"); 
      return;
    }
    // URL me dynamic id bhej rahe hain jo BookingScreen ka useEffect uthayega
    navigate(`/booking/${id}`); 
  };

  if (loading) return <div style={{ textAlign: "center", padding: "80px", color: "#f97316", fontSize: 18, fontFamily: "Arial" }}>Loading...</div>;
  if (!service) return (
    <div style={{ textAlign: "center", padding: "80px", fontFamily: "Arial" }}>
      <p style={{ color: "#999", fontSize: 18 }}>Service not found.</p>
      <Link to="/services" style={{ color: "#f97316", fontWeight: "bold" }}>← Back to Services</Link>
    </div>
  );

  const content     = getContent(service.name);
  const subServices = parseSubServices(service);

  return (
    <div style={{ maxWidth: "950px", margin: "0 auto", padding: "30px 20px", fontFamily: "Arial, sans-serif" }}>

      {/* Header */}
      <div style={{ textAlign: "center", backgroundColor: "#fff9f5", padding: "35px 20px", borderRadius: 12, marginBottom: 30, border: "1px solid #ffe5d0" }}>
        <h1 style={{ fontSize: 34, color: "#333", fontWeight: "bold", marginBottom: 8 }}>{content.title}</h1>
        <h2 style={{ fontSize: 17, color: "#f97316", fontWeight: "normal", margin: 0 }}>{content.subtitle}</h2>
      </div>

      {/* Description */}
      <p style={{ fontSize: 16, color: "#555", lineHeight: 1.8, marginBottom: 14 }}>{content.theory}</p>
      <p style={{ fontSize: 16, color: "#555", lineHeight: 1.8, marginBottom: 25 }}>{content.theory2}</p>

      {/* Main Image */}
      <div style={{ borderRadius: 12, overflow: "hidden", marginBottom: 35, boxShadow: "0 8px 25px rgba(0,0,0,0.1)" }}>
        <img src={service.image || content.image} alt={service.name} style={{ width: "100%", height: 380, objectFit: "cover" }} />
      </div>

      {/* SubService Table */}
      {subServices.length > 0 ? (
        <div style={{ marginBottom: 35 }}>
          <h3 style={{ fontSize: 22, color: "#333", marginBottom: 15, borderBottom: "2px solid #f97316", paddingBottom: 8 }}>
            💰 Service Rates
          </h3>
          <table style={{ width: "100%", borderCollapse: "collapse", borderRadius: 10, overflow: "hidden", boxShadow: "0 2px 10px rgba(0,0,0,0.07)" }}>
            <thead>
              <tr style={{ backgroundColor: "#f97316", color: "#fff" }}>
                <th style={{ padding: "14px 20px", textAlign: "left", fontSize: 15 }}>Service Type</th>
                <th style={{ padding: "14px 20px", textAlign: "right", fontSize: 15 }}>Price</th>
                <th style={{ padding: "14px 20px", textAlign: "center", fontSize: 15 }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {subServices.map((sub, i) => (
                <tr key={i} style={{ borderBottom: "1px solid #f0f0f0", backgroundColor: i % 2 === 0 ? "#fff" : "#fafafa" }}>
                  <td style={{ padding: "13px 20px", fontSize: 15, color: "#333" }}>✦ {sub.name}</td>
                  <td style={{ padding: "13px 20px", fontSize: 15, color: "#f97316", fontWeight: "bold", textAlign: "right" }}>
                    Rs. {sub.price}
                  </td>
                  <td style={{ padding: "13px 20px", textAlign: "center" }}>
                    <button
                      onClick={handleBookingRedirect}
                      style={{ backgroundColor: "#f97316", color: "#fff", border: "none", padding: "8px 18px", borderRadius: 7, cursor: "pointer", fontSize: 13, fontWeight: "bold" }}
                      onMouseEnter={e => (e.currentTarget.style.backgroundColor = "#ea580c")}
                      onMouseLeave={e => (e.currentTarget.style.backgroundColor = "#f97316")}
                    >
                      Book Now
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : service.price ? (
        <div style={{ backgroundColor: "#fff7ed", border: "2px solid #f97316", borderRadius: 12, padding: 20, marginBottom: 30, textAlign: "center" }}>
          <p style={{ fontSize: 15, color: "#666", margin: "0 0 5px" }}>Starting Price</p>
          <p style={{ fontSize: 36, fontWeight: "bold", color: "#f97316", margin: "0 0 5px" }}>Rs. {service.price}</p>
          {service.duration && <p style={{ color: "#888", fontSize: 14, margin: 0 }}>⏱ Duration: {service.duration}</p>}
        </div>
      ) : null}

      {/* Book Button */}
      <div style={{ textAlign: "center", marginBottom: 40 }}>
        <button
          onClick={handleBookingRedirect}
          onMouseDown={() => setIsClicked(true)}
          onMouseUp={() => setIsClicked(false)}
          onMouseLeave={() => setIsClicked(false)}
          style={{
            backgroundColor: isClicked ? "#f97316" : "#333",
            color: "#fff", padding: "16px 50px", border: "none",
            borderRadius: 8, fontSize: 18, fontWeight: "bold",
            cursor: "pointer", transform: isClicked ? "scale(0.97)" : "scale(1)",
            transition: "all 0.2s", boxShadow: "0 4px 15px rgba(0,0,0,0.2)"
          }}
        >
          🏠 Book Home Appointment Now
        </button>
      </div>

      {/* FAQs */}
      {content.faqs?.length > 0 && (
        <div style={{ marginBottom: 40 }}>
          <h2 style={{ fontSize: 24, color: "#333", marginBottom: 18, borderBottom: "2px solid #f97316", paddingBottom: 8 }}>❓ FAQs</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 15 }}>
            {content.faqs.map((f: any, i: number) => (
              <div key={i} style={{ backgroundColor: "#fff9f5", borderRadius: 10, padding: 18, border: "1px solid #ffe5d0" }}>
                <p style={{ fontWeight: "bold", color: "#f97316", marginBottom: 8, fontSize: 14 }}>Q: {f.q}</p>
                <p style={{ color: "#555", fontSize: 14, lineHeight: 1.6, margin: 0 }}>A: {f.a}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}