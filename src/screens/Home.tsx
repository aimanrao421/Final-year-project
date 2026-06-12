import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

const theme = { orange: "#FF6B35", dark: "#2C3E50", peach: "#fbc9b4", lightBg: "#fdf8f5" };

const heroImages = [
  "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=1920",
  "https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?w=1920",
  "https://images.unsplash.com/photo-1633681926022-84c23e8cb2d6?w=1920",
];

const homeStories = [
  { id: 1, title: "What to Expect During Your First Keratin Treatment", img: "https://paddiehairandmore.com/wp-content/uploads/2025/05/hwcw6swzmtlyeuzchxdu-2048x1080.webp" },
  { id: 2, title: "Hair Fall in Winter: Why It Happens and How to Stop It", img: "https://assets.unileversolutions.com/v1/135841603.jpg" },
  { id: 3, title: "What's The Difference Between BB and CC Cream?", img: "https://www.dailylifeforever52.in/cdn/shop/articles/CC-Cream.png?v=1721883818&width=1780" },
  { id: 4, title: "Best Hand and Foot Whitening Cream in Pakistan", img: "https://www.cosmicherbs.pk/cdn/shop/files/rn-image_picker_lib_temp_d2d0bb8a-312f-4c35-9808-a508d1dad577.png?v=1768056721&width=990" },
  { id: 5, title: "Best Sunscreen Cream for Oily Skin – 2026 Guide", img: "https://auragano.com/cdn/shop/articles/best_sunblock_for_face.png?v=1772139308&width=720" },
  { id: 6, title: "Cleanser vs Face Wash: What's the Real Difference?", img: "https://media.licdn.com/dms/image/v2/D4D12AQGtfKsyyLNV3A/article-cover_image-shrink_720_1280/B4DZXh9X1IGkAI-/0/1743252718021?e=2147483647&v=beta&t=M7XukZu56-Z12aMfMzDtg_ichiAPCNRZj40p6OJlMcU" },
];

const testimonials = [
  { name: "Fatima Malik",  text: "Parisa Salon is truly amazing! Well trained ladies, great service and so convenient! Two Thumbs Up!", stars: 5 },
  { name: "Ayesha Khan",   text: "Such great customer service, well trained staff and most of all amazing services! Highly recommended!", stars: 5 },
  { name: "Sana Butt",     text: "Super service specially for busy working moms. I never get time to go to a salon and this is very convenient!", stars: 5 },
  { name: "Zara Ahmed",    text: "I've been waiting for a service like this all my life! It's perfect for my hectic schedule and quality is amazing!", stars: 5 },
];

