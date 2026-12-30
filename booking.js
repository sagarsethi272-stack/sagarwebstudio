(function () {
  "use strict";

  const config = window.SITE_CONFIG || {
    name: "Sagar Web Studio",
    domain: "sagarwebstudio.in",
    whatsappNumber: "917848998149",
    phoneDisplay: "+91 78489 98149",
    email: "sagarwebstudio02@gmail.com",
    razorpay: { keyId: "", businessName: "Sagar Web Studio", themeColor: "#C85A32", paymentLinks: {} }
  };

  const PACKAGES = {
    starter: {
      id: "starter",
      tag: "STARTER · 3–5 WORKING DAYS",
      name: "1-Page Portfolio / Landing Website",
      price: 6999,
      days: "3–5 working days",
      starting: false,
      includes: []
    },
    business: {
      id: "business",
      tag: "BUSINESS · 6–9 WORKING DAYS",
      name: "Professional Business Website",
      price: 11999,
      days: "6–9 working days",
      starting: false,
      includes: []
    },
    ecommerce: {
      id: "ecommerce",
      tag: "E-COMMERCE / CUSTOM · 10–14 WORKING DAYS",
      name: "E-commerce / Custom Web Platform",
      price: 14999,
      days: "10–14 working days",
      starting: true,
      includes: ["payment-gateway"]
    },
    signature: {
      id: "signature",
      tag: "SIGNATURE PRO · 15–18 WORKING DAYS",
      name: "Flagship Brand & Booking System",
      price: 19999,
      days: "15–18 working days",
      starting: true,
      includes: ["local-seo", "scroll-anim", "business-card", "payment-gateway"]
    }
  };

  const ADDONS = {
    "local-seo": { name: "Local SEO Setup", price: 1999 },
    "scroll-anim": { name: "Advanced Scroll Animations", price: 1499 },
    "business-card": { name: "Business Card Design", price: 999 },
    "payment-gateway": { name: "Payment Gateway Integration", price: 2499 }
  };

  function formatINR(num) {
    return "₹" + Number(num || 0).toLocaleString("en-IN");
  }

  function buildWhatsAppUrl(msg) {
    const num = String(config.whatsappNumber || "").replace(/\D/g, "");
    return "https://wa.me/" + num + "?text=" + encodeURIComponent(msg);
  }

  // Bind contact details from site-config.js
  document.querySelectorAll('[data-bind="phoneDisplay"]').forEach(function (el) {
    el.textContent = config.phoneDisplay;
  });
  document.querySelectorAll('[data-bind="email"]').forEach(function (el) {
    el.textContent = config.email;
  });

  const negCallLink = document.getElementById("negCallLink");
  const negEmailLink = document.getElementById("negEmailLink");
  if (negCallLink) {
    negCallLink.setAttribute("href", "tel:+" + String(config.whatsappNumber || "").replace(/\D/g, ""));
  }
  if (negEmailLink) {
    negEmailLink.setAttribute("href", "mailto:" + config.email);
  }

  // Whitelist-validated URL params (?plan=business&addons=local-seo,business-card)
  const params = new URLSearchParams(window.location.search);
  const rawPlan = params.get("plan");
  let activePlanId = Object.prototype.hasOwnProperty.call(PACKAGES, rawPlan) ? rawPlan : "business";
  let activeAddonIds = (params.get("addons") || "")
    .split(",")
    .map(function (s) { return s.trim(); })
    .filter(function (id) { return Object.prototype.hasOwnProperty.call(ADDONS, id); });

  // DOM references
  const swButtons = Array.from(document.querySelectorAll("#planSwitcher .sw-btn"));
  const bkPlanTag = document.getElementById("bkPlanTag");
  const bkPlanName = document.getElementById("bkPlanName");
  const bkTotalCost = document.getElementById("bkTotalCost");
  const bkBreakdownList = document.getElementById("bkBreakdownList");
  const bkHalfNow = document.getElementById("bkHalfNow");
  const bkHalfLater = document.getElementById("bkHalfLater");
  const payNowHero = document.getElementById("payNowHero");
  const payLaterHero = document.getElementById("payLaterHero");
  const razorpayBtnLabel = document.getElementById("razorpayBtnLabel");
  const razorpayPayBtn = document.getElementById("razorpayPayBtn");
  const bkDeliveryNote = document.getElementById("bkDeliveryNote");
  const negotiateWaBtn = document.getElementById("negotiateWaBtn");
  const bkFeedback = document.getElementById("bkFeedback");

  let currentOrder = null;

  function computeOrder() {
    const pkg = PACKAGES[activePlanId] || PACKAGES.business;
    const includedSet = new Set(pkg.includes);
    const paidAddons = [];
    let addonsTotal = 0;

    Array.from(new Set(activeAddonIds)).forEach(function (id) {
      if (ADDONS[id] && !includedSet.has(id)) {
        paidAddons.push({ id: id, name: ADDONS[id].name, price: ADDONS[id].price });
        addonsTotal += ADDONS[id].price;
      }
    });

    const total = pkg.price + addonsTotal;
    const halfNow = Math.ceil(total / 2);
    const halfLater = total - halfNow;

    return {
      pkg: pkg,
      paidAddons: paidAddons,
      total: total,
      halfNow: halfNow,
      halfLater: halfLater
    };
  }

  function renderOrder() {
    currentOrder = computeOrder();
    const o = currentOrder;

    swButtons.forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-plan") === o.pkg.id);
    });

    if (bkPlanTag) bkPlanTag.textContent = o.pkg.tag;
    if (bkPlanName) bkPlanName.textContent = o.pkg.name;
    if (bkTotalCost) bkTotalCost.textContent = formatINR(o.total) + (o.pkg.starting ? "+" : "");
    if (bkHalfNow) bkHalfNow.textContent = formatINR(o.halfNow);
    if (bkHalfLater) bkHalfLater.textContent = formatINR(o.halfLater);
    if (payNowHero) payNowHero.textContent = formatINR(o.halfNow);
    if (payLaterHero) payLaterHero.textContent = formatINR(o.halfLater);
    if (razorpayBtnLabel) {
      razorpayBtnLabel.textContent = "Pay 50% Advance via Razorpay (" + formatINR(o.halfNow) + ")";
    }
    if (bkDeliveryNote) bkDeliveryNote.textContent = o.pkg.days;

    if (bkBreakdownList) {
      bkBreakdownList.innerHTML = "";
      const waLabel =
        o.pkg.id === "ecommerce" ? "WhatsApp Ordering Option" : "WhatsApp Enquiry Integration";

      function appendRow(label, value, isInc) {
        const li = document.createElement("li");
        if (isInc) li.className = "is-inc";
        const sp = document.createElement("span");
        sp.textContent = label;
        const st = document.createElement("strong");
        st.textContent = value;
        li.appendChild(sp);
        li.appendChild(st);
        bkBreakdownList.appendChild(li);
      }

      appendRow(o.pkg.name, formatINR(o.pkg.price), false);
      appendRow(waLabel, "Included", true);
      if (o.pkg.id === "ecommerce") {
        appendRow("Payment Gateway Implementation", "Included", true);
      }
      if (o.pkg.id === "signature") {
        appendRow("Local SEO, Animations, Card & Payment Setup", "All Included", true);
      }
      o.paidAddons.forEach(function (a) {
        appendRow("+ " + a.name, formatINR(a.price), false);
      });
    }

    if (negotiateWaBtn) {
      const addonSummary = o.paidAddons.length
        ? "\nOptional Add-ons: " + o.paidAddons.map(function (a) { return a.name + " (" + formatINR(a.price) + ")"; }).join(", ")
        : "";
      const negMsg = [
        "Namaste Sagar Web Studio,",
        "I selected the " + o.pkg.name + " (" + formatINR(o.total) + ") on sagarwebstudio.in." + addonSummary,
        "",
        "Before paying the 50% advance (" + formatINR(o.halfNow) + "), I would like to discuss / negotiate the half payment or milestone terms with you.",
        "Please let me know when we can talk."
      ].join("\n");
      negotiateWaBtn.setAttribute("href", buildWhatsAppUrl(negMsg));
    }
  }

  swButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      const plan = btn.getAttribute("data-plan");
      if (Object.prototype.hasOwnProperty.call(PACKAGES, plan)) {
        activePlanId = plan;
        renderOrder();
      }
    });
  });

  renderOrder();

  // ============================================================
  // POST-PAYMENT CONFIRMATION SCREEN
  // (Never triggered by URL query params — only by verified
  // Razorpay cryptographic signature or explicit demo preview!)
  // ============================================================
  const checkoutView = document.getElementById("checkoutView");
  const paidView = document.getElementById("paidConfirmationView");

  function showPaidConfirmation(details) {
    const o = currentOrder || computeOrder();
    const isPreview = Boolean(details && details.isPreview);
    const clientName = (details && details.name) || "Valued Client";
    const payId = (details && details.paymentId) || "PENDING-VERIFICATION";
    const todayStr = new Date().toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });

    const pillEl = document.getElementById("rcStatusPill");
    const headEl = document.getElementById("rcHeading");
    if (pillEl) {
      pillEl.textContent = isPreview
        ? "DEMO PREVIEW ONLY — NOT A LIVE PAYMENT RECEIPT"
        : "VERIFIED HALF PAYMENT DONE · PROJECT SLOT CONFIRMED";
      pillEl.classList.toggle("is-preview", isPreview);
    }
    if (headEl) {
      headEl.textContent = isPreview
        ? "Preview: 50% Advance Confirmation Screen"
        : "50% Advance Payment Received!";
    }

    document.getElementById("rcClientName").textContent = clientName;
    document.getElementById("rcPaidAmount").textContent = formatINR(o.halfNow);
    document.getElementById("rcRemainingAmount").textContent = formatINR(o.halfLater);
    document.getElementById("rcPayId").textContent = payId;
    document.getElementById("rcDate").textContent = todayStr;
    document.getElementById("rcPackageName").textContent = o.pkg.name;
    document.getElementById("rcTotalValue").textContent = formatINR(o.total) + (o.pkg.starting ? " (starting)" : "");
    document.getElementById("rcTimeline").textContent = o.pkg.days + " (after content & images received)";

    const addonsRow = document.getElementById("rcAddonsRow");
    const addonsText = document.getElementById("rcAddonsText");
    if (o.paidAddons.length && addonsRow && addonsText) {
      addonsRow.hidden = false;
      addonsText.textContent = o.paidAddons
        .map(function (a) { return a.name + " (" + formatINR(a.price) + ")"; })
        .join(", ");
    } else if (addonsRow) {
      addonsRow.hidden = true;
    }

    const rcSendWaBtn = document.getElementById("rcSendWaBtn");
    if (rcSendWaBtn) {
      const confirmMsg = [
        "Namaste Sagar Web Studio,",
        isPreview
          ? "I am enquiring about booking my website with 50% advance:"
          : "I have completed the verified 50% advance payment for my website!",
        "",
        "Name: " + clientName,
        details && details.business ? "Business: " + details.business : "",
        "Package: " + o.pkg.name,
        o.paidAddons.length
          ? "Add-ons: " + o.paidAddons.map(function (a) { return a.name; }).join(", ")
          : "",
        "50% Advance: " + formatINR(o.halfNow),
        "Remaining Balance (After Work Complete): " + formatINR(o.halfLater),
        isPreview ? "" : "Razorpay Payment ID: " + payId,
        "",
        "Please confirm so I can share my business content & photos."
      ]
        .filter(Boolean)
        .join("\n");
      rcSendWaBtn.setAttribute("href", buildWhatsAppUrl(confirmMsg));
    }

    if (checkoutView) checkoutView.hidden = true;
    if (paidView) paidView.hidden = false;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const rcPrintBtn = document.getElementById("rcPrintBtn");
  if (rcPrintBtn) {
    rcPrintBtn.addEventListener("click", function () {
      window.print();
    });
  }

  // ============================================================
  // SECURE SERVER-VERIFIED RAZORPAY CHECKOUT HANDLER
  // ============================================================
  const bookingForm = document.getElementById("bookingForm");
  const rzpPreviewModal = document.getElementById("rzpPreviewModal");
  const closeRzpModal = document.getElementById("closeRzpModal");
  const simulateSuccessBtn = document.getElementById("simulateSuccessBtn");
  const rzpFallbackWaBtn = document.getElementById("rzpFallbackWaBtn");

  function loadRazorpayScript(callback) {
    if (window.Razorpay) {
      callback();
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = callback;
    script.onerror = function () {
      setPayStatus("Could not load Razorpay right now. Please contact us on WhatsApp.", true);
    };
    document.body.appendChild(script);
  }

  function setPayStatus(msg, isError) {
    if (!bkFeedback) return;
    bkFeedback.style.color = isError ? "#b91c1c" : "#166534";
    bkFeedback.textContent = msg;
  }

  function closeModal() {
    if (!rzpPreviewModal) return;
    rzpPreviewModal.hidden = true;
    rzpPreviewModal.setAttribute("aria-hidden", "true");
  }

  if (closeRzpModal) closeRzpModal.addEventListener("click", closeModal);
  if (rzpPreviewModal) {
    rzpPreviewModal.addEventListener("click", function (e) {
      if (e.target === rzpPreviewModal) closeModal();
    });
  }

  let pendingClient = null;
  let lastSubmitAt = 0;

  if (simulateSuccessBtn) {
    simulateSuccessBtn.addEventListener("click", function () {
      closeModal();
      showPaidConfirmation({
        isPreview: true,
        name: (pendingClient && pendingClient.name) || "Client",
        business: pendingClient && pendingClient.business,
        paymentId: "DEMO-PREVIEW-ONLY"
      });
    });
  }

  if (bookingForm) {
    bookingForm.addEventListener("submit", async function (e) {
      e.preventDefault();
      setPayStatus("", true);

      // Anti-bot honeypot check
      const hp = document.getElementById("bkWebsiteHp");
      if (hp && hp.value.trim() !== "") return;

      // Basic rate-limit cooldown (3 seconds between submit attempts)
      const now = Date.now();
      if (now - lastSubmitAt < 3000) {
        setPayStatus("Please wait a moment before submitting again.", true);
        return;
      }
      lastSubmitAt = now;

      const name = document.getElementById("bkName").value.trim().slice(0, 80);
      const phone = document.getElementById("bkPhone").value.trim().slice(0, 20);
      const email = document.getElementById("bkEmail").value.trim().slice(0, 120);
      const business = document.getElementById("bkBusiness").value.trim().slice(0, 100);

      if (!name) {
        setPayStatus("Please enter your full name.", true);
        document.getElementById("bkName").focus();
        return;
      }
      if (!phone || phone.replace(/\D/g, "").length < 10) {
        setPayStatus("Please enter a valid 10-digit WhatsApp / phone number.", true);
        document.getElementById("bkPhone").focus();
        return;
      }
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setPayStatus("Please enter a valid email address for your receipt.", true);
        document.getElementById("bkEmail").focus();
        return;
      }

      pendingClient = { name: name, phone: phone, email: email, business: business };
      const o = currentOrder || computeOrder();

      // 1. Try Tamper-Proof Server Order API (/api/create-order -> /api/verify-payment)
      if (window.location.protocol.startsWith("http")) {
        if (razorpayPayBtn) razorpayPayBtn.disabled = true;
        setPayStatus("Creating secure payment order...", false);
        try {
          const orderRes = await fetch("/api/create-order", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              planId: o.pkg.id,
              addonIds: o.paidAddons.map(function (a) { return a.id; }),
              name: name,
              phone: phone,
              email: email,
              business: business,
              website_hp: ""
            })
          });

          if (orderRes.ok) {
            const orderData = await orderRes.json();
            if (orderData && orderData.configured && orderData.orderId && orderData.keyId) {
              setPayStatus("", false);
              loadRazorpayScript(function () {
                const rzp = new window.Razorpay({
                  key: orderData.keyId,
                  order_id: orderData.orderId,
                  amount: orderData.amountPaise,
                  currency: orderData.currency || "INR",
                  name: "Sagar Web Studio",
                  description: "50% Advance — " + orderData.planName,
                  prefill: { name: name, email: email, contact: phone },
                  theme: { color: (config.razorpay && config.razorpay.themeColor) || "#C85A32" },
                  handler: async function (response) {
                    setPayStatus("Verifying payment signature with server...", false);
                    try {
                      const verifyRes = await fetch("/api/verify-payment", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          razorpay_order_id: response.razorpay_order_id,
                          razorpay_payment_id: response.razorpay_payment_id,
                          razorpay_signature: response.razorpay_signature
                        })
                      });
                      const verifyData = await verifyRes.json();
                      if (verifyRes.ok && verifyData.verified) {
                        showPaidConfirmation({
                          isPreview: false,
                          name: name,
                          business: business,
                          paymentId: verifyData.paymentId
                        });
                      } else {
                        setPayStatus(
                          "Payment verification failed. If money was debited, share Reference " +
                            response.razorpay_payment_id +
                            " on WhatsApp.",
                          true
                        );
                      }
                    } catch (err) {
                      setPayStatus(
                        "Could not verify receipt right now. Please share Payment ID " +
                          response.razorpay_payment_id +
                          " on WhatsApp.",
                        true
                      );
                    } finally {
                      if (razorpayPayBtn) razorpayPayBtn.disabled = false;
                    }
                  },
                  modal: {
                    ondismiss: function () {
                      if (razorpayPayBtn) razorpayPayBtn.disabled = false;
                    }
                  }
                });
                rzp.open();
              });
              return;
            }
          }
        } catch (err) {
          // API not deployed yet (e.g. local file preview) — fall through cleanly
        } finally {
          if (razorpayPayBtn) razorpayPayBtn.disabled = false;
          setPayStatus("", false);
        }
      }

      // 2. Fallback: Direct Razorpay Payment Link (if configured in site-config.js)
      const rzpCfg = config.razorpay || {};
      const directLink =
        rzpCfg.paymentLinks && String(rzpCfg.paymentLinks[o.pkg.id] || "").trim();
      if (directLink) {
        window.open(directLink, "_blank", "noopener,noreferrer");
        setPayStatus(
          "Razorpay payment page opened. Once paid, send your payment ID on WhatsApp for studio confirmation.",
          false
        );
        return;
      }

      // 3. Setup Preview Modal (shown only before Razorpay server keys are added)
      document.getElementById("rzpModalAmount").textContent = formatINR(o.halfNow);
      document.getElementById("rzpModalPlan").textContent = o.pkg.name;

      const waPayMsg = [
        "Namaste Sagar Web Studio,",
        "I am ready to pay the 50% advance (" + formatINR(o.halfNow) + ") to start my project.",
        "",
        "Name: " + name,
        "Phone: " + phone,
        "Email: " + email,
        business ? "Business: " + business : "",
        "Package: " + o.pkg.name + " (Total " + formatINR(o.total) + ")",
        "Other half (" + formatINR(o.halfLater) + ") after work complete.",
        "",
        "Please share your official Razorpay / UPI payment link."
      ]
        .filter(Boolean)
        .join("\n");

      if (rzpFallbackWaBtn) {
        rzpFallbackWaBtn.setAttribute("href", buildWhatsAppUrl(waPayMsg));
      }

      if (rzpPreviewModal) {
        rzpPreviewModal.hidden = false;
        rzpPreviewModal.setAttribute("aria-hidden", "false");
      }
    });
  }
})();
