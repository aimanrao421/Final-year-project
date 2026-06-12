import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase/firebase";
import { Link } from "react-router-dom";

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalUsers: 0, totalBookings: 0, pendingBookings: 0,
    confirmedBookings: 0, completedBookings: 0, cancelledBookings: 0,
    totalRevenue: 0, pendingPayments: 0, totalServices: 0,
    totalProducts: 0, totalMessages: 0, totalRatings: 0,
    avgRating: 0,
  });
  const [topServices, setTopServices]   = useState<{ name: string; count: number; revenue: number }[]>([]);
  const [topProducts, setTopProducts]   = useState<{ name: string; count: number }[]>([]);
  const [recentBookings, setRecentBookings] = useState<any[]>([]);
  const [loading, setLoading]           = useState(true);

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    try {
      // Bookings
      const bSnap = await getDocs(collection(db, "Bookings"));
      const bookings = bSnap.docs.map(d => ({ id: d.id, ...d.data() } as any));
      const pending   = bookings.filter(b => b.status === "Pending").length;
      const confirmed = bookings.filter(b => b.status === "Confirmed").length;
      const completed = bookings.filter(b => b.status === "Completed").length;
      const cancelled = bookings.filter(b => b.status === "Cancelled").length;
      const revenue   = bookings.filter(b => b.status === "Completed").reduce((s, b) => s + (b.totalPrice || 0), 0);
      const pendingPay= bookings.filter(b => b.paymentStatus?.includes("Pending") || b.paymentStatus?.includes("Advance")).length;

      // Top services by bookings
      const svcMap: Record<string, { count: number; revenue: number }> = {};
      bookings.forEach(b => {
        if (!b.serviceName) return;
        if (!svcMap[b.serviceName]) svcMap[b.serviceName] = { count: 0, revenue: 0 };
        svcMap[b.serviceName].count++;
        svcMap[b.serviceName].revenue += b.totalPrice || 0;
      });
      const topSvcs = Object.entries(svcMap)
        .map(([name, v]) => ({ name, ...v }))
        .sort((a, b) => b.count - a.count).slice(0, 5);

      // Recent bookings
      const recent = [...bookings]
        .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0))
        .slice(0, 5);

      // Users
      const uSnap = await getDocs(collection(db, "users"));
      // Services
      const svSnap = await getDocs(collection(db, "Service"));
      // Products
      const prSnap = await getDocs(collection(db, "Products"));
      // Messages
      const msgSnap = await getDocs(collection(db, "contactMessages"));
      // Ratings
      const rSnap = await getDocs(collection(db, "Ratings"));
      const ratings = rSnap.docs.map(d => d.data());
      const avgR = ratings.length > 0
        ? ratings.reduce((s, r) => s + (r.salonRating || 0), 0) / ratings.length
        : 0;

      // Top products from orders
      const ordSnap = await getDocs(collection(db, "orders"));
      const prodMap: Record<string, number> = {};
      ordSnap.docs.forEach(d => {
        const items = d.data().items || [];
        items.forEach((item: any) => {
          prodMap[item.name] = (prodMap[item.name] || 0) + (item.quantity || 1);
        });
      });
      const topProds = Object.entries(prodMap)
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count).slice(0, 5);

      setStats({
        totalUsers: uSnap.size, totalBookings: bookings.length,
        pendingBookings: pending, confirmedBookings: confirmed,
        completedBookings: completed, cancelledBookings: cancelled,
        totalRevenue: revenue, pendingPayments: pendingPay,
        totalServices: svSnap.size, totalProducts: prSnap.size,
        totalMessages: msgSnap.size, totalRatings: ratings.length,
        avgRating: Math.round(avgR * 10) / 10,
      });
      setTopServices(topSvcs);
      setTopProducts(topProds);
      setRecentBookings(recent);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  if (loading) return (
    <div style={{ display:"flex", alignItems:"center", justifyContent:"center", minHeight:"60vh" }}>
      <div style={{ textAlign:"center" }}>
        <div style={{ width:40,height:40,border:"4px solid #f97316",borderTop:"4px solid transparent",borderRadius:"50%",margin:"0 auto 12px",animation:"spin 1s linear infinite" }}/>
        <p style={{ color:"#888" }}>Dashboard load ho raha hai...</p>
        <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      </div>
    </div>
  );

  const statusColors: Record<string,string> = { Pending:"#f59e0b",Confirmed:"#3b82f6","In Progress":"#8b5cf6",Completed:"#10b981",Cancelled:"#ef4444" };

  const statCards = [
    { label:"Total Users",      value:stats.totalUsers,      icon:"👥", color:"#3b82f6", bg:"#eff6ff",  link:"/admin/users" },
    { label:"Total Bookings",   value:stats.totalBookings,   icon:"📅", color:"#f97316", bg:"#fff7ed",  link:"/admin/bookings" },
    { label:"Pending",          value:stats.pendingBookings, icon:"⏳", color:"#f59e0b", bg:"#fefce8",  link:"/admin/bookings" },
    { label:"Completed",        value:stats.completedBookings,icon:"✅",color:"#10b981", bg:"#f0fdf4",  link:"/admin/bookings" },
    { label:"Total Revenue",    value:`Rs.${stats.totalRevenue.toLocaleString()}`, icon:"💰", color:"#059669", bg:"#ecfdf5", link:"/admin/payment-approvals" },
    { label:"Pay Pending",      value:stats.pendingPayments, icon:"💳", color:"#dc2626", bg:"#fef2f2",  link:"/admin/payment-approvals" },
    { label:"Services",         value:stats.totalServices,   icon:"💇", color:"#7c3aed", bg:"#f5f3ff",  link:"/admin/services" },
    { label:"Products",         value:stats.totalProducts,   icon:"🧴", color:"#ec4899", bg:"#fdf2f8",  link:"/admin/products" },
    { label:"Messages",         value:stats.totalMessages,   icon:"✉️", color:"#0891b2", bg:"#f0f9ff",  link:"/admin/contacts" },
    { label:"Avg Rating",       value:`${stats.avgRating}⭐`, icon:"⭐", color:"#d97706", bg:"#fffbeb",  link:"/admin/bookings" },
  ];

  return (
    <div style={{ fontFamily:"Arial,sans-serif" }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16, flexWrap:"wrap", gap:10 }}>
        <div>
          <h1 style={{ fontSize:24, fontWeight:"bold", color:"#1f2937", margin:"0 0 3px" }}>📊 Dashboard</h1>
          <p style={{ margin:0, color:"#6b7280", fontSize:13 }}>Parisa Salon ka poora overview</p>
        </div>
        <button onClick={fetchAll} style={{ padding:"8px 16px", border:"1px solid #e5e7eb", borderRadius:8, cursor:"pointer", background:"#fff", fontSize:13, display:"flex", alignItems:"center", gap:6 }}>
          🔄 Refresh
        </button>
      </div>

      {/* Admin Info Bar */}
      <div style={{ backgroundColor:"#fff7ed", border:"1px solid #fed7aa", borderRadius:14, padding:"14px 20px", marginBottom:20, display:"flex", flexWrap:"wrap", alignItems:"center", justifyContent:"space-between", gap:14 }}>
        <div style={{ display:"flex", alignItems:"center", gap:12 }}>
          <div style={{ width:46, height:46, borderRadius:"50%", background:"linear-gradient(135deg,#f97316,#ea580c)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:22, flexShrink:0 }}>💄</div>
          <div>
            <p style={{ margin:0, fontWeight:"bold", fontSize:15, color:"#1f2937" }}>Parisa Salon</p>
            <p style={{ margin:"2px 0 0", fontSize:13, color:"#666" }}>✉️ aimanrao421@gmail.com</p>
          </div>
        </div>
        <div style={{ display:"flex", gap:10, flexWrap:"wrap", alignItems:"center" }}>
          <a href="tel:03208704437" style={{ display:"flex", alignItems:"center", gap:7, backgroundColor:"#fff", border:"1px solid #fed7aa", borderRadius:10, padding:"9px 16px", textDecoration:"none" }}>
            <span style={{ fontSize:16 }}>📞</span>
            <div>
              <p style={{ margin:0, fontSize:10, color:"#888" }}>Call / WhatsApp</p>
              <p style={{ margin:0, fontSize:14, fontWeight:"bold", color:"#f97316" }}>0320-8704437</p>
            </div>
          </a>
          <div style={{ display:"flex", alignItems:"center", gap:7, backgroundColor:"#fff", border:"1px solid #fed7aa", borderRadius:10, padding:"9px 16px" }}>
            <span style={{ fontSize:16 }}>💳</span>
            <div>
              <p style={{ margin:0, fontSize:10, color:"#888" }}>JazzCash / EasyPaisa</p>
              <p style={{ margin:0, fontSize:14, fontWeight:"bold", color:"#f97316" }}>0320-8704437</p>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(160px,1fr))", gap:12, marginBottom:24 }}>
        {statCards.map(c => (
          <Link key={c.label} to={c.link} style={{ textDecoration:"none" }}>
            <div style={{ backgroundColor:"#fff", borderRadius:14, padding:"16px 14px", boxShadow:"0 1px 6px rgba(0,0,0,.06)", border:`1px solid ${c.bg}`, transition:"all .2s", cursor:"pointer" }}
              onMouseEnter={e=>(e.currentTarget.style.transform="translateY(-2px)")}
              onMouseLeave={e=>(e.currentTarget.style.transform="translateY(0)")}>
              <div style={{ width:40,height:40, borderRadius:10, backgroundColor:c.bg, display:"flex", alignItems:"center", justifyContent:"center", fontSize:20, marginBottom:10 }}>{c.icon}</div>
              <p style={{ margin:"0 0 2px", fontSize:11, color:"#9ca3af", fontWeight:"600", textTransform:"uppercase", letterSpacing:".5px" }}>{c.label}</p>
              <p style={{ margin:0, fontSize:22, fontWeight:"bold", color:c.color }}>{c.value}</p>
            </div>
          </Link>
        ))}
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16, marginBottom:16 }}>

        {/* Booking Status Chart */}
        <div style={{ backgroundColor:"#fff", borderRadius:16, padding:20, boxShadow:"0 1px 6px rgba(0,0,0,.06)" }}>
          <h3 style={{ margin:"0 0 16px", fontSize:15, fontWeight:"700" }}>📅 Booking Status</h3>
          {[
            { label:"Pending",    val:stats.pendingBookings,   color:"#f59e0b" },
            { label:"Confirmed",  val:stats.confirmedBookings, color:"#3b82f6" },
            { label:"Completed",  val:stats.completedBookings, color:"#10b981" },
            { label:"Cancelled",  val:stats.cancelledBookings, color:"#ef4444" },
          ].map(item => (
            <div key={item.label} style={{ marginBottom:10 }}>
              <div style={{ display:"flex", justifyContent:"space-between", fontSize:13, marginBottom:4 }}>
                <span style={{ color:"#555" }}>{item.label}</span>
                <span style={{ fontWeight:"bold", color:item.color }}>{item.val}</span>
              </div>
              <div style={{ height:8, backgroundColor:"#f3f4f6", borderRadius:4 }}>
                <div style={{ height:8, borderRadius:4, backgroundColor:item.color, width:`${stats.totalBookings > 0 ? (item.val/stats.totalBookings*100) : 0}%`, transition:"width .6s" }} />
              </div>
            </div>
          ))}
        </div>

        {/* Top Services */}
        <div style={{ backgroundColor:"#fff", borderRadius:16, padding:20, boxShadow:"0 1px 6px rgba(0,0,0,.06)" }}>
          <h3 style={{ margin:"0 0 16px", fontSize:15, fontWeight:"700" }}>💇 Top Services (by Bookings)</h3>
          {topServices.length === 0
            ? <p style={{ color:"#9ca3af", fontSize:13 }}>Koi booking nahi abhi.</p>
            : topServices.map((s, i) => (
              <div key={s.name} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"8px 0", borderBottom:"1px solid #f9fafb" }}>
                <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                  <div style={{ width:24,height:24,borderRadius:"50%",backgroundColor:"#fff7ed",display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:"bold",color:"#f97316" }}>{i+1}</div>
                  <span style={{ fontSize:13, color:"#333" }}>{s.name}</span>
                </div>
                <div style={{ textAlign:"right" }}>
                  <p style={{ margin:0, fontSize:13, fontWeight:"bold", color:"#f97316" }}>{s.count} bookings</p>
                  <p style={{ margin:0, fontSize:11, color:"#9ca3af" }}>Rs. {s.revenue.toLocaleString()}</p>
                </div>
              </div>
            ))
          }
        </div>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>

        {/* Recent Bookings */}
        <div style={{ backgroundColor:"#fff", borderRadius:16, padding:20, boxShadow:"0 1px 6px rgba(0,0,0,.06)" }}>
          <div style={{ display:"flex", justifyContent:"space-between", marginBottom:16 }}>
            <h3 style={{ margin:0, fontSize:15, fontWeight:"700" }}>🕐 Recent Bookings</h3>
            <Link to="/admin/bookings" style={{ fontSize:12, color:"#f97316", textDecoration:"none", fontWeight:"bold" }}>Sab dekhein →</Link>
          </div>
          {recentBookings.length === 0
            ? <p style={{ color:"#9ca3af", fontSize:13 }}>Koi booking nahi.</p>
            : recentBookings.map(b => (
              <div key={b.id} style={{ padding:"10px 0", borderBottom:"1px solid #f9fafb", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                <div>
                  <p style={{ margin:"0 0 2px", fontSize:13, fontWeight:"600" }}>{b.userName || "—"}</p>
                  <p style={{ margin:0, fontSize:11, color:"#9ca3af" }}>{b.serviceName} • {b.bookingDate}</p>
                </div>
                <div style={{ textAlign:"right" }}>
                  <span style={{ display:"block", padding:"2px 8px", borderRadius:20, fontSize:10, fontWeight:"bold", backgroundColor:`${statusColors[b.status]||"#ddd"}18`, color:statusColors[b.status]||"#666" }}>
                    {b.status}
                  </span>
                  <p style={{ margin:"2px 0 0", fontSize:11, fontWeight:"bold", color:"#f97316" }}>Rs.{(b.totalPrice||0).toLocaleString()}</p>
                </div>
              </div>
            ))
          }
        </div>

        {/* Top Products */}
        <div style={{ backgroundColor:"#fff", borderRadius:16, padding:20, boxShadow:"0 1px 6px rgba(0,0,0,.06)" }}>
          <div style={{ display:"flex", justifyContent:"space-between", marginBottom:16 }}>
            <h3 style={{ margin:0, fontSize:15, fontWeight:"700" }}>🧴 Best Selling Products</h3>
            <Link to="/admin/products" style={{ fontSize:12, color:"#f97316", textDecoration:"none", fontWeight:"bold" }}>Manage →</Link>
          </div>
          {topProducts.length === 0
            ? <p style={{ color:"#9ca3af", fontSize:13 }}>Koi order nahi abhi.</p>
            : topProducts.map((p, i) => (
              <div key={p.name} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"8px 0", borderBottom:"1px solid #f9fafb" }}>
                <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                  <div style={{ width:24,height:24,borderRadius:"50%",backgroundColor:"#fdf2f8",display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:"bold",color:"#ec4899" }}>{i+1}</div>
                  <span style={{ fontSize:13, color:"#333" }}>{p.name}</span>
                </div>
                <span style={{ fontSize:13, fontWeight:"bold", color:"#ec4899" }}>{p.count} sold</span>
              </div>
            ))
          }

          {/* Quick actions */}
          <div style={{ marginTop:16, display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }}>
            <Link to="/admin/add-user" style={{ textDecoration:"none", backgroundColor:"#eff6ff", borderRadius:10, padding:"10px 12px", textAlign:"center", fontSize:12, fontWeight:"bold", color:"#3b82f6" }}>
              ➕ Add User
            </Link>
            <Link to="/admin/offers" style={{ textDecoration:"none", backgroundColor:"#fff7ed", borderRadius:10, padding:"10px 12px", textAlign:"center", fontSize:12, fontWeight:"bold", color:"#f97316" }}>
              🎉 Add Offer
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
