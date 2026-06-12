import { ConfirmationResult, RecaptchaVerifier, signInWithPhoneNumber } from "firebase/auth";
import { auth } from "../firebase/firebase";

const verifiers: Record<string, RecaptchaVerifier> = {};

// Sirf digits rakhna aur length control karna
export const onlyPhoneDigits = (value: string) => value.replace(/\D/g, "");

// SMART VALIDATION: Jo har tarah ke Pakistani format ko accept karegi
export const isValidPakPhone = (phone: string) => {
  // Pehle spaces, dashes aur + sign hata dein
  const clean = phone.replace(/\D/g, "");
  
  // Case 1: 03001234567 (11 digits, starts with 03)
  if (clean.length === 11 && clean.startsWith("03")) return true;
  
  // Case 2: 923001234567 (12 digits, starts with 923)
  if (clean.length === 12 && clean.startsWith("923")) return true;
  
  // Case 3: 3001234567 (10 digits, starts with 3)
  if (clean.length === 10 && clean.startsWith("3")) return true;

  return false;
};

// SMART FORMATTER: Jo har format ko internal global format '+923001234567' mein convert karega
export const formatPakPhone = (phone: string) => {
  const clean = phone.replace(/\D/g, "");
  
  if (clean.startsWith("92")) {
    return `+${clean}`;
  }
  if (clean.startsWith("0")) {
    return `+92${clean.slice(1)}`;
  }
  return `+92${clean}`; // Default case for 10 digits
};

export const sendPhoneOtp = async (phone: string, containerId: string): Promise<ConfirmationResult> => {
  // Validation check se pehle formats ko handle karna
  if (!isValidPakPhone(phone)) {
    throw new Error("❌ Database mein moojud number theek nahi hai. Example format: 03001234567 ya +923001234567");
  }

  // Purane verifier instance ko clear karna taake memory leak/reCAPTCHA crash na ho
  if (verifiers[containerId]) {
    try {
      verifiers[containerId].clear();
    } catch (e) {
      console.log("Verifier clear warning:", e);
    }
  }

  const finalFormattedNumber = formatPakPhone(phone);
  console.log("🚀 Firebase Auth ko bheja jaane wala final number:", finalFormattedNumber);

  // Naya Invisible reCAPTCHA verifier build karna
  verifiers[containerId] = new RecaptchaVerifier(auth, containerId, { size: "invisible" });
  
  return signInWithPhoneNumber(auth, finalFormattedNumber, verifiers[containerId]);
};