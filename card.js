(function () {
  "use strict";

  const config = window.SITE_CONFIG || {
    name: "Sagar",
    domain: "SAGAR WEB STUDIO",
    tagline: "Web Design, Development & SEO • India",
    whatsappNumber: "917848998149",
    phoneDisplay: "+91 78489 98149",
    email: "sagarwebstudio02@gmail.com",
    instagramHandle: "sagar_webstudio",
    instagramUrl: "https://www.instagram.com/sagar_webstudio/",
    location: "India",
    featuredProjectDomain: "ezeevent.in"
  };

  const siteUrl = "https://" + String(config.domain || "SAGAR WEB STUDIO").replace(/^https?:\/\//, "");
  const cleanWa = String(config.whatsappNumber || "").replace(/\D/g, "");
  const instaDisplay = "@" + String(config.instagramHandle || "sagar_webstudio").replace(/^@/, "");
  const waHref =
    "https://wa.me/" +
    cleanWa +
    "?text=" +
    encodeURIComponent(
      "Namaste " + config.name + ", I viewed your business card (" + config.domain + ") and would like to discuss a website."
    );

  // 1. Bind text & links from site-config.js
  const bindings = {
    name: config.name,
    domain: config.domain,
    phoneDisplay: config.phoneDisplay,
    email: config.email,
    instagramDisplay: instaDisplay,
    featuredProjectDomain: config.featuredProjectDomain
  };

  document.querySelectorAll("[data-bind]").forEach(function (el) {
    const key = el.getAttribute("data-bind");
    if (key && bindings[key]) el.textContent = bindings[key];
  });

  document.querySelectorAll("[data-whatsapp-link]").forEach(function (a) {
    a.setAttribute("href", waHref);
    a.setAttribute("target", "_blank");
    a.setAttribute("rel", "noopener noreferrer");
  });

  document.querySelectorAll("[data-email-link]").forEach(function (a) {
    a.setAttribute("href", "mailto:" + config.email);
  });

  document.querySelectorAll("[data-instagram-link]").forEach(function (a) {
    a.setAttribute("href", config.instagramUrl);
  });

  document.querySelectorAll("[data-site-link]").forEach(function (a) {
    a.setAttribute("href", siteUrl);
  });

  // 2. Render crisp vector QR code on back side
  const qrMount = document.getElementById("qrMount");
  if (qrMount && window.QRLite) {
    qrMount.innerHTML = window.QRLite.toSvg(siteUrl, {
      fg: "#171412",
      bg: "transparent",
      quiet: 1
    });
  }

  // 3. Front / Back 3D Flip Controls
  const cardFlipper = document.getElementById("cardFlipper");
  const flipCardBtn = document.getElementById("flipCardBtn");
  const sideButtons = Array.from(document.querySelectorAll("[data-card-side]"));

  function setCardSide(side) {
    if (!cardFlipper) return;
    const isBack = side === "back";
    cardFlipper.classList.toggle("is-flipped", isBack);
    sideButtons.forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-card-side") === side);
    });
  }

  function toggleFlip() {
    if (!cardFlipper) return;
    setCardSide(cardFlipper.classList.contains("is-flipped") ? "front" : "back");
  }

  sideButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      setCardSide(btn.getAttribute("data-card-side") || "front");
    });
  });

  if (cardFlipper) {
    cardFlipper.addEventListener("click", function (e) {
      if (e.target.closest("a")) return;
      toggleFlip();
    });
    cardFlipper.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggleFlip();
      }
    });
  }

  if (flipCardBtn) {
    flipCardBtn.addEventListener("click", toggleFlip);
  }

  // 4. Subtle foil light sheen on desktop hover
  if (window.matchMedia("(pointer: fine)").matches) {
    document.querySelectorAll(".bcard").forEach(function (card) {
      card.addEventListener("mousemove", function (e) {
        const rect = card.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        card.style.setProperty("--sx", x.toFixed(1) + "%");
        card.style.setProperty("--sy", y.toFixed(1) + "%");
      });
    });
  }

  // 5. Save Contact (.vcf vCard)
  const vcardBtn = document.getElementById("saveVcardBtn");
  const statusEl = document.getElementById("cardStatus");
  let statusTimer = null;

  if (vcardBtn) {
    vcardBtn.addEventListener("click", function () {
      const vcard = [
        "BEGIN:VCARD",
        "VERSION:3.0",
        "FN:" + config.name + " (Sagar Web Studio)",
        "N:" + config.name + ";;;;",
        "ORG:Sagar Web Studio (" + config.domain + ")",
        "TITLE:Web Designer, Developer & SEO Specialist",
        "TEL;TYPE=CELL,VOICE:+" + cleanWa,
        "EMAIL;TYPE=INTERNET:" + config.email,
        "URL:" + siteUrl,
        "NOTE:Featured Live Work: " + config.featuredProjectDomain + " | Instagram: " + instaDisplay,
        "END:VCARD"
      ].join("\r\n");

      const blob = new Blob([vcard], { type: "text/vcard;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "Sagar-Web-Studio.vcf";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      if (statusEl) {
        statusEl.textContent = "Contact saved to downloads (.vcf).";
        clearTimeout(statusTimer);
        statusTimer = setTimeout(function () {
          statusEl.textContent = "";
        }, 3500);
      }
    });
  }
})();
