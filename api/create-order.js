// ============================================================
// /api/create-order — Tamper-Proof Server-Side Razorpay Order
// Calculates the exact 50% advance on the SERVER so nobody can
// edit prices in browser DevTools.
// ============================================================

const crypto = require("crypto");

// Authoritative server-side price table (INR)
const PACKAGES = {
  starter: { name: "1-Page Portfolio / Landing Website", price: 6999, includes: [] },
  business: { name: "Professional Business Website", price: 11999, includes: [] },
  ecommerce: { name: "E-commerce / Custom Web Platform", price: 14999, includes: ["payment-gateway"] },
  signature: {
    name: "Flagship Brand & Booking System",
    price: 19999,
    includes: ["local-seo", "scroll-anim", "business-card", "payment-gateway"]
  }
};

const ADDONS = {
  "local-seo": { name: "Local SEO Setup", price: 1999 },
  "scroll-anim": { name: "Advanced Scroll Animations", price: 1499 },
  "business-card": { name: "Business Card Design", price: 999 },
  "payment-gateway": { name: "Payment Gateway Integration", price: 2499 }
};

function cleanStr(val, maxLen) {
  return String(val || "").replace(/[<>]/g, "").trim().slice(0, maxLen);
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) {
    return res.status(503).json({
      configured: false,
      error: "Razorpay server keys are not configured yet."
    });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};

    // Honeypot bot trap
    if (body.website_hp) {
      return res.status(400).json({ error: "Invalid submission" });
    }

    const planId = String(body.planId || "");
    const pkg = PACKAGES[planId];
    if (!pkg) {
      return res.status(400).json({ error: "Invalid website package selected" });
    }

    const name = cleanStr(body.name, 80);
    const phone = cleanStr(body.phone, 20);
    const email = cleanStr(body.email, 120);
    const business = cleanStr(body.business, 100);

    if (!name || phone.replace(/\D/g, "").length < 10 || !email.includes("@")) {
      return res.status(400).json({ error: "Please provide valid name, phone, and email" });
    }

    // Deduplicated server-side add-on pricing (ignores already-included features)
    const rawAddons = Array.isArray(body.addonIds) ? body.addonIds : [];
    const includedSet = new Set(pkg.includes);
    const uniqueAddonIds = Array.from(new Set(rawAddons.map(String))).filter(
      (id) => Boolean(ADDONS[id]) && !includedSet.has(id)
    );

    const addonsTotal = uniqueAddonIds.reduce((sum, id) => sum + ADDONS[id].price, 0);
    const total = pkg.price + addonsTotal;
    const halfNow = Math.ceil(total / 2);
    const halfLater = total - halfNow;
    const amountPaise = halfNow * 100;

    const receiptId = "SWS-" + Date.now().toString(36).toUpperCase() + "-" + crypto.randomBytes(2).toString("hex").toUpperCase();
    const authHeader = "Basic " + Buffer.from(keyId + ":" + keySecret).toString("base64");

    const rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: authHeader,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        amount: amountPaise,
        currency: "INR",
        receipt: receiptId,
        notes: {
          studio: "Sagar Web Studio",
          package: pkg.name,
          addons: uniqueAddonIds.join(",") || "none",
          total_inr: String(total),
          advance_50_inr: String(halfNow),
          balance_50_inr: String(halfLater),
          client_name: name,
          client_phone: phone,
          client_email: email,
          business: business || "N/A"
        }
      })
    });

    const rzpData = await rzpRes.json();
    if (!rzpRes.ok || !rzpData.id) {
      return res.status(502).json({ error: "Could not initialize Razorpay order" });
    }

    return res.status(200).json({
      configured: true,
      keyId: keyId,
      orderId: rzpData.id,
      receiptId: receiptId,
      amountPaise: amountPaise,
      currency: "INR",
      total: total,
      halfNow: halfNow,
      halfLater: halfLater,
      planName: pkg.name
    });
  } catch (err) {
    return res.status(500).json({ error: "Server error while creating payment order" });
  }
};
