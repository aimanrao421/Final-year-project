import { useEffect, useState, useCallback } from "react";
import {
  collection, getDocs, doc, updateDoc, deleteDoc,
  addDoc, setDoc, serverTimestamp,
} from "firebase/firestore";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { auth, db } from "../firebase/firebase";

// ─────────── Types ───────────
interface Booking { id:string; bookingRef?:string; userId:string; userName:string; userPhone:string; userEmail:string; userAddress:string; city:string; serviceName:string; subService?:string; serviceId?:string; totalPrice:number; bookingDate:string; bookingTime:string; status:string; paymentMethod:string; paymentStatus?:string; paymentScreenshot?:string; serviceType?:string; cardBrand?:string; cardLast4?:string; createdAt:any; }
interface User    { uid:string; displayName:string; email:string; role:string; phone?:string; status?:string; createdAt?:string; }
interface Product { id:string; name:string; price:string|number; image?:string; description?:string; stock?:number; }
interface Service { id:string; name:string; description?:string; price?:number; image?:string; }
interface Message { id:string; fullName:string; email:string; subject:string; message:string; issueType?:string; contactMethod?:string; timestamp?:any; }
interface Rating  { id:string; userId:string; serviceName:string; workerName?:string; workerRating:number; salonRating:number; comment?:string; createdAt?:any; }

// ─────────── Helpers ───────────
const statusColors: Record<string,{bg:string;color:string;border:string}> = {
  Pending:      {bg:"#fef9c3",color:"#854d0e",border:"#f59e0b"},
  Confirmed:    {bg:"#d1fae5",color:"#065f46",border:"#10b981"},
  "In Progress":{bg:"#ede9fe",color:"#4c1d95",border:"#8b5cf6"},
  Completed:    {bg:"#dcfce7",color:"#14532d",border:"#22c55e"},
  Cancelled:    {bg:"#fee2e2",color:"#7f1d1d",border:"#ef4444"},
};
const payIcon:Record<string,string> = {cod:"💵",jazzcash:"📱",easypaisa:"📱",bank:"🏦",card:"💳"};

const Stars = ({n}:{n:number}) => (
  <span style={{color:"#f59e0b",fontSize:14}}>{"★".repeat(n)}{"☆".repeat(5-n)}</span>
);

const sendNotif = async (userId:string,title:string,message:string,type:string) => {
  try { await addDoc(collection(db,"Notification"),{userId,title,message,type,read:false,createdAt:serverTimestamp()}); }
  catch{}
};

// ─────────── TABS ───────────
type Tab = "bookings"|"users"|"products"|"services"|"messages"|"ratings"|"payments";

const TABS: {key:Tab;label:string;icon:string}[] = [
  {key:"bookings", label:"Bookings",  icon:"📅"},
  {key:"payments", label:"Payments",  icon:"💰"},
  {key:"users",    label:"Users",     icon:"👥"},
  {key:"products", label:"Products",  icon:"🧴"},
  {key:"services", label:"Services",  icon:"💇"},
  {key:"messages", label:"Messages",  icon:"✉️"},
  {key:"ratings",  label:"Ratings",   icon:"⭐"},
];