export default function Home() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    const t = setInterval(() => setCurrentSlide(p => (p + 1) % heroImages.length), 5000);
    return () => clearInterval(t);
  }, []);

  return (
    <div style={{ width: "100%", overflowX: "hidden", fontFamily: "Arial, sans-serif" }}>

      {/* ── 1. HERO SLIDER ── */}
      <div style={{ position: "relative", height: "85vh", overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center" }}>
        {heroImages.map((img, i) => (
          <img key={i} src={img} alt="Banner"
            style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", objectFit: "cover", transition: "opacity 1.5s ease-in-out", opacity: i === currentSlide ? 1 : 0, zIndex: -2 }}
          />
        ))}
        <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.42)", zIndex: -1 }} />

        <button onClick={() => setCurrentSlide(p => (p - 1 + heroImages.length) % heroImages.length)}
          style={{ position: "absolute", left: 20, top: "50%", transform: "translateY(-50%)", background: "rgba(0,0,0,0.3)", color: "#fff", border: "none", padding: "14px", cursor: "pointer", fontSize: 20, zIndex: 10, borderRadius: "50%" }}>
          &#10094;
        </button>
        <button onClick={() => setCurrentSlide(p => (p + 1) % heroImages.length)}
          style={{ position: "absolute", right: 20, top: "50%", transform: "translateY(-50%)", background: "rgba(0,0,0,0.3)", color: "#fff", border: "none", padding: "14px", cursor: "pointer", fontSize: 20, zIndex: 10, borderRadius: "50%" }}>
          &#10095;
        </button>

        <div style={{ textAlign: "center", color: "#fff", zIndex: 1, maxWidth: 800, padding: "0 20px" }}>
          <p style={{ fontSize: 14, letterSpacing: "3px", textTransform: "uppercase", color: "rgba(255,255,255,.8)", marginBottom: 12 }}>Pakistan's No. 1 Beauty Services</p>
          <h1 style={{ fontSize: "clamp(28px,5vw,52px)", fontWeight: "bold", marginBottom: 30, fontFamily: "'Georgia', serif", lineHeight: 1.2 }}>
            Professional Beauty Services<br />at Your Doorstep
          </h1>
          <Link to="/services" style={{ padding: "16px 38px", background: theme.orange, color: "#fff", border: "none", fontSize: 16, cursor: "pointer", textTransform: "uppercase", fontWeight: 700, textDecoration: "none", borderRadius: 6, display: "inline-block" }}>
            Book Appointment
          </Link>
        </div>

        <div style={{ position: "absolute", bottom: 28, display: "flex", gap: 10, zIndex: 10 }}>
          {heroImages.map((_, i) => (
            <button key={i} onClick={() => setCurrentSlide(i)}
              style={{ width: 12, height: 12, borderRadius: "50%", border: "none", cursor: "pointer", background: i === currentSlide ? theme.orange : "rgba(255,255,255,0.5)" }} />
          ))}
        </div>
      </div>

      {/* ── 2. INTRO ── */}
      <div style={{ padding: "80px 20px", textAlign: "center", maxWidth: 1000, margin: "0 auto" }}>
        <h2 style={{ fontSize: 34, color: theme.orange, fontWeight: "bold", marginBottom: 20 }}>
          Professional Beauty Services at Home & Salon
        </h2>
        <p style={{ fontSize: 18, color: "#666", lineHeight: 1.8 }}>
          The ultimate in comfortable, convenient, and professional beauty salon services at home.
          <strong> Parisa Salon</strong> is a web-based platform providing women with high quality,
          hygienic, and timely beauty services — right at your doorstep.
        </p>
      </div>

      {/* ── 3. HOW IT WORKS ── */}
      <div style={{ padding: "60px 20px", backgroundColor: "#fff", textAlign: "center" }}>
        <h2 style={{ fontSize: 38, color: theme.orange, marginBottom: 50, fontFamily: "'Georgia', serif" }}>How It Works</h2>
        <div style={{ display: "flex", justifyContent: "center", gap: 28, flexWrap: "wrap", maxWidth: 1200, margin: "0 auto" }}>
          {[
            { num: "01", title: "Browse & Select", desc: "Explore our range of beauty services and pick what you need.", img: "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=400" },
            { num: "02", title: "Book Appointment", desc: "Choose your preferred date, time and location with ease.", img: "https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?w=400" },
            { num: "03", title: "Expert Arrives", desc: "Our professionals arrive at your doorstep with all equipment.", img: "https://images.unsplash.com/photo-1633681926022-84c23e8cb2d6?w=400" },
          ].map((item, i) => (
            <div key={i} style={{ flex: "1 1 320px", maxWidth: 400, height: 530, border: "1px solid #f0f0f0", borderRadius: 12, backgroundColor: "#fff", display: "flex", flexDirection: "column", overflow: "hidden", boxShadow: "0 8px 25px rgba(0,0,0,0.06)" }}>
              <div style={{ height: 320, position: "relative", overflow: "hidden" }}>
                <img src={item.img} alt={item.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                <div style={{ position: "absolute", bottom: 0, left: 0, backgroundColor: theme.peach, color: "#333", padding: "14px 28px", fontSize: 28, fontWeight: "bold" }}>
                  {item.num}
                </div>
              </div>
              <div style={{ padding: "28px 20px", textAlign: "center" }}>
                <h3 style={{ fontSize: 22, color: theme.dark, fontWeight: 600, fontFamily: "'Georgia', serif", marginBottom: 10 }}>{item.title}</h3>
                <p style={{ fontSize: 15, color: "#888", lineHeight: 1.6 }}>{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── 4. TESTIMONIALS ── */}
      <div style={{ padding: "60px 20px", backgroundColor: theme.lightBg, textAlign: "center" }}>
        <h2 style={{ fontSize: 32, color: theme.orange, marginBottom: 40, fontFamily: "'Georgia', serif" }}>
          What People Say About Parisa Salon
        </h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 20, maxWidth: 1100, margin: "0 auto" }}>
          {testimonials.map((t, i) => (
            <div key={i} style={{ backgroundColor: "#fff", borderRadius: 14, padding: "24px 20px", boxShadow: "0 4px 15px rgba(0,0,0,0.06)", textAlign: "left" }}>
              <div style={{ color: theme.orange, fontSize: 20, marginBottom: 12 }}>{"★".repeat(t.stars)}</div>
              <p style={{ color: "#555", fontSize: 14, lineHeight: 1.7, fontStyle: "italic", marginBottom: 16 }}>"{t.text}"</p>
              <p style={{ fontWeight: "bold", color: theme.dark, margin: 0, fontSize: 14 }}>— {t.name}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── 5. STORIES ── */}
      <div style={{ padding: "60px 20px", textAlign: "center", backgroundColor: "#fff" }}>
        <h2 style={{ fontSize: 32, color: theme.orange, marginBottom: 36, fontFamily: "'Georgia', serif" }}>Latest Stories</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))", gap: 24, maxWidth: 1200, margin: "0 auto 32px" }}>
          {homeStories.map(s => (
            <Link to="/stories" key={s.id} style={{ textDecoration: "none", textAlign: "left", backgroundColor: "#fff", borderRadius: 10, overflow: "hidden", boxShadow: "0 4px 12px rgba(0,0,0,0.05)" }}>
              <img src={s.img} alt={s.title} style={{ width: "100%", height: 220, objectFit: "cover" }} />
              <p style={{ padding: "14px 16px", fontSize: 15, fontWeight: 600, color: "#333", lineHeight: 1.4, margin: 0 }}>{s.title}</p>
            </Link>
          ))}
        </div>
        <Link to="/stories" style={{ padding: "13px 40px", backgroundColor: theme.orange, color: "#fff", textDecoration: "none", borderRadius: 5, fontWeight: "bold", display: "inline-block" }}>
          More Stories
        </Link>
      </div>

      {/* ── 6. CTA BANNER ── */}
      <div style={{ background: `linear-gradient(135deg, ${theme.dark}, #1a1a2e)`, padding: "60px 20px", textAlign: "center", color: "#fff" }}>
        <h2 style={{ fontSize: 32, marginBottom: 14, fontFamily: "'Georgia', serif" }}>Ready to Get Started?</h2>
        <p style={{ color: "rgba(255,255,255,.7)", fontSize: 16, marginBottom: 28 }}>
          Book your first appointment and experience luxury at your doorstep!
        </p>
        <button onClick={() => navigate("/services")}
          style={{ padding: "16px 42px", backgroundColor: theme.orange, color: "#fff", border: "none", borderRadius: 6, fontSize: 16, fontWeight: "bold", cursor: "pointer", boxShadow: "0 6px 20px rgba(255,107,53,.5)" }}>
          Book Now
        </button>
      </div>
    </div>
  );
}
