// EmailJS configuration for sending OTP emails
// Free service - no spam folder, professional delivery
import emailjs from "@emailjs/browser";

// ✅ EmailJS Public Key (free account)
// Aapko emailjs.com par register karna hoga aur yeh values update karni hongi
const SERVICE_ID  = "service_parisa";     // Your EmailJS service ID
const TEMPLATE_ID = "template_otp";       // Your EmailJS template ID
const PUBLIC_KEY  = "YOUR_PUBLIC_KEY";    // Your EmailJS public key

export const sendEmailOTP = async (toEmail: string, toName: string, otp: string): Promise<boolean> => {
  try {
    await emailjs.send(
      SERVICE_ID,
      TEMPLATE_ID,
      {
        to_email: toEmail,
        to_name: toName || "Customer",
        otp_code: otp,
        salon_name: "Parisa Salon",
        message: `Aapka booking OTP code hai: ${otp}\n\nYeh code 10 minute ke liye valid hai.\n\nParisa Salon — 0320-8704437`,
      },
      PUBLIC_KEY
    );
    return true;
  } catch (err) {
    console.error("EmailJS error:", err);
    return false;
  }
};
