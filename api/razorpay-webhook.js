// ============================================================
// /api/razorpay-webhook — Signed Razorpay Webhook Receiver
// Verifies x-razorpay-signature on payment.captured events so
// payments are confirmed even if a client closes their browser.
// ============================================================

const crypto = require("crypto");

function readRawBody(req) {
  return new Promise(function (resolve, reject) {
    if (typeof req.body === "string") return resolve(req.body);
    if (Buffer.isBuffer(req.body)) return resolve(req.body.toString("utf8"));
    let data = "";
    req.on("data", function (chunk) {
      data += chunk;
    });
    req.on("end", function () {
      if (data) return resolve(data);
      resolve(req.body ? JSON.stringify(req.body) : "");
    });
    req.on("error", reject);
  });
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!webhookSecret) {
    return res.status(503).json({ error: "Webhook secret not configured" });
  }

  try {
    const signature = String(req.headers["x-razorpay-signature"] || "").trim();
    const rawBody = await readRawBody(req);

    if (!signature || !rawBody) {
      return res.status(400).json({ error: "Missing signature or payload" });
    }

    const expected = crypto
      .createHmac("sha256", webhookSecret)
      .update(rawBody)
      .digest("hex");

    const sigBuf = Buffer.from(signature, "utf8");
    const expBuf = Buffer.from(expected, "utf8");
    const valid = sigBuf.length === expBuf.length && crypto.timingSafeEqual(sigBuf, expBuf);

    if (!valid) {
      return res.status(401).json({ error: "Invalid webhook signature" });
    }

    const payload = JSON.parse(rawBody);
    const event = payload.event || "unknown";
    const payment = payload.payload && payload.payload.payment && payload.payload.payment.entity;

    if (event === "payment.captured" && payment) {
      console.log("[Sagar Web Studio] Verified Razorpay payment captured:", {
        paymentId: payment.id,
        orderId: payment.order_id,
        amountINR: payment.amount / 100,
        email: payment.email,
        notes: payment.notes
      });
    }

    return res.status(200).json({ received: true });
  } catch (err) {
    return res.status(500).json({ error: "Webhook handling error" });
  }
};
