// ============================================================
// /api/verify-payment — Cryptographic HMAC-SHA256 Verification
// Confirms a Razorpay payment signature genuinely came from
// Razorpay before showing a verified "Half Payment Done" receipt.
// ============================================================

const crypto = require("crypto");

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keySecret) {
    return res.status(503).json({ verified: false, error: "Payment secret not configured" });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
    const orderId = String(body.razorpay_order_id || "").trim();
    const paymentId = String(body.razorpay_payment_id || "").trim();
    const signature = String(body.razorpay_signature || "").trim();

    if (!orderId || !paymentId || !signature) {
      return res.status(400).json({ verified: false, error: "Missing payment verification fields" });
    }

    const expectedHex = crypto
      .createHmac("sha256", keySecret)
      .update(orderId + "|" + paymentId)
      .digest("hex");

    const sigBuf = Buffer.from(signature, "utf8");
    const expBuf = Buffer.from(expectedHex, "utf8");
    const isValid = sigBuf.length === expBuf.length && crypto.timingSafeEqual(sigBuf, expBuf);

    if (!isValid) {
      return res.status(400).json({ verified: false, error: "Invalid payment signature" });
    }

    return res.status(200).json({
      verified: true,
      orderId: orderId,
      paymentId: paymentId,
      verifiedAt: new Date().toISOString()
    });
  } catch (err) {
    return res.status(500).json({ verified: false, error: "Verification error" });
  }
};
