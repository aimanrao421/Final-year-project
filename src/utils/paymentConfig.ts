// ✅ Payment Configuration — Sirf JazzCash & EasyPaisa
export const PAYMENT_ACCOUNTS = {
  jazzcash: {
    title: "JazzCash",
    icon: "📱",
    number: "0320-8704437",
    name: "Aiman Rao",
    color: "#e91e8c",
    bg: "#fce4f3",
  },
  easypaisa: {
    title: "EasyPaisa",
    icon: "📱",
    number: "0320-8704437",
    name: "Aiman Rao",
    color: "#00a651",
    bg: "#e6f7ee",
  },
};

// ✅ Allowed receipt file types — SIRF payment screenshots
export const ALLOWED_RECEIPT_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
];

export const ALLOWED_RECEIPT_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp"];

// ✅ Validate receipt file
export const validateReceipt = (file: File): string | null => {
  if (!ALLOWED_RECEIPT_TYPES.includes(file.type)) {
    return "❌ Sirf payment receipt (JPG, PNG, WebP) upload karein. Koi aur file allowed nahi.";
  }
  if (file.size > 5 * 1024 * 1024) {
    return "❌ File size 5MB se zyada nahi honi chahiye.";
  }
  // Check extension
  const ext = file.name.toLowerCase().slice(file.name.lastIndexOf("."));
  if (!ALLOWED_RECEIPT_EXTENSIONS.includes(ext)) {
    return "❌ Sirf .jpg, .jpeg, .png, .webp files allowed hain.";
  }
  // Check file name for keywords
  const name = file.name.toLowerCase();
  if (!name.includes("receipt") && !name.includes("payment") && !name.includes("proof")) {
    return "⚠️ File name mein 'receipt', 'payment', ya 'proof' shamil hona chahiye. Yeh manually verify hoga.";
  }
  return null;
};

// ✅ Convert file to base64
export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target?.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};
