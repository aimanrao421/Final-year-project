import { useState, useRef } from "react";
import { PAYMENT_ACCOUNTS, validateReceipt, fileToBase64 } from "../utils/paymentConfig";

interface PaymentResult {
  method: "jazzcash" | "easypaisa";
  receiptBase64: string;
  receiptName: string;
  receiptUrl?: string;
}

interface Props {
  totalAmount: number;
  onPaymentReady: (result: PaymentResult) => void;
  onPaymentCleared: () => void;
}

export default function PaymentSection({ totalAmount, onPaymentReady, onPaymentCleared }: Props) {
  const [method,   setMethod]   = useState<"jazzcash" | "easypaisa">("jazzcash");
  const [receipt,  setReceipt]  = useState<File | null>(null);
  const [b64,      setB64]      = useState<string>("");
  const [err,      setErr]      = useState<string>("");
  const [uploaded, setUploaded] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const account = PAYMENT_ACCOUNTS[method];

  const handleMethodChange = (m: "jazzcash" | "easypaisa") => {
    setMethod(m);
    // Clear receipt when method changes
    setReceipt(null); setB64(""); setErr(""); setUploaded(false);
    if (fileRef.current) fileRef.current.value = "";
    onPaymentCleared();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const error = validateReceipt(file);
    if (error) {
      setErr(error);
      setReceipt(null); setB64(""); setUploaded(false);
      if (fileRef.current) fileRef.current.value = "";
      onPaymentCleared();
      return;
    }

    setErr("");
    try {
      const base64 = await fileToBase64(file);
      setReceipt(file);
      setB64(base64);
      setUploaded(true);
      onPaymentReady({
        method,
        receiptBase64: base64,
        receiptName: file.name,
      });
    } catch {
      setErr("❌ File read mein masla. Dobara try karein.");
    }
  };

  const removeReceipt = () => {
    setReceipt(null); setB64(""); setErr(""); setUploaded(false);
    if (fileRef.current) fileRef.current.value = "";
    onPaymentCleared();
  };

  return (
    <div style={{ fontFamily: "Arial, sans-serif" }}>

      {/* Method Selection */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 16 }}>
        {(Object.entries(PAYMENT_ACCOUNTS) as [keyof typeof PAYMENT_ACCOUNTS, typeof PAYMENT_ACCOUNTS["jazzcash"]][]).map(([key, acc]) => (
          <div
            key={key}
            onClick={() => handleMethodChange(key)}
            style={{
              padding: "16px 14px", borderRadius: 14, cursor: "pointer", textAlign: "center",
              border: `2.5px solid ${method === key ? acc.color : "#e5e7eb"}`,
              backgroundColor: method === key ? acc.bg : "#fafafa",
              transition: "all .2s",
              boxShadow: method === key ? `0 4px 12px ${acc.color}30` : "none",
            }}
          >
            <div style={{ fontSize: 28, marginBottom: 6 }}>{acc.icon}</div>
            <p style={{ margin: "0 0 3px", fontWeight: "bold", fontSize: 14, color: method === key ? acc.color : "#374151" }}>{acc.title}</p>
            <p style={{ margin: 0, fontSize: 11, color: "#888" }}>{acc.number}</p>
            {method === key && (
              <div style={{ marginTop: 6, width: 20, height: 20, borderRadius: "50%", backgroundColor: acc.color, display: "flex", alignItems: "center", justifyContent: "center", margin: "6px auto 0", fontSize: 11, color: "#fff" }}>✓</div>
            )}
          </div>
        ))}
      </div>

      {/* Account Details */}
      <div style={{ backgroundColor: account.bg, border: `2px solid ${account.color}30`, borderRadius: 14, padding: "16px 18px", marginBottom: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
          <span style={{ fontSize: 24 }}>{account.icon}</span>
          <div>
            <p style={{ margin: 0, fontWeight: "bold", fontSize: 15, color: account.color }}>{account.title} Account Details</p>
            <p style={{ margin: "2px 0 0", fontSize: 12, color: "#666" }}>Is number par payment karein</p>
          </div>
        </div>
        <div style={{ backgroundColor: "#fff", borderRadius: 10, padding: "12px 16px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
            <span style={{ fontSize: 12, color: "#888", fontWeight: "600" }}>Account Number</span>
            <span style={{ fontSize: 18, fontWeight: "bold", color: account.color, fontFamily: "monospace", letterSpacing: "1px" }}>{account.number}</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
            <span style={{ fontSize: 12, color: "#888", fontWeight: "600" }}>Account Name</span>
            <span style={{ fontSize: 14, fontWeight: "bold", color: "#1f2937" }}>{account.name}</span>
          </div>
          <div style={{ borderTop: "1px dashed #e5e7eb", paddingTop: 8, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 12, color: "#888", fontWeight: "600" }}>Amount to Send</span>
            <span style={{ fontSize: 20, fontWeight: "bold", color: "#f97316" }}>Rs. {totalAmount.toLocaleString()}</span>
          </div>
        </div>
        <div style={{ marginTop: 10, padding: "8px 12px", backgroundColor: "rgba(255,255,255,.6)", borderRadius: 8 }}>
          <p style={{ margin: 0, fontSize: 11, color: "#555", lineHeight: 1.5 }}>
            ⚠️ <strong>Steps:</strong> {account.title} app kholein → Send Money → {account.number} par Rs.{totalAmount.toLocaleString()} bhejein → Screenshot lein → Neeche upload karein
          </p>
        </div>
      </div>

      {/* Screenshot Upload */}
      <div style={{ marginBottom: 8 }}>
        <label style={{ display: "block", fontSize: 13, fontWeight: "700", color: "#1f2937", marginBottom: 8 }}>
          📸 Payment Receipt Upload Karein *
        </label>
        <p style={{ margin: "0 0 10px", fontSize: 11, color: "#888" }}>
          Sirf {account.title} payment ka screenshot upload karein (JPG/PNG/WebP, max 5MB)
        </p>
        <p style={{ margin: "0 0 10px", fontSize: 10, color: "#d97706", fontWeight: "bold" }}>
          ⚠️ Uploaded receipts are manually verified by admin. Fake or invalid proofs will be rejected.
        </p>

        {/* Upload Area */}
        {!uploaded ? (
          <div
            onClick={() => fileRef.current?.click()}
            style={{
              border: `2px dashed ${err ? "#ef4444" : "#e5e7eb"}`,
              borderRadius: 14, padding: "28px 20px", textAlign: "center",
              cursor: "pointer", backgroundColor: "#fafafa",
              transition: "all .2s",
            }}
            onMouseEnter={e => { (e.currentTarget.style.borderColor = account.color); (e.currentTarget.style.backgroundColor = account.bg); }}
            onMouseLeave={e => { (e.currentTarget.style.borderColor = err ? "#ef4444" : "#e5e7eb"); (e.currentTarget.style.backgroundColor = "#fafafa"); }}
          >
            <div style={{ fontSize: 40, marginBottom: 10 }}>📸</div>
            <p style={{ margin: "0 0 4px", fontWeight: "bold", fontSize: 14, color: "#374151" }}>
              {account.title} Receipt Upload Karein
            </p>
            <p style={{ margin: "0 0 8px", fontSize: 12, color: "#9ca3af" }}>Click karein ya drag & drop karein</p>
            <div style={{ display: "inline-block", padding: "8px 20px", backgroundColor: account.color, color: "#fff", borderRadius: 20, fontSize: 12, fontWeight: "bold" }}>
              📂 File Chunein
            </div>
            <p style={{ margin: "8px 0 0", fontSize: 10, color: "#d1d5db" }}>JPG, JPEG, PNG, WEBP • Max 5MB</p>
          </div>
        ) : (
          /* Uploaded Preview */
          <div style={{ border: `2px solid ${account.color}`, borderRadius: 14, padding: "14px 16px", backgroundColor: account.bg }}>
            <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
              {/* Receipt Preview */}
              <div style={{ flexShrink: 0 }}>
                <img
                  src={b64}
                  alt="Receipt"
                  style={{ width: 80, height: 80, objectFit: "cover", borderRadius: 10, border: `2px solid ${account.color}`, boxShadow: "0 2px 8px rgba(0,0,0,.15)" }}
                />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
                  <span style={{ color: "#10b981", fontSize: 18 }}>✅</span>
                  <p style={{ margin: 0, fontWeight: "bold", fontSize: 13, color: "#059669" }}>Receipt Uploaded!</p>
                </div>
                <p style={{ margin: "0 0 4px", fontSize: 12, color: "#555" }}>📄 {receipt?.name}</p>
                <p style={{ margin: "0 0 8px", fontSize: 11, color: "#888" }}>
                  Size: {((receipt?.size || 0) / 1024).toFixed(0)} KB
                </p>
                <div style={{ display: "flex", gap: 6 }}>
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    style={{ padding: "5px 12px", backgroundColor: account.color, color: "#fff", border: "none", borderRadius: 7, cursor: "pointer", fontSize: 11, fontWeight: "bold" }}
                  >
                    🔄 Change
                  </button>
                  <button
                    type="button"
                    onClick={removeReceipt}
                    style={{ padding: "5px 12px", backgroundColor: "#fee2e2", color: "#dc2626", border: "none", borderRadius: 7, cursor: "pointer", fontSize: 11, fontWeight: "bold" }}
                  >
                    🗑️ Remove
                  </button>
                </div>
              </div>
            </div>

            {/* Receipt Details for Firebase */}
            <div style={{ marginTop: 12, backgroundColor: "rgba(255,255,255,.7)", borderRadius: 9, padding: "10px 12px" }}>
              <p style={{ margin: 0, fontSize: 11, color: "#555" }}>
                <strong>Receipt Name:</strong> {receipt?.name}<br/>
                <strong>Payment via:</strong> {account.title} — {account.number}<br/>
                <strong>Amount:</strong> Rs. {totalAmount.toLocaleString()}
              </p>
            </div>
          </div>
        )}

        {/* Hidden File Input */}
        <input
          ref={fileRef}
          type="file"
          accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/jpg,image/png,image/webp"
          onChange={handleFileChange}
          style={{ display: "none" }}
        />

        {/* Error */}
        {err && (
          <div style={{ marginTop: 8, padding: "10px 14px", backgroundColor: "#fef2f2", border: "1px solid #fca5a5", borderRadius: 10, fontSize: 13, color: "#b91c1c", fontWeight: "600" }}>
            {err}
          </div>
        )}

        {/* Note */}
        {!uploaded && !err && (
          <p style={{ margin: "8px 0 0", fontSize: 11, color: "#9ca3af" }}>
            ⚠️ Note: Sirf {account.title} payment receipt accept hogi. Koi aur image upload nahi hogi.
          </p>
        )}
      </div>
    </div>
  );
}
