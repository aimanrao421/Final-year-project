const { onRequest } = require("firebase-functions/v2/https");
const Stripe = require("stripe");

const stripe = new Stripe("sk_test_51TVU322KzsUAkjCK9lpOywxKHboNIIjNCksLmoxeZLRalbmXZeeu113n1kLBSH3DXpA7CLTlCUcbmNJmM8yzjWKQ00WErwhO8u", {
  apiVersion: "2023-10-16",
});

const setCorsHeaders = (res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.setHeader("Access-Control-Allow-Credentials", "true");
};

exports.createStripeCheckout = onRequest(async (req, res) => {
  setCorsHeaders(res);

  if (req.method === "OPTIONS") {
    res.status(204).send("");
    return;
  }

  try {
    const requestData = req.body && req.body.data ? req.body.data : req.body;
    const amount = requestData && requestData.amount;
    const bookingId = requestData && requestData.bookingId;
    const userEmail = requestData && requestData.userEmail;

    console.log("Request received:", requestData);

    if (!amount || !bookingId) {
      res.status(400).send({ data: { error: "Missing parameters" } });
      return;
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "pkr",
            product_data: {
              name: "Parisa Salon Appointment Advance Payment",
            },
            unit_amount: Math.round(Number(amount) * 100),
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: "http://localhost:5173/success?session_id={CHECKOUT_SESSION_ID}&bookingId=" + bookingId,
      cancel_url: "http://localhost:5173/cancel?bookingId=" + bookingId,
      customer_email: userEmail || undefined,
    });

    console.log("Stripe session created:", session.id);
    
    // ✅ Return both sessionId AND url for new Stripe approach
    res.status(200).send({ 
      data: { 
        sessionId: session.id,
        sessionUrl: session.url  // NEW: Direct checkout URL
      } 
    });

  } catch (error) {
    console.error("Stripe Error:", error);
    res.status(500).send({ data: { error: error.message } });
  }
});