export default function AdminPanel() {
  const [tab,      setTab]     = useState<Tab>("bookings");
  const [toast,    setToast]   = useState("");
  const [search,   setSearch]  = useState("");

  // Data
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [users,    setUsers]    = useState<User[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [ratings,  setRatings]  = useState<Rating[]>([]);

  // Selected
  const [selBooking, setSelBooking] = useState<Booking|null>(null);
  const [selMessage, setSelMessage] = useState<Message|null>(null);
  const [selUser,    setSelUser]    = useState<User|null>(null);

  // Booking status filter
  const [bFilter, setBFilter] = useState("all");

  // Workers list for assign


  // Add product form
  const [prodForm, setProdForm] = useState({name:"",price:"",description:"",stock:"",image:""});
  const [showProdForm, setShowProdForm] = useState(false);
  const [editProd, setEditProd] = useState<Product|null>(null);

  // Add user form
  const [userForm, setUserForm] = useState({name:"",email:"",password:"",role:"customer",phone:""});
  const [showUserForm, setShowUserForm] = useState(false);

  const showToast = (msg:string) => { setToast(msg); setTimeout(()=>setToast(""),4000); };

  // ─── Fetch ───
  const fetchData = useCallback(async () => {
    const [bSnap,uSnap,prSnap,svSnap,msgSnap,rSnap] = await Promise.all([
      getDocs(collection(db,"Bookings")),
      getDocs(collection(db,"users")),
      getDocs(collection(db,"Products")),
      getDocs(collection(db,"Service")),
      getDocs(collection(db,"contactMessages")),
      getDocs(collection(db,"Ratings")),
    ]);
    const bs = bSnap.docs.map(d=>({id:d.id,...d.data()} as Booking));
    bs.sort((a,b)=>(b.createdAt?.seconds||0)-(a.createdAt?.seconds||0));
    setBookings(bs);

    const us = uSnap.docs.map(d=>({uid:d.id,...d.data()} as User));
    setUsers(us);


    setProducts(prSnap.docs.map(d=>({id:d.id,...d.data()} as Product)));
    setServices(svSnap.docs.map(d=>({id:d.id,...d.data()} as Service)));
    setMessages(msgSnap.docs.map(d=>({id:d.id,...d.data()} as Message)));
    setRatings(rSnap.docs.map(d=>({id:d.id,...d.data()} as Rating)));
  },[]);

  useEffect(()=>{ fetchData(); },[fetchData]);

  // ─── Booking Actions ───
  const updateBookingStatus = async (b:Booking, status:string) => {
    await updateDoc(doc(db,"Bookings",b.id),{status});
    const msgs:Record<string,{title:string;msg:string}> = {
      Confirmed:{title:"✅ Booking Confirm!",msg:`Aapki booking confirm ho gayi!\n📋 ${b.serviceName}\n📅 ${b.bookingDate} ⏰ ${b.bookingTime}\n💰 Rs.${b.totalPrice?.toLocaleString()}`},
      Cancelled:{title:"❌ Booking Cancel",msg:`Booking cancel ho gayi.\n📋 ${b.serviceName}\nContact: 0320-8704437`},
      Completed:{title:"🎉 Service Complete!",msg:`Service complete!\n📋 ${b.serviceName}\n💰 Rs.${b.totalPrice?.toLocaleString()}\nShukriya! ⭐`},
    };
    if(msgs[status]&&b.userId) await sendNotif(b.userId,msgs[status].title,msgs[status].msg,status);
    showToast(`✅ Status "${status}" updated!`);
    fetchData();
    if(selBooking?.id===b.id) setSelBooking({...b,status});
  };

  const approvePayment = async (b:Booking) => {
    await updateDoc(doc(db,"Bookings",b.id),{paymentStatus:"Payment Approved ✅",status:"Confirmed"});
    if(b.userId) await sendNotif(b.userId,"✅ Payment Approved!",`Payment verify ho gayi!\n📋 ${b.serviceName}\n💰 Rs.${b.totalPrice?.toLocaleString()}\nBooking confirm hai.`,"PaymentApproved");
    showToast("✅ Payment approved! User ko notification bheji.");
    fetchData();
  };

  const rejectPayment = async (b:Booking) => {
    const reason = prompt("Rejection reason:","Screenshot unclear hai, dobara bhejein.") || "";
    await updateDoc(doc(db,"Bookings",b.id),{paymentStatus:"Payment Rejected ❌"});
    if(b.userId) await sendNotif(b.userId,"❌ Payment Reject",`Payment reject ho gayi.\nWajah: ${reason}\nContact: 0320-8704437`,"PaymentRejected");
    showToast("❌ Payment rejected.");
    fetchData();
  };

  // ─── User Actions ───
  const deleteUser = async (uid:string) => {
    if(!confirm("Is user ko delete karein?")) return;
    await deleteDoc(doc(db,"users",uid));
    showToast("User deleted.");
    fetchData();
  };



  const addUser = async (e:React.FormEvent) => {
    e.preventDefault();
    try {
      const cred = await createUserWithEmailAndPassword(auth,userForm.email,userForm.password);
      await updateProfile(cred.user,{displayName:userForm.name});
      await setDoc(doc(db,"users",cred.user.uid),{uid:cred.user.uid,email:userForm.email,displayName:userForm.name,role:userForm.role,phone:userForm.phone,approved:true,status:"active",createdAt:new Date().toISOString(),createdByAdmin:true});
      showToast(`✅ User "${userForm.name}" add kiya!`);
      setUserForm({name:"",email:"",password:"",role:"customer",phone:""});
      setShowUserForm(false);
      fetchData();
    } catch(err:any){ showToast("❌ "+err.message); }
  };

  // ─── Product Actions ───
  const saveProduct = async (e:React.FormEvent) => {
    e.preventDefault();
    const data = {name:prodForm.name,price:prodForm.price,description:prodForm.description,stock:Number(prodForm.stock)||0,image:prodForm.image};
    if(editProd) {
      await updateDoc(doc(db,"Products",editProd.id),data);
      showToast("Product updated!");
    } else {
      await addDoc(collection(db,"Products"),{...data,createdAt:serverTimestamp()});
      showToast("Product added!");
    }
    setProdForm({name:"",price:"",description:"",stock:"",image:""});
    setEditProd(null); setShowProdForm(false); fetchData();
  };

  const deleteProduct = async (id:string) => {
    if(!confirm("Delete karein?")) return;
    await deleteDoc(doc(db,"Products",id));
    showToast("Product deleted."); fetchData();
  };

  const deleteMessage = async (id:string) => {
    await deleteDoc(doc(db,"contactMessages",id));
    showToast("Message deleted."); fetchData();
    if(selMessage?.id===id) setSelMessage(null);
  };

  // ─── Filtered Data ───
  const filteredBookings = bookings.filter(b=>{
    const matchFilter = bFilter==="all" || b.status===bFilter;
    const matchSearch = !search || b.userName?.toLowerCase().includes(search.toLowerCase()) || b.serviceName?.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  const filteredUsers = users.filter(u =>
    !search || u.displayName?.toLowerCase().includes(search.toLowerCase()) || u.email?.toLowerCase().includes(search.toLowerCase())
  );

  const inp:React.CSSProperties = {width:"100%",padding:"10px 12px",borderRadius:8,border:"1px solid #e5e7eb",outline:"none",fontSize:13,boxSizing:"border-box",backgroundColor:"#fafafa"};

  // ─────────── RENDER ───────────
  return (
    <div style={{fontFamily:"Arial,sans-serif"}}>

      {/* Toast */}
      {toast && (
        <div style={{position:"fixed",top:20,right:20,zIndex:9999,backgroundColor:"#1f2937",color:"#fff",padding:"12px 20px",borderRadius:12,fontSize:13,fontWeight:"600",boxShadow:"0 8px 25px rgba(0,0,0,.3)",animation:"fadeIn .3s",maxWidth:320}}>
          {toast}
          <style>{`@keyframes fadeIn{from{opacity:0;transform:translateY(-10px)}to{opacity:1;transform:translateY(0)}}`}</style>
        </div>
      )}

      {/* Header */}
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20,flexWrap:"wrap",gap:10}}>
        <h1 style={{fontSize:22,fontWeight:"bold",color:"#1f2937",margin:0}}>⚙️ Admin Management Panel</h1>
        <div style={{display:"flex",gap:8}}>
          <input placeholder="🔍 Search..." value={search} onChange={e=>setSearch(e.target.value)}
            style={{...inp,width:200,padding:"8px 12px"}} />
          <button onClick={fetchData} style={{padding:"8px 14px",border:"1px solid #e5e7eb",borderRadius:8,cursor:"pointer",background:"#fff",fontSize:13}}>🔄</button>
        </div>
      </div>

      {/* Tabs */}
      <div style={{display:"flex",gap:6,marginBottom:20,overflowX:"auto",paddingBottom:4}}>
        {TABS.map(t=>(
          <button key={t.key} onClick={()=>{setTab(t.key);setSearch("");setSelBooking(null);setSelMessage(null);setSelUser(null);}}
            style={{padding:"9px 16px",border:"none",borderRadius:20,cursor:"pointer",fontWeight:"600",fontSize:13,whiteSpace:"nowrap",backgroundColor:tab===t.key?"#f97316":"#f3f4f6",color:tab===t.key?"#fff":"#555",boxShadow:tab===t.key?"0 2px 8px rgba(249,115,22,.4)":"none",transition:"all .2s"}}>
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {/* ══════════ BOOKINGS TAB ══════════ */}
      {tab==="bookings" && (
        <div>
          {/* Status filter */}
          <div style={{display:"flex",gap:6,marginBottom:16,flexWrap:"wrap"}}>
            {["all","Pending","Confirmed","In Progress","Completed","Cancelled"].map(f=>(
              <button key={f} onClick={()=>setBFilter(f)}
                style={{padding:"6px 14px",border:"none",borderRadius:20,cursor:"pointer",fontWeight:"600",fontSize:12,backgroundColor:bFilter===f?"#1f2937":"#f3f4f6",color:bFilter===f?"#fff":"#555"}}>
                {f==="all"?`All (${bookings.length})`:`${f} (${bookings.filter(b=>b.status===f).length})`}
              </button>
            ))}
          </div>

          <div style={{display:"flex",gap:16,flexWrap:"wrap",alignItems:"flex-start"}}>
            {/* Booking List */}
            <div style={{flex:1,minWidth:280}}>
              {filteredBookings.length===0
                ? <div style={{textAlign:"center",padding:40,backgroundColor:"#fff",borderRadius:12}}><p style={{color:"#9ca3af"}}>Koi booking nahi.</p></div>
                : filteredBookings.map(b=>{
                  const sc=statusColors[b.status]||{bg:"#f3f4f6",color:"#374151",border:"#ddd"};
                  return(
                  <div key={b.id} onClick={()=>setSelBooking(b)}
                    style={{backgroundColor:"#fff",borderRadius:12,padding:"13px 15px",marginBottom:8,boxShadow:"0 1px 5px rgba(0,0,0,.07)",cursor:"pointer",border:`2px solid ${selBooking?.id===b.id?"#f97316":"transparent"}`,borderLeft:`4px solid ${sc.border}`}}>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                      <div>
                        <p style={{margin:"0 0 2px",fontWeight:"bold",fontSize:14}}>{b.userName||"—"}</p>
                        <p style={{margin:"0 0 2px",fontSize:12,color:"#6b7280"}}>{b.serviceName}{b.subService&&b.subService!=="—"?` • ${b.subService}`:""}</p>
                        <p style={{margin:"0 0 4px",fontSize:11,color:"#9ca3af"}}>📅 {b.bookingDate} ⏰ {b.bookingTime}</p>
                         <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
                           <span style={{padding:"2px 8px",borderRadius:20,fontSize:10,fontWeight:"bold",backgroundColor:sc.bg,color:sc.color}}>{b.status}</span>
                           <span style={{fontSize:11,color:"#f97316",fontWeight:"bold"}}>Rs.{b.totalPrice?.toLocaleString()}</span>
                           {b.paymentScreenshot&&<span style={{fontSize:10,backgroundColor:"#dbeafe",color:"#1d4ed8",padding:"1px 7px",borderRadius:10,fontWeight:"bold"}}>📸 SS</span>}
                         </div>
                      </div>
                      <span style={{fontSize:18}}>{payIcon[b.paymentMethod]||"💳"}</span>
                    </div>
                  </div>
                )})
              }
            </div>

            {/* Booking Detail */}
            {selBooking&&(()=>{
              const sc=statusColors[selBooking.status]||{bg:"#f3f4f6",color:"#374151",border:"#ddd"};
              return(
              <div style={{flex:1.2,minWidth:300}}>
                <div style={{backgroundColor:"#fff",borderRadius:16,padding:20,boxShadow:"0 4px 15px rgba(0,0,0,.08)",position:"sticky",top:20}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
                    <div>
                      <h3 style={{margin:0,fontSize:16,fontWeight:"bold"}}>Booking Detail</h3>
                      {selBooking.bookingRef&&<p style={{margin:"2px 0 0",fontSize:11,color:"#f97316",fontWeight:"bold"}}>#{selBooking.bookingRef}</p>}
                    </div>
                    <button onClick={()=>setSelBooking(null)} style={{background:"none",border:"none",cursor:"pointer",fontSize:18,color:"#9ca3af"}}>✕</button>
                  </div>

                  {/* ✅ Customer Info */}
                  <div style={{backgroundColor:"#f9fafb",borderRadius:10,padding:"12px 14px",marginBottom:10}}>
                    <p style={{margin:"0 0 3px",fontWeight:"bold",fontSize:14}}>👤 {selBooking.userName}</p>
                    <p style={{margin:"0 0 2px",fontSize:13,color:"#555"}}>📞 <a href={`tel:${selBooking.userPhone}`} style={{color:"#f97316",fontWeight:"bold"}}>{selBooking.userPhone}</a></p>
                    <p style={{margin:"0 0 2px",fontSize:13,color:"#555"}}>✉️ {selBooking.userEmail}</p>
                    <p style={{margin:"0",fontSize:12,color:"#888"}}>📍 {selBooking.userAddress}{selBooking.city?`, ${selBooking.city}`:""}</p>
                    <p style={{margin:"4px 0 0",fontSize:12,fontWeight:"bold",color:selBooking.serviceType==="salon"?"#7c3aed":"#059669"}}>
                      {selBooking.serviceType==="salon"?"💇 Salon Visit":"🏠 Ghar Par Service"}
                    </p>
                  </div>

                  {/* ✅ Booking Info */}
                  <div style={{backgroundColor:"#fff7ed",borderRadius:10,padding:"12px 14px",marginBottom:10}}>
                    <p style={{margin:"0 0 3px",fontWeight:"bold",fontSize:13}}>💇 {selBooking.serviceName}{selBooking.subService&&selBooking.subService!=="—"?` • ${selBooking.subService}`:""}</p>
                    <p style={{margin:"0 0 2px",fontSize:12,color:"#555"}}>📅 {selBooking.bookingDate} ⏰ {selBooking.bookingTime}</p>
                    <p style={{margin:"0 0 3px",fontSize:14,fontWeight:"bold",color:"#f97316"}}>💰 Rs.{selBooking.totalPrice?.toLocaleString()}</p>
                    <div style={{display:"inline-flex",alignItems:"center",gap:5,padding:"3px 10px",borderRadius:20,backgroundColor:sc.bg,marginTop:4}}>
                      <span style={{fontSize:12,fontWeight:"bold",color:sc.color}}>{selBooking.status}</span>
                    </div>
                  </div>

                  {/* ✅ Payment */}
                  <div style={{backgroundColor:"#fef9c3",borderRadius:10,padding:"11px 14px",marginBottom:10}}>
                    <p style={{margin:"0 0 5px",fontWeight:"bold",fontSize:12,color:"#854d0e"}}>💳 Payment</p>
                    <p style={{margin:"0 0 2px",fontSize:13,color:"#555"}}>{payIcon[selBooking.paymentMethod]||"💳"} {selBooking.paymentMethod?.toUpperCase()}</p>
                    {selBooking.cardBrand&&<p style={{margin:"0 0 2px",fontSize:12,color:"#555"}}>{selBooking.cardBrand} ••••{selBooking.cardLast4}</p>}
                    <p style={{margin:"0",fontSize:12,fontWeight:"bold",color:selBooking.paymentStatus?.includes("Approved")?"#059669":selBooking.paymentStatus?.includes("Rejected")?"#dc2626":"#854d0e"}}>
                      {selBooking.paymentStatus||"Pending"}
                    </p>
                    {(selBooking.paymentStatus?.includes("Pending")||selBooking.paymentStatus?.includes("Advance"))&&(
                      <div style={{display:"flex",gap:6,marginTop:8}}>
                        <button onClick={()=>approvePayment(selBooking)} style={{flex:1,padding:"7px",backgroundColor:"#10b981",color:"#fff",border:"none",borderRadius:7,cursor:"pointer",fontWeight:"bold",fontSize:12}}>✅ Approve</button>
                        <button onClick={()=>rejectPayment(selBooking)} style={{flex:1,padding:"7px",backgroundColor:"#fee2e2",color:"#dc2626",border:"none",borderRadius:7,cursor:"pointer",fontWeight:"bold",fontSize:12}}>❌ Reject</button>
                      </div>
                    )}
                  </div>

                  {/* ✅ Payment Screenshot */}
                  {selBooking.paymentScreenshot && (
                    <div style={{backgroundColor:"#f0f9ff",border:"1px solid #bae6fd",borderRadius:10,padding:"12px 14px",marginBottom:10}}>
                      <p style={{margin:"0 0 8px",fontWeight:"bold",fontSize:12,color:"#0369a1"}}>📸 Payment Screenshot</p>
                      <img src={selBooking.paymentScreenshot} alt="Payment proof" style={{width:"100%",borderRadius:8,marginBottom:8,maxHeight:200,objectFit:"contain",backgroundColor:"#f9fafb"}} />
                      {(selBooking.paymentStatus?.includes("Pending")||selBooking.paymentStatus?.includes("Screenshot"))&&(
                        <div style={{display:"flex",gap:6}}>
                          <button onClick={()=>approvePayment(selBooking)} style={{flex:1,padding:"8px",backgroundColor:"#10b981",color:"#fff",border:"none",borderRadius:7,cursor:"pointer",fontWeight:"bold",fontSize:12}}>✅ Approve</button>
                          <button onClick={()=>rejectPayment(selBooking)} style={{flex:1,padding:"8px",backgroundColor:"#fee2e2",color:"#dc2626",border:"none",borderRadius:7,cursor:"pointer",fontWeight:"bold",fontSize:12}}>❌ Reject</button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* ✅ Status Buttons */}
                  <div style={{marginBottom:10}}>
                    <p style={{margin:"0 0 8px",fontWeight:"bold",fontSize:12}}>📋 Status Update:</p>
                    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:5}}>
                      {Object.entries(statusColors).map(([s,sc2])=>(
                        <button key={s} onClick={()=>updateBookingStatus(selBooking,s)}
                          style={{padding:"8px",border:"none",borderRadius:7,cursor:"pointer",fontSize:11,fontWeight:"bold",backgroundColor:selBooking.status===s?sc2.border:sc2.bg,color:selBooking.status===s?"#fff":sc2.color}}>
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )})()}
          </div>
        </div>
      )}

      {/* ══════════ PAYMENTS TAB ══════════ */}
      {tab==="payments" && (
        <div>
          <h2 style={{fontSize:16,fontWeight:"bold",marginBottom:16,color:"#1f2937"}}>💰 Payment Management</h2>
          {/* Summary */}
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(160px,1fr))",gap:12,marginBottom:20}}>
            {[
              {label:"Advance Pending",  val:bookings.filter(b=>b.paymentStatus?.includes("Advance")||b.paymentStatus?.includes("Pending")).length, color:"#f59e0b",icon:"⏳"},
              {label:"Payment Approved", val:bookings.filter(b=>b.paymentStatus?.includes("Approved")).length,  color:"#10b981",icon:"✅"},
              {label:"Payment Rejected", val:bookings.filter(b=>b.paymentStatus?.includes("Rejected")).length,  color:"#ef4444",icon:"❌"},
              {label:"Total Revenue",    val:`Rs.${bookings.filter(b=>b.status==="Completed").reduce((s,b)=>s+(b.totalPrice||0),0).toLocaleString()}`, color:"#059669",icon:"💰"},
            ].map(c=>(
              <div key={c.label} style={{backgroundColor:"#fff",borderRadius:12,padding:14,boxShadow:"0 1px 5px rgba(0,0,0,.06)"}}>
                <p style={{margin:"0 0 4px",fontSize:11,color:"#9ca3af",fontWeight:"600"}}>{c.icon} {c.label}</p>
                <p style={{margin:0,fontSize:20,fontWeight:"bold",color:c.color}}>{c.val}</p>
              </div>
            ))}
          </div>

          <div style={{display:"flex",flexDirection:"column",gap:8}}>
            {bookings.map(b=>{
              const isPending = b.paymentStatus?.includes("Pending")||b.paymentStatus?.includes("Advance");
              const isApproved = b.paymentStatus?.includes("Approved");
              const isRejected = b.paymentStatus?.includes("Rejected");
              return(
              <div key={b.id} style={{backgroundColor:"#fff",borderRadius:12,padding:"14px 16px",boxShadow:"0 1px 5px rgba(0,0,0,.06)",border:`1px solid ${isPending?"#fde68a":"#f0f0f0"}`,display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:12}}>
                <div>
                  <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:4}}>
                    <span style={{fontSize:18}}>{payIcon[b.paymentMethod]||"💳"}</span>
                    <p style={{margin:0,fontWeight:"bold",fontSize:14}}>{b.userName}</p>
                    {b.bookingRef&&<span style={{fontSize:11,color:"#f97316",fontWeight:"bold"}}>#{b.bookingRef}</span>}
                  </div>
                  <p style={{margin:"0 0 2px",fontSize:13,color:"#555"}}>{b.serviceName} • {b.bookingDate}</p>
                  <p style={{margin:"0 0 2px",fontSize:13,fontWeight:"bold",color:"#f97316"}}>Rs.{b.totalPrice?.toLocaleString()} • {b.paymentMethod?.toUpperCase()}</p>
                  {b.cardBrand&&<p style={{margin:0,fontSize:12,color:"#888"}}>{b.cardBrand} ••••{b.cardLast4}</p>}
                  <span style={{display:"inline-block",marginTop:4,padding:"2px 10px",borderRadius:20,fontSize:11,fontWeight:"bold",
                    backgroundColor:isApproved?"#d1fae5":isRejected?"#fee2e2":"#fef9c3",
                    color:isApproved?"#059669":isRejected?"#dc2626":"#854d0e"}}>
                    {b.paymentStatus||"Pending"}
                  </span>
                </div>
                {isPending&&(
                  <div style={{display:"flex",gap:8}}>
                    <button onClick={()=>approvePayment(b)} style={{padding:"9px 18px",backgroundColor:"#10b981",color:"#fff",border:"none",borderRadius:8,cursor:"pointer",fontWeight:"bold",fontSize:13}}>✅ Approve</button>
                    <button onClick={()=>rejectPayment(b)} style={{padding:"9px 18px",backgroundColor:"#fee2e2",color:"#dc2626",border:"none",borderRadius:8,cursor:"pointer",fontWeight:"bold",fontSize:13}}>❌ Reject</button>
                  </div>
                )}
              </div>
            )})}
          </div>
        </div>
      )}

      {/* ══════════ USERS TAB ══════════ */}
      {tab==="users" && (
        <div>
          <div style={{display:"flex",justifyContent:"space-between",marginBottom:16,flexWrap:"wrap",gap:10}}>
            <h2 style={{fontSize:16,fontWeight:"bold",margin:0,color:"#1f2937"}}>👥 Users ({filteredUsers.length})</h2>
            <button onClick={()=>setShowUserForm(!showUserForm)} style={{padding:"9px 18px",backgroundColor:"#f97316",color:"#fff",border:"none",borderRadius:8,cursor:"pointer",fontWeight:"600",fontSize:13}}>
              ➕ Add User
            </button>
          </div>

          {/* ✅ Add User Form — phone required, no role select */}
          {showUserForm && (
            <div style={{backgroundColor:"#fff",borderRadius:14,padding:20,marginBottom:16,boxShadow:"0 2px 8px rgba(0,0,0,.08)"}}>
              <h3 style={{margin:"0 0 14px",fontSize:14,fontWeight:"bold"}}>➕ Naya Customer Add Karein</h3>
              <form onSubmit={addUser}>
                <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))",gap:10,marginBottom:10}}>
                  <div>
                    <p style={{margin:"0 0 5px",fontSize:11,fontWeight:"700",color:"#555"}}>Full Name *</p>
                    <input placeholder="Poora naam" value={userForm.name}
                      onChange={e=>setUserForm({...userForm,name:e.target.value})}
                      style={inp} required />
                  </div>
                  <div>
                    <p style={{margin:"0 0 5px",fontSize:11,fontWeight:"700",color:"#555"}}>Email *</p>
                    <input type="email" placeholder="email@example.com" value={userForm.email}
                      onChange={e=>setUserForm({...userForm,email:e.target.value})}
                      style={inp} required />
                  </div>
                  <div>
                    <p style={{margin:"0 0 5px",fontSize:11,fontWeight:"700",color:"#555"}}>Password * (min 6)</p>
                    <input type="password" placeholder="••••••••" value={userForm.password}
                      onChange={e=>setUserForm({...userForm,password:e.target.value})}
                      style={inp} required minLength={6} />
                  </div>
                  <div>
                    <p style={{margin:"0 0 5px",fontSize:11,fontWeight:"700",color:"#555"}}>Phone * (11 digits)</p>
                    <input
                      type="tel" inputMode="numeric" placeholder="03001234567"
                      value={userForm.phone} maxLength={11}
                      onChange={e=>setUserForm({...userForm,phone:e.target.value.replace(/\D/g,"").slice(0,11)})}
                      style={{...inp, fontFamily:"monospace", letterSpacing:"1px",
                        border:`1.5px solid ${userForm.phone.length>0&&userForm.phone.length<11?"#f59e0b":userForm.phone.length===11?"#10b981":"#e5e7eb"}`}}
                      required />
                    {userForm.phone.length>0&&(
                      <p style={{margin:"3px 0 0",fontSize:10,color:userForm.phone.length===11?"#059669":"#f59e0b",fontWeight:"600"}}>
                        {userForm.phone.length===11?"✅ Valid":""+userForm.phone.length+"/11"}
                      </p>
                    )}
                  </div>
                </div>
                {/* Role is always customer — no select shown */}
                <div style={{backgroundColor:"#f0fdf4",border:"1px solid #86efac",borderRadius:8,padding:"8px 12px",marginBottom:12,fontSize:12,color:"#166534"}}>
                  ✅ Yeh user <strong>Customer</strong> ke tor par add hoga (admin se add = auto approved)
                </div>
                <div style={{display:"flex",gap:8}}>
                  <button type="submit"
                    style={{padding:"10px 22px",backgroundColor:"#f97316",color:"#fff",border:"none",borderRadius:8,cursor:"pointer",fontWeight:"bold",fontSize:13}}>
                    ✅ Customer Add Karein
                  </button>
                  <button type="button" onClick={()=>{setShowUserForm(false);setUserForm({name:"",email:"",password:"",role:"customer",phone:""}); }}
                    style={{padding:"10px 18px",border:"1px solid #e5e7eb",borderRadius:8,cursor:"pointer",background:"#fff",fontSize:13}}>
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          <div style={{display:"flex",gap:16,flexWrap:"wrap",alignItems:"flex-start"}}>
            <div style={{flex:1,minWidth:280}}>
              {filteredUsers.map(u=>(
                <div key={u.uid} onClick={()=>setSelUser(selUser?.uid===u.uid?null:u)}
                  style={{backgroundColor:"#fff",borderRadius:12,padding:"13px 15px",marginBottom:8,boxShadow:"0 1px 5px rgba(0,0,0,.07)",cursor:"pointer",border:`2px solid ${selUser?.uid===u.uid?"#f97316":"transparent"}`}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                    <div style={{display:"flex",alignItems:"center",gap:10}}>
                      <div style={{width:38,height:38,borderRadius:"50%",backgroundColor:"#fff7ed",display:"flex",alignItems:"center",justifyContent:"center",fontWeight:"bold",color:"#f97316",fontSize:15,flexShrink:0}}>
                        {(u.displayName||"U").charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p style={{margin:"0 0 2px",fontWeight:"bold",fontSize:14}}>{u.displayName||"—"}</p>
                        <p style={{margin:0,fontSize:12,color:"#888"}}>{u.email}</p>
                        {u.phone&&<p style={{margin:"1px 0 0",fontSize:11,color:"#9ca3af"}}>📞 {u.phone}</p>}
                      </div>
                    </div>
                    <p style={{margin:0,fontSize:11,color:"#9ca3af",flexShrink:0}}>{u.createdAt?.slice?.(0,10)||"—"}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* ✅ User Detail — NO role change, only info + bookings + delete */}
            {selUser && (
              <div style={{flex:1,minWidth:280}}>
                <div style={{backgroundColor:"#fff",borderRadius:16,padding:20,boxShadow:"0 4px 15px rgba(0,0,0,.08)",position:"sticky",top:20}}>
                  <div style={{display:"flex",justifyContent:"space-between",marginBottom:16}}>
                    <h3 style={{margin:0,fontSize:15,fontWeight:"bold"}}>User Detail</h3>
                    <button onClick={()=>setSelUser(null)} style={{background:"none",border:"none",cursor:"pointer",fontSize:18,color:"#9ca3af"}}>✕</button>
                  </div>

                  {/* Avatar + Info */}
                  <div style={{backgroundColor:"#f9fafb",borderRadius:12,padding:"16px",marginBottom:14,textAlign:"center"}}>
                    <div style={{width:58,height:58,borderRadius:"50%",backgroundColor:"#f97316",display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontSize:24,fontWeight:"bold",margin:"0 auto 10px"}}>
                      {(selUser.displayName||"U").charAt(0).toUpperCase()}
                    </div>
                    <h3 style={{margin:"0 0 4px",fontSize:16}}>{selUser.displayName||"—"}</h3>
                    <p style={{margin:"0 0 3px",fontSize:13,color:"#888"}}>✉️ {selUser.email}</p>
                    {selUser.phone && (
                      <p style={{margin:"0 0 3px",fontSize:13,color:"#555"}}>
                        📞 <a href={`tel:${selUser.phone}`} style={{color:"#f97316",fontWeight:"bold",textDecoration:"none"}}>{selUser.phone}</a>
                      </p>
                    )}
                    <p style={{margin:"4px 0 0",fontSize:11,color:"#9ca3af"}}>Joined: {selUser.createdAt?.slice?.(0,10)||"—"}</p>

                  </div>

                  {/* Booking stats */}
                  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:14}}>
                    {[
                      {label:"Total Bookings", val:bookings.filter(b=>b.userId===selUser.uid).length, color:"#f97316"},
                      {label:"Completed",       val:bookings.filter(b=>b.userId===selUser.uid&&b.status==="Completed").length, color:"#10b981"},
                    ].map(s=>(
                      <div key={s.label} style={{backgroundColor:"#f9fafb",borderRadius:10,padding:"10px",textAlign:"center"}}>
                        <p style={{margin:"0 0 3px",fontSize:10,color:"#888"}}>{s.label}</p>
                        <p style={{margin:0,fontSize:20,fontWeight:"bold",color:s.color}}>{s.val}</p>
                      </div>
                    ))}
                  </div>

                  {/* Bookings list */}
                  <div style={{marginBottom:14}}>
                    <p style={{margin:"0 0 8px",fontSize:12,fontWeight:"700",color:"#555"}}>📅 Bookings:</p>
                    {bookings.filter(b=>b.userId===selUser.uid).length===0
                      ? <p style={{fontSize:12,color:"#9ca3af",textAlign:"center",padding:"10px 0"}}>Koi booking nahi.</p>
                      : bookings.filter(b=>b.userId===selUser.uid).slice(0,5).map(b=>(
                        <div key={b.id} style={{padding:"8px 10px",backgroundColor:"#f9fafb",borderRadius:8,marginBottom:5,borderLeft:`3px solid ${(statusColors[b.status]||{border:"#ddd"}).border}`}}>
                          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                            <p style={{margin:0,fontSize:12,fontWeight:"600"}}>{b.serviceName}</p>
                            <span style={{fontSize:10,padding:"1px 7px",borderRadius:10,fontWeight:"bold",backgroundColor:(statusColors[b.status]||{bg:"#f3f4f6"}).bg,color:(statusColors[b.status]||{color:"#555"}).color}}>{b.status}</span>
                          </div>
                          <p style={{margin:"2px 0 0",fontSize:11,color:"#888"}}>📅 {b.bookingDate} • Rs.{(b.totalPrice||0).toLocaleString()}</p>
                        </div>
                      ))
                    }
                  </div>

                  {/* Delete only — NO role change */}
                  <button onClick={()=>deleteUser(selUser.uid)}
                    style={{width:"100%",padding:11,backgroundColor:"#fee2e2",color:"#dc2626",border:"none",borderRadius:8,cursor:"pointer",fontWeight:"bold",fontSize:13}}>
                    🗑️ Is User Ko Delete Karein
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ══════════ PRODUCTS TAB ══════════ */}
      {tab==="products" && (
        <div>
          <div style={{display:"flex",justifyContent:"space-between",marginBottom:16,flexWrap:"wrap",gap:10}}>
            <h2 style={{fontSize:16,fontWeight:"bold",margin:0}}>🧴 Products ({products.length})</h2>
            <button onClick={()=>{setShowProdForm(!showProdForm);setEditProd(null);setProdForm({name:"",price:"",description:"",stock:"",image:""});}}
              style={{padding:"9px 18px",backgroundColor:"#ec4899",color:"#fff",border:"none",borderRadius:8,cursor:"pointer",fontWeight:"600",fontSize:13}}>
              ➕ Add Product
            </button>
          </div>

          {showProdForm&&(
            <div style={{backgroundColor:"#fff",borderRadius:14,padding:20,marginBottom:16,boxShadow:"0 2px 8px rgba(0,0,0,.08)"}}>
              <h3 style={{margin:"0 0 14px",fontSize:14,fontWeight:"bold"}}>{editProd?"Edit":"Add"} Product</h3>
              <form onSubmit={saveProduct}>
                <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))",gap:10,marginBottom:10}}>
                  <input placeholder="Product Name" value={prodForm.name} onChange={e=>setProdForm({...prodForm,name:e.target.value})} style={inp} required />
                  <input placeholder="Price (e.g. Rs. 1200)" value={prodForm.price} onChange={e=>setProdForm({...prodForm,price:e.target.value})} style={inp} required />
                  <input placeholder="Stock quantity" type="number" value={prodForm.stock} onChange={e=>setProdForm({...prodForm,stock:e.target.value})} style={inp} />
                  <input placeholder="Image URL" value={prodForm.image} onChange={e=>setProdForm({...prodForm,image:e.target.value})} style={inp} />
                </div>
                <textarea placeholder="Description" value={prodForm.description} onChange={e=>setProdForm({...prodForm,description:e.target.value})} rows={2}
                  style={{...inp,resize:"none",marginBottom:10}} />
                <div style={{display:"flex",gap:8}}>
                  <button type="submit" style={{padding:"9px 20px",backgroundColor:"#ec4899",color:"#fff",border:"none",borderRadius:8,cursor:"pointer",fontWeight:"bold",fontSize:13}}>{editProd?"Update":"Add"} Product</button>
                  <button type="button" onClick={()=>{setShowProdForm(false);setEditProd(null);}} style={{padding:"9px 20px",border:"1px solid #e5e7eb",borderRadius:8,cursor:"pointer",background:"#fff",fontSize:13}}>Cancel</button>
                </div>
              </form>
            </div>
          )}

          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(220px,1fr))",gap:12}}>
            {products.filter(p=>!search||p.name?.toLowerCase().includes(search.toLowerCase())).map(p=>(
              <div key={p.id} style={{backgroundColor:"#fff",borderRadius:14,overflow:"hidden",boxShadow:"0 2px 8px rgba(0,0,0,.06)"}}>
                {p.image&&<img src={p.image} alt={p.name} style={{width:"100%",height:140,objectFit:"cover"}} />}
                <div style={{padding:"12px 14px"}}>
                  <h4 style={{margin:"0 0 4px",fontSize:14,fontWeight:"bold"}}>{p.name}</h4>
                  {p.description&&<p style={{margin:"0 0 4px",fontSize:12,color:"#888"}}>{p.description}</p>}
                  <p style={{margin:"0 0 6px",fontSize:15,fontWeight:"bold",color:"#ec4899"}}>{p.price}</p>
                  {p.stock!==undefined&&(
                    <div style={{display:"flex",alignItems:"center",gap:5,marginBottom:8}}>
                      <div style={{height:5,flex:1,backgroundColor:"#f3f4f6",borderRadius:3}}>
                        <div style={{height:5,borderRadius:3,backgroundColor:p.stock>10?"#10b981":p.stock>0?"#f59e0b":"#ef4444",width:`${Math.min(p.stock,100)}%`}} />
                      </div>
                      <span style={{fontSize:11,color:p.stock>10?"#059669":p.stock>0?"#d97706":"#dc2626",fontWeight:"bold"}}>{p.stock} left</span>
                    </div>
                  )}
                  <div style={{display:"flex",gap:6}}>
                    <button onClick={()=>{setEditProd(p);setProdForm({name:p.name,price:String(p.price),description:p.description||"",stock:String(p.stock||""),image:p.image||""});setShowProdForm(true);}}
                      style={{flex:1,padding:"6px",backgroundColor:"#dbeafe",color:"#1d4ed8",border:"none",borderRadius:6,cursor:"pointer",fontSize:12,fontWeight:"bold"}}>Edit</button>
                    <button onClick={()=>deleteProduct(p.id)}
                      style={{flex:1,padding:"6px",backgroundColor:"#fee2e2",color:"#dc2626",border:"none",borderRadius:6,cursor:"pointer",fontSize:12,fontWeight:"bold"}}>Delete</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ══════════ SERVICES TAB ══════════ */}
      {tab==="services" && (
        <div>
          <h2 style={{fontSize:16,fontWeight:"bold",marginBottom:16}}>💇 Services ({services.length})</h2>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(250px,1fr))",gap:12}}>
            {services.filter(s=>!search||s.name?.toLowerCase().includes(search.toLowerCase())).map(s=>{
              const bookingCount = bookings.filter(b=>b.serviceId===s.id||b.serviceName===s.name).length;
              const revenue = bookings.filter(b=>(b.serviceId===s.id||b.serviceName===s.name)&&b.status==="Completed").reduce((sum,b)=>sum+(b.totalPrice||0),0);
              return(
              <div key={s.id} style={{backgroundColor:"#fff",borderRadius:14,overflow:"hidden",boxShadow:"0 2px 8px rgba(0,0,0,.06)"}}>
                {s.image&&<img src={s.image} alt={s.name} style={{width:"100%",height:120,objectFit:"cover"}} />}
                <div style={{padding:"12px 14px"}}>
                  <h4 style={{margin:"0 0 6px",fontSize:14,fontWeight:"bold"}}>{s.name}</h4>
                  {s.price&&<p style={{margin:"0 0 8px",fontSize:15,fontWeight:"bold",color:"#f97316"}}>Rs.{Number(s.price).toLocaleString()}</p>}
                  <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:6}}>
                    <div style={{backgroundColor:"#f0fdf4",borderRadius:8,padding:"7px 10px",textAlign:"center"}}>
                      <p style={{margin:0,fontSize:12,color:"#888"}}>Bookings</p>
                      <p style={{margin:0,fontWeight:"bold",color:"#059669",fontSize:16}}>{bookingCount}</p>
                    </div>
                    <div style={{backgroundColor:"#fff7ed",borderRadius:8,padding:"7px 10px",textAlign:"center"}}>
                      <p style={{margin:0,fontSize:12,color:"#888"}}>Revenue</p>
                      <p style={{margin:0,fontWeight:"bold",color:"#f97316",fontSize:13}}>Rs.{revenue.toLocaleString()}</p>
                    </div>
                  </div>
                </div>
              </div>
            )})}
          </div>
        </div>
      )}

      {/* ══════════ MESSAGES TAB ══════════ */}
      {tab==="messages" && (
        <div>
          <h2 style={{fontSize:16,fontWeight:"bold",marginBottom:16}}>✉️ Messages ({messages.length})</h2>
          <div style={{display:"flex",gap:16,flexWrap:"wrap",alignItems:"flex-start"}}>
            <div style={{flex:1,minWidth:280}}>
              {messages.filter(m=>!search||m.fullName?.toLowerCase().includes(search.toLowerCase())||m.subject?.toLowerCase().includes(search.toLowerCase())).map(m=>(
                <div key={m.id} onClick={()=>setSelMessage(m)}
                  style={{backgroundColor:"#fff",borderRadius:12,padding:"13px 15px",marginBottom:8,boxShadow:"0 1px 5px rgba(0,0,0,.07)",cursor:"pointer",border:`2px solid ${selMessage?.id===m.id?"#f97316":"transparent"}`}}>
                  <div style={{display:"flex",justifyContent:"space-between"}}>
                    <div>
                      <p style={{margin:"0 0 2px",fontWeight:"bold",fontSize:14}}>{m.fullName}</p>
                      <p style={{margin:"0 0 2px",fontSize:12,color:"#888"}}>{m.email}</p>
                      <p style={{margin:0,fontSize:13,fontWeight:"600",color:"#333"}}>{m.subject}</p>
                    </div>
                    <button onClick={e=>{e.stopPropagation();deleteMessage(m.id);}} style={{background:"none",border:"none",cursor:"pointer",color:"#ef4444",fontSize:16}}>🗑️</button>
                  </div>
                </div>
              ))}
            </div>

            {selMessage&&(
              <div style={{flex:1,minWidth:280}}>
                <div style={{backgroundColor:"#fff",borderRadius:16,padding:20,boxShadow:"0 4px 15px rgba(0,0,0,.08)",position:"sticky",top:20}}>
                  <div style={{display:"flex",justifyContent:"space-between",marginBottom:16}}>
                    <h3 style={{margin:0,fontSize:15,fontWeight:"bold"}}>Message Detail</h3>
                    <button onClick={()=>setSelMessage(null)} style={{background:"none",border:"none",cursor:"pointer",fontSize:18,color:"#9ca3af"}}>✕</button>
                  </div>
                  <div style={{backgroundColor:"#f9fafb",borderRadius:10,padding:"12px 14px",marginBottom:12}}>
                    <p style={{margin:"0 0 3px",fontWeight:"bold",fontSize:14}}>👤 {selMessage.fullName}</p>
                    <p style={{margin:"0 0 2px",fontSize:13,color:"#555"}}>✉️ {selMessage.email}</p>
                    {selMessage.issueType&&<p style={{margin:"0 0 2px",fontSize:12,color:"#888"}}>Issue: {selMessage.issueType}</p>}
                    {selMessage.contactMethod&&<p style={{margin:0,fontSize:12,color:"#888"}}>Contact via: {selMessage.contactMethod}</p>}
                  </div>
                  <p style={{fontSize:13,fontWeight:"bold",color:"#333",marginBottom:6}}>Subject: {selMessage.subject}</p>
                  <div style={{backgroundColor:"#f9fafb",borderRadius:10,padding:"12px 14px",fontSize:13,color:"#555",lineHeight:1.7,marginBottom:14,whiteSpace:"pre-wrap"}}>
                    {selMessage.message}
                  </div>
                  <div style={{display:"flex",gap:8}}>
                    <a href={`mailto:${selMessage.email}?subject=Re: ${selMessage.subject}`}
                      style={{flex:1,padding:10,backgroundColor:"#f97316",color:"#fff",borderRadius:8,textAlign:"center",textDecoration:"none",fontWeight:"bold",fontSize:13}}>
                      📧 Reply
                    </a>
                    <button onClick={()=>deleteMessage(selMessage.id)}
                      style={{padding:"10px 16px",backgroundColor:"#fee2e2",color:"#dc2626",border:"none",borderRadius:8,cursor:"pointer",fontWeight:"bold",fontSize:13}}>
                      🗑️
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ══════════ RATINGS TAB ══════════ */}
      {tab==="ratings" && (
        <div>
          <div style={{display:"flex",justifyContent:"space-between",marginBottom:16,flexWrap:"wrap",gap:10}}>
            <h2 style={{fontSize:16,fontWeight:"bold",margin:0}}>⭐ Ratings ({ratings.length})</h2>
            <div style={{display:"flex",gap:12}}>
              <div style={{backgroundColor:"#fff",borderRadius:10,padding:"8px 16px",boxShadow:"0 1px 5px rgba(0,0,0,.06)"}}>
                <p style={{margin:0,fontSize:11,color:"#888"}}>Avg Salon Rating</p>
                <p style={{margin:0,fontSize:18,fontWeight:"bold",color:"#f59e0b"}}>
                  {ratings.length>0?(ratings.reduce((s,r)=>s+(r.salonRating||0),0)/ratings.length).toFixed(1):"—"} ⭐
                </p>
              </div>
              <div style={{backgroundColor:"#fff",borderRadius:10,padding:"8px 16px",boxShadow:"0 1px 5px rgba(0,0,0,.06)"}}>
                <p style={{margin:0,fontSize:11,color:"#888"}}>Avg Worker Rating</p>
                <p style={{margin:0,fontSize:18,fontWeight:"bold",color:"#3b82f6"}}>
                  {ratings.filter(r=>r.workerRating>0).length>0?(ratings.filter(r=>r.workerRating>0).reduce((s,r)=>s+(r.workerRating||0),0)/ratings.filter(r=>r.workerRating>0).length).toFixed(1):"—"} ⭐
                </p>
              </div>
            </div>
          </div>

          <div style={{display:"flex",flexDirection:"column",gap:10}}>
            {ratings.filter(r=>!search||r.serviceName?.toLowerCase().includes(search.toLowerCase())).map(r=>(
              <div key={r.id} style={{backgroundColor:"#fff",borderRadius:12,padding:"14px 16px",boxShadow:"0 1px 5px rgba(0,0,0,.06)"}}>
                <div style={{display:"flex",justifyContent:"space-between",flexWrap:"wrap",gap:10}}>
                  <div>
                    <p style={{margin:"0 0 5px",fontWeight:"bold",fontSize:14}}>{r.serviceName}</p>
                    {r.workerName&&<p style={{margin:"0 0 6px",fontSize:13,color:"#888"}}>👷 Worker: {r.workerName}</p>}
                    <div style={{display:"flex",gap:14,flexWrap:"wrap"}}>
                      <div>
                        <p style={{margin:"0 0 2px",fontSize:11,color:"#888"}}>Salon Rating</p>
                        <Stars n={r.salonRating||0} />
                      </div>
                      {r.workerRating>0&&<div>
                        <p style={{margin:"0 0 2px",fontSize:11,color:"#888"}}>Worker Rating</p>
                        <Stars n={r.workerRating} />
                      </div>}
                    </div>
                    {r.comment&&<p style={{margin:"8px 0 0",fontSize:13,color:"#555",fontStyle:"italic"}}>"{r.comment}"</p>}
                  </div>
                  <p style={{fontSize:11,color:"#9ca3af"}}>{r.createdAt?.toDate?.()?.toLocaleDateString()||"—"}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
