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
    location: "India (Serving businesses across all Indian cities)",
    featuredProjectUrl: "https://ezeevent.in",
    featuredProjectDomain: "ezeevent.in",
    defaultWhatsappMessage:
      "Namaste Sagar, I saw your portfolio on sagarwebstudio.in and would like to discuss a website for my business."
  };

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;

  function buildWhatsAppUrl(message) {
    const cleanNumber = String(config.whatsappNumber || "").replace(/\D/g, "");
    return "https://wa.me/" + cleanNumber + "?text=" + encodeURIComponent(message || config.defaultWhatsappMessage);
  }

  function formatINR(num) {
    return "₹" + Number(num || 0).toLocaleString("en-IN");
  }

  // ============================================================
  // 1. CINEMATIC PRELOADER CURTAIN
  // ============================================================
  const preloader = document.getElementById("preloader");
  const preloaderFill = document.getElementById("preloaderFill");
  const preloaderCount = document.getElementById("preloaderCount");

  if (preloader) {
    const alreadyShown = sessionStorage.getItem("sagar_preloader_seen") === "1";
    if (reducedMotion || alreadyShown) {
      preloader.classList.add("is-done");
    } else {
      document.body.classList.add("is-loading");
      const start = performance.now();
      const duration = 950;
      function tickPreloader(now) {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        const pct = Math.round(eased * 100);
        if (preloaderFill) preloaderFill.style.width = pct + "%";
        if (preloaderCount) preloaderCount.textContent = String(pct).padStart(2, "0") + "%";
        if (progress < 1) {
          requestAnimationFrame(tickPreloader);
        } else {
          sessionStorage.setItem("sagar_preloader_seen", "1");
          setTimeout(function () {
            preloader.classList.add("is-done");
            document.body.classList.remove("is-loading");
          }, 140);
        }
      }
      requestAnimationFrame(tickPreloader);
    }
  }

  // ============================================================
  // 2. SMOOTH PAGE TRANSITION CURTAIN (MULTI-PAGE LINKS + BFCACHE SAFE)
  // ============================================================
  const pageCurtain = document.getElementById("pageCurtain");
  if (pageCurtain) {
    // Always clear curtain if user navigates back via browser Back button (bfcache)
    window.addEventListener("pageshow", function () {
      pageCurtain.classList.remove("is-entering");
    });

    if (!reducedMotion) {
      document.querySelectorAll("a[data-page-link]").forEach(function (link) {
        link.addEventListener("click", function (e) {
          const href = link.getAttribute("href");
          if (!href || href.startsWith("#") || e.metaKey || e.ctrlKey || e.shiftKey) return;
          e.preventDefault();
          pageCurtain.classList.add("is-entering");
          setTimeout(function () {
            window.location.href = href;
          }, 340);
        });
      });
    }
  }

  // ============================================================
  // 3. BIND CONFIG DATA & LINKS
  // ============================================================
  const bindings = {
    name: config.name,
    domain: config.domain,
    tagline: config.tagline,
    phoneDisplay: config.phoneDisplay,
    email: config.email,
    instagramDisplay: "@" + String(config.instagramHandle || "").replace(/^@/, ""),
    location: config.location,
    featuredProjectDomain: config.featuredProjectDomain
  };

  document.querySelectorAll("[data-bind]").forEach(function (el) {
    const key = el.getAttribute("data-bind");
    if (key && bindings[key]) el.textContent = bindings[key];
  });

  document.querySelectorAll("[data-whatsapp-link]").forEach(function (link) {
    const customMsg = link.getAttribute("data-whatsapp-message");
    link.setAttribute("href", buildWhatsAppUrl(customMsg));
    link.setAttribute("target", "_blank");
    link.setAttribute("rel", "noopener noreferrer");
  });

  document.querySelectorAll("[data-email-link]").forEach(function (link) {
    link.setAttribute("href", "mailto:" + config.email);
  });

  document.querySelectorAll("[data-instagram-link]").forEach(function (link) {
    link.setAttribute("href", config.instagramUrl);
  });

  document.querySelectorAll("[data-project-link]").forEach(function (link) {
    link.setAttribute("href", config.featuredProjectUrl);
  });

  const yearEl = document.getElementById("currentYear");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // ============================================================
  // 4. MOBILE MENU TOGGLE
  // ============================================================
  const menuToggle = document.getElementById("menuToggle");
  const mobileNav = document.getElementById("mobileNav");
  if (menuToggle && mobileNav) {
    menuToggle.addEventListener("click", function () {
      const open = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!open));
      mobileNav.hidden = open;
    });

    mobileNav.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        menuToggle.setAttribute("aria-expanded", "false");
        mobileNav.hidden = true;
      });
    });
  }

  // ============================================================
  // 5. INTERACTIVE AMBIENT PARTICLE CONSTELLATION CANVAS
  // ============================================================
  const ambientCanvas = document.getElementById("ambientCanvas");
  if (ambientCanvas && !reducedMotion) {
    const ctx = ambientCanvas.getContext("2d");
    let cw = 0;
    let ch = 0;
    const mouse = { x: -999, y: -999 };
    const isDarkCanvas = ambientCanvas.hasAttribute("data-dark-canvas");

    function resizeCanvas() {
      const parent = ambientCanvas.parentElement;
      if (!parent) return;
      cw = ambientCanvas.width = parent.clientWidth;
      ch = ambientCanvas.height = parent.clientHeight;
    }
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    const count = window.innerWidth <= 768 ? 14 : Math.min(40, Math.max(20, Math.floor(window.innerWidth / 34)));
    const nodes = [];
    for (let i = 0; i < count; i++) {
      nodes.push({
        x: Math.random() * cw,
        y: Math.random() * ch,
        vx: (Math.random() - 0.5) * 0.42,
        vy: (Math.random() - 0.5) * 0.42,
        r: 1.4 + Math.random() * 1.9
      });
    }

    ambientCanvas.parentElement.addEventListener("mousemove", function (e) {
      const rect = ambientCanvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    });
    ambientCanvas.parentElement.addEventListener("mouseleave", function () {
      mouse.x = -999;
      mouse.y = -999;
    });

    // Pause canvas loop automatically when scrolled offscreen to keep mobile 60fps smooth
    let canvasVisible = true;
    let canvasRaf = 0;
    if ("IntersectionObserver" in window) {
      const cObs = new IntersectionObserver(
        function (entries) {
          canvasVisible = entries[0].isIntersecting;
          if (canvasVisible && !canvasRaf) {
            canvasRaf = requestAnimationFrame(animateCanvas);
          }
        },
        { threshold: 0.01 }
      );
      cObs.observe(ambientCanvas.parentElement);
    }

    function animateCanvas() {
      canvasRaf = 0;
      if (!canvasVisible || document.hidden) return;
      ctx.clearRect(0, 0, cw, ch);
      const dotColor = isDarkCanvas ? "rgba(196, 181, 253, 0.55)" : "rgba(200, 90, 50, 0.36)";
      const lineRgb = isDarkCanvas ? "168, 127, 251" : "200, 90, 50";

      for (let i = 0; i < nodes.length; i++) {
        const p = nodes[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > cw) p.vx *= -1;
        if (p.y < 0 || p.y > ch) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = dotColor;
        ctx.fill();

        for (let j = i + 1; j < nodes.length; j++) {
          const q = nodes[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 130) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = "rgba(" + lineRgb + "," + ((1 - dist / 130) * 0.16).toFixed(3) + ")";
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }

        const md = Math.hypot(p.x - mouse.x, p.y - mouse.y);
        if (md < 165) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = "rgba(" + lineRgb + "," + ((1 - md / 165) * 0.32).toFixed(3) + ")";
          ctx.lineWidth = 1.1;
          ctx.stroke();
        }
      }
      canvasRaf = requestAnimationFrame(animateCanvas);
    }
    canvasRaf = requestAnimationFrame(animateCanvas);
  }

  // ============================================================
  // 6. CUSTOM FLUID CURSOR WITH CONTEXTUAL LABELS (DESKTOP)
  // ============================================================
  const cursorRing = document.getElementById("cursorRing");
  if (cursorRing && finePointer && !reducedMotion && window.innerWidth > 1120) {
    const labelEl = cursorRing.querySelector("span");
    let cx = -100;
    let cy = -100;
    let tx = -100;
    let ty = -100;

    document.addEventListener("mousemove", function (e) {
      tx = e.clientX;
      ty = e.clientY;
      cursorRing.classList.add("is-visible");
    });

    document.addEventListener("mouseleave", function () {
      cursorRing.classList.remove("is-visible");
    });

    document.querySelectorAll("[data-cursor]").forEach(function (el) {
      el.addEventListener("mouseenter", function () {
        if (labelEl) labelEl.textContent = el.getAttribute("data-cursor") || "VIEW";
        cursorRing.classList.add("is-label");
      });
      el.addEventListener("mouseleave", function () {
        cursorRing.classList.remove("is-label");
      });
    });

    function moveCursor() {
      cx += (tx - cx) * 0.2;
      cy += (ty - cy) * 0.2;
      cursorRing.style.transform =
        "translate(" +
        (cx - cursorRing.offsetWidth / 2).toFixed(1) +
        "px, " +
        (cy - cursorRing.offsetHeight / 2).toFixed(1) +
        "px)";
      requestAnimationFrame(moveCursor);
    }
    requestAnimationFrame(moveCursor);
  }

  // ============================================================
  // 7. SCROLL PROGRESS, PARALLAX, SIDE RAIL & STICKY STORY DECK
  // ============================================================
  const progressBar = document.getElementById("scrollProgress");
  const header = document.querySelector(".site-header");
  const parallaxLayers = Array.from(document.querySelectorAll(".parallax-layer"));
  const railDots = Array.from(document.querySelectorAll(".rail-dot[data-section]"));
  const trackedSections = Array.from(document.querySelectorAll("[data-track-section]"));

  // Sticky 4-view scroll story elements
  const storySteps = Array.from(document.querySelectorAll("[data-story-step]"));
  const storyViews = Array.from(document.querySelectorAll("[data-story-view]"));
  const storyPills = Array.from(document.querySelectorAll("#storyPills span"));
  const storyIndexLabel = document.getElementById("storyIndexLabel");
  const storyBigNum = document.getElementById("storyBigNum");
  const storyPhaseTitle = document.getElementById("storyPhaseTitle");
  const storyPhaseTime = document.getElementById("storyPhaseTime");
  let lastStoryIdx = -1;

  function setActiveStory(idx) {
    storySteps.forEach(function (s, i) {
      s.classList.toggle("is-active", i === idx);
    });
    storyViews.forEach(function (v, i) {
      v.classList.toggle("is-active", i === idx);
    });
    storyPills.forEach(function (p, i) {
      p.classList.toggle("is-active", i <= idx);
    });
    if (storyIndexLabel) {
      storyIndexLabel.textContent = "0" + (idx + 1) + " / 0" + storyViews.length;
    }
    if (idx !== lastStoryIdx) {
      lastStoryIdx = idx;
      const stepEl = storySteps[idx];
      if (storyBigNum) {
        storyBigNum.classList.add("is-ticking");
        setTimeout(function () {
          storyBigNum.textContent = "0" + (idx + 1);
          storyBigNum.classList.remove("is-ticking");
        }, 120);
      }
      if (storyPhaseTitle && stepEl) {
        const pt = stepEl.getAttribute("data-phase-title");
        if (pt) storyPhaseTitle.textContent = pt;
      }
      if (storyPhaseTime && stepEl) {
        const tm = stepEl.getAttribute("data-phase-time");
        if (tm) storyPhaseTime.textContent = tm;
      }
    }
  }

  storySteps.forEach(function (step, idx) {
    step.addEventListener("click", function () {
      setActiveStory(idx);
    });
  });

  let scrollTicking = false;
  function onScrollFrame() {
    scrollTicking = false;
    const scrollY = window.scrollY || window.pageYOffset;
    const vh = window.innerHeight;
    const docHeight = document.documentElement.scrollHeight - vh;

    if (progressBar && docHeight > 0) {
      progressBar.style.width = Math.min(100, Math.max(0, (scrollY / docHeight) * 100)) + "%";
    }

    if (header) {
      header.classList.toggle("is-scrolled", scrollY > 18);
    }

    // Layered Parallax on Client Devices
    if (!reducedMotion && window.innerWidth > 768) {
      parallaxLayers.forEach(function (el) {
        const rect = el.getBoundingClientRect();
        if (rect.bottom < -80 || rect.top > vh + 80) return;
        const speed = Number(el.getAttribute("data-parallax")) || 0;
        const p = (rect.top + rect.height / 2 - vh / 2) / vh;
        el.style.setProperty("--py", (p * speed * -1).toFixed(1) + "px");
      });
    }

    // Active Side Rail Dot & Top Navbar Section Highlight (Home / Pricing / Contact)
    if (trackedSections.length) {
      let currentId = trackedSections[0].getAttribute("data-track-section");
      trackedSections.forEach(function (sec) {
        const rect = sec.getBoundingClientRect();
        if (rect.top <= vh * 0.42) {
          currentId = sec.getAttribute("data-track-section");
        }
      });
      if (scrollY + vh >= document.documentElement.scrollHeight - 24) {
        currentId = trackedSections[trackedSections.length - 1].getAttribute("data-track-section");
      }

      if (railDots.length) {
        railDots.forEach(function (dot) {
          dot.classList.toggle("is-active", dot.getAttribute("data-section") === currentId);
        });
      }

      const navLinks = document.querySelectorAll(".main-nav a");
      const homeNavLink = document.querySelector('.main-nav a[href="index.html"]');
      if (homeNavLink && navLinks.length) {
        const matchingAnchor = document.querySelector('.main-nav a[href="#' + currentId + '"]');
        navLinks.forEach(function (link) {
          if (matchingAnchor) {
            link.classList.toggle("is-current", link === matchingAnchor);
          } else {
            link.classList.toggle("is-current", link === homeNavLink);
          }
        });
      }
    }

    // Sticky Story Deck Scroll Sync
    if (storySteps.length && storyViews.length) {
      let bestIdx = 0;
      let bestDist = Infinity;
      const anchorY = vh * 0.44;
      storySteps.forEach(function (step, idx) {
        const rect = step.getBoundingClientRect();
        const center = rect.top + rect.height / 2;
        const d = Math.abs(center - anchorY);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = idx;
        }
      });
      setActiveStory(bestIdx);
    }
  }

  window.addEventListener(
    "scroll",
    function () {
      if (!scrollTicking) {
        scrollTicking = true;
        requestAnimationFrame(onScrollFrame);
      }
    },
    { passive: true }
  );
  onScrollFrame();

  // ============================================================
  // 8. INTERSECTION REVEAL & METRIC COUNT-UP
  // ============================================================
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reducedMotion) {
    const obs = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.02, rootMargin: "0px 0px -10px 0px" }
    );
    revealEls.forEach(function (el) {
      obs.observe(el);
    });
    // Guarantee any tall element already in viewport reveals on mobile immediately
    setTimeout(function () {
      const vh = window.innerHeight;
      revealEls.forEach(function (el) {
        const r = el.getBoundingClientRect();
        if (r.top < vh * 0.96) el.classList.add("is-visible");
      });
    }, 350);
  } else {
    revealEls.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  if (!reducedMotion) {
    document.querySelectorAll("[data-count]").forEach(function (el) {
      const target = Number(el.getAttribute("data-count")) || 0;
      if (target <= 1) return;
      const startTime = performance.now();
      const dur = 1000;
      function step(now) {
        const t = Math.min(1, (now - startTime) / dur);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = String(Math.round(target * eased));
        if (t < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }

  // ============================================================
  // 9. 3D HERO TILT, MAGNETIC BUTTONS & SEO SPOTLIGHT GLOW
  // ============================================================
  const heroStage = document.getElementById("heroStage");
  const heroTilt = document.getElementById("heroTilt");
  if (!reducedMotion && finePointer && heroStage && heroTilt) {
    heroStage.addEventListener("mousemove", function (e) {
      const r = heroStage.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      heroTilt.style.transform =
        "rotateY(" + (x * 10).toFixed(2) + "deg) rotateX(" + (-y * 8).toFixed(2) + "deg)";
    });
    heroStage.addEventListener("mouseleave", function () {
      heroTilt.style.transform = "rotateY(0deg) rotateX(0deg)";
    });
  }

  if (!reducedMotion && finePointer) {
    document.querySelectorAll(".magnetic").forEach(function (btn) {
      btn.addEventListener("mousemove", function (e) {
        const r = btn.getBoundingClientRect();
        const dx = (e.clientX - r.left - r.width / 2) * 0.14;
        const dy = (e.clientY - r.top - r.height / 2) * 0.14;
        btn.style.transform = "translate(" + dx.toFixed(1) + "px, " + dy.toFixed(1) + "px)";
      });
      btn.addEventListener("mouseleave", function () {
        btn.style.transform = "";
      });
    });

    document.querySelectorAll(".seo-card").forEach(function (card) {
      card.addEventListener("mousemove", function (e) {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", e.clientX - r.left + "px");
        card.style.setProperty("--my", e.clientY - r.top + "px");
      });
    });
  }

  // ============================================================
  // 10. SMOOTH DRAGGABLE BEFORE / AFTER COMPARISON SLIDER (0%–100%)
  // ============================================================
  const compareShell = document.getElementById("compareShell");
  const compareRange = document.getElementById("compareRange");
  const comparePills = Array.from(document.querySelectorAll(".compare-pill[data-compare-jump]"));

  if (compareShell && compareRange) {
    let currentPos = Number(compareRange.value) || 48;
    let targetPos = currentPos;
    let compareAnimId = null;

    function syncComparePills(val) {
      comparePills.forEach(function (pill) {
        const jump = Number(pill.getAttribute("data-compare-jump"));
        const match =
          (jump === 0 && val <= 4) ||
          (jump === 100 && val >= 96) ||
          (jump === 50 && val > 4 && val < 96);
        pill.classList.toggle("is-active", match);
      });
    }

    function applyPos(val) {
      const clamped = Math.min(100, Math.max(0, val));
      compareShell.style.setProperty("--pos", clamped.toFixed(2) + "%");
      compareShell.classList.toggle("is-edge", clamped <= 2 || clamped >= 98);
      compareRange.value = clamped.toFixed(1);
      syncComparePills(clamped);
    }

    function tickCompare() {
      const diff = targetPos - currentPos;
      if (Math.abs(diff) < 0.08 || reducedMotion) {
        currentPos = targetPos;
        applyPos(currentPos);
        compareAnimId = null;
        return;
      }
      currentPos += diff * 0.22;
      applyPos(currentPos);
      compareAnimId = requestAnimationFrame(tickCompare);
    }

    function slideCompareTo(val) {
      targetPos = Math.min(100, Math.max(0, Number(val)));
      if (!compareAnimId) {
        compareAnimId = requestAnimationFrame(tickCompare);
      }
    }

    // Smooth pointer dragging anywhere on the comparison card (mouse + touch)
    let isDraggingCompare = false;
    function pointerToPercent(clientX) {
      const rect = compareShell.getBoundingClientRect();
      return ((clientX - rect.left) / rect.width) * 100;
    }

    compareShell.addEventListener("pointerdown", function (e) {
      isDraggingCompare = true;
      compareShell.setPointerCapture && compareShell.setPointerCapture(e.pointerId);
      slideCompareTo(pointerToPercent(e.clientX));
    });

    compareShell.addEventListener("pointermove", function (e) {
      if (!isDraggingCompare) return;
      slideCompareTo(pointerToPercent(e.clientX));
    });

    function endDrag() {
      isDraggingCompare = false;
    }
    compareShell.addEventListener("pointerup", endDrag);
    compareShell.addEventListener("pointercancel", endDrag);

    // Keyboard & accessible range input support
    compareRange.addEventListener("input", function () {
      slideCompareTo(compareRange.value);
    });

    // Quick-jump buttons (Full After / 50-50 / Full Before)
    comparePills.forEach(function (pill) {
      pill.addEventListener("click", function () {
        slideCompareTo(pill.getAttribute("data-compare-jump"));
      });
    });

    applyPos(currentPos);
  }

  // ============================================================
  // 11. LIVE GOOGLE SEARCH (SERP) PREVIEW SIMULATOR
  // ============================================================
  const serpBiz = document.getElementById("serpBiz");
  const serpCity = document.getElementById("serpCity");
  const serpQueryText = document.getElementById("serpQueryText");
  const serpUrlText = document.getElementById("serpUrlText");
  const serpTitleText = document.getElementById("serpTitleText");
  const serpDescText = document.getElementById("serpDescText");

  function updateSerpPreview() {
    if (!serpBiz || !serpCity) return;
    const biz = serpBiz.value.trim() || "Wedding Event Planner";
    const city = serpCity.value.trim() || "Jaipur";
    const slug = city.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "india";

    if (serpQueryText) serpQueryText.textContent = "best " + biz.toLowerCase() + " in " + city.toLowerCase();
    if (serpUrlText) serpUrlText.textContent = "https://yourbrand.in › " + slug + "-services";
    if (serpTitleText) serpTitleText.textContent = "Best " + biz + " in " + city + " | Instant WhatsApp Quote";
    if (serpDescText) {
      serpDescText.textContent =
        "Trusted " +
        biz.toLowerCase() +
        " serving " +
        city +
        " & nearby areas. Explore verified packages, transparent ₹ pricing, real work gallery, and book directly on WhatsApp.";
    }
  }

  if (serpBiz && serpCity) {
    serpBiz.addEventListener("input", updateSerpPreview);
    serpCity.addEventListener("input", updateSerpPreview);
    updateSerpPreview();
  }

  // ============================================================
  // 12. INTERACTIVE ₹ WEBSITE COST CALCULATOR (sagarwebstudio.in)
  // ============================================================
  const baseBtns = Array.from(document.querySelectorAll("#estBaseOptions .est-chip"));
  const addonBtns = Array.from(document.querySelectorAll("#estAddonOptions .est-chip"));
  const estTotalDisplay = document.getElementById("estTotalDisplay");
  const estDaysDisplay = document.getElementById("estDaysDisplay");
  const estSummaryList = document.getElementById("estSummaryList");
  const estWhatsappBtn = document.getElementById("estWhatsappBtn");
  const estBookingBtn = document.getElementById("estBookingBtn");

  if (baseBtns.length && estTotalDisplay) {
    let currentDisplayedPrice = 11999;
    const selectedAddonIds = new Set();

    // Store original add-on button labels for clean toggling
    addonBtns.forEach(function (btn) {
      btn.setAttribute("data-orig-label", btn.textContent.trim());
    });

    function animatePriceTo(target) {
      if (reducedMotion) {
        estTotalDisplay.textContent = formatINR(target);
        currentDisplayedPrice = target;
        return;
      }
      const startVal = currentDisplayedPrice;
      const startTime = performance.now();
      const dur = 300;
      function frame(now) {
        const t = Math.min(1, (now - startTime) / dur);
        const eased = 1 - Math.pow(1 - t, 3);
        const val = Math.round(startVal + (target - startVal) * eased);
        estTotalDisplay.textContent = formatINR(val);
        if (t < 1) {
          requestAnimationFrame(frame);
        } else {
          currentDisplayedPrice = target;
        }
      }
      requestAnimationFrame(frame);
    }

    function recalcEstimate() {
      const selectedBase =
        baseBtns.find(function (b) {
          return b.classList.contains("is-selected");
        }) || baseBtns[0];

      const baseId = selectedBase.getAttribute("data-base-id") || "business";
      const baseName = selectedBase.getAttribute("data-base-name") || "Business · Professional Business Website";
      const basePrice = Number(selectedBase.getAttribute("data-base-price")) || 0;
      const days = selectedBase.getAttribute("data-base-days") || "6–9 working days";
      const includedIds = new Set(
        (selectedBase.getAttribute("data-includes") || "")
          .split(",")
          .map(function (s) { return s.trim(); })
          .filter(Boolean)
      );

      // Sync add-on chip UI & guarantee zero duplicate charges for already-included features
      const selectedAddons = [];
      const includedAddonNames = [];
      let addonsTotal = 0;

      addonBtns.forEach(function (btn) {
        const id = btn.getAttribute("data-addon-id");
        const name = btn.getAttribute("data-addon-name") || "";
        const price = Number(btn.getAttribute("data-addon-price")) || 0;
        const origLabel = btn.getAttribute("data-orig-label") || name;

        if (id && includedIds.has(id)) {
          selectedAddonIds.delete(id);
          btn.classList.remove("is-selected");
          btn.classList.add("is-included");
          btn.disabled = true;
          btn.textContent = "✓ " + name + " (Included)";
          includedAddonNames.push(name);
        } else {
          btn.classList.remove("is-included");
          btn.disabled = false;
          btn.textContent = origLabel;
          if (id && selectedAddonIds.has(id)) {
            btn.classList.add("is-selected");
            addonsTotal += price;
            selectedAddons.push({ id: id, name: name, price: price });
          } else {
            btn.classList.remove("is-selected");
          }
        }
      });

      const total = basePrice + addonsTotal;
      animatePriceTo(total);

      if (estDaysDisplay) estDaysDisplay.textContent = days;

      // Render clear itemized price breakdown
      if (estSummaryList) {
        const waLabel =
          baseId === "ecommerce"
            ? "WhatsApp Ordering Option"
            : "WhatsApp Enquiry Integration";

        const rows = [
          '<li><span class="est-item-name">' +
            baseName +
            '</span><span class="est-item-price">' +
            formatINR(basePrice) +
            "</span></li>",
          '<li class="est-included-row"><span class="est-item-name">' +
            waLabel +
            '</span><span class="est-item-price">Included</span></li>'
        ];

        includedAddonNames.forEach(function (incName) {
          rows.push(
            '<li class="est-included-row"><span class="est-item-name">' +
              incName +
              '</span><span class="est-item-price">Included</span></li>'
          );
        });

        selectedAddons.forEach(function (addon) {
          rows.push(
            '<li><span class="est-item-name">' +
              addon.name +
              '</span><span class="est-item-price">+ ' +
              formatINR(addon.price) +
              "</span></li>"
          );
        });

        estSummaryList.innerHTML = rows.join("");
      }

      // Sync 50% Advance Booking page link with exact selected plan & add-ons
      if (estBookingBtn) {
        const addonQuery = selectedAddons.length
          ? "&addons=" + encodeURIComponent(selectedAddons.map(function (a) { return a.id; }).join(","))
          : "";
        estBookingBtn.setAttribute("href", "booking.html?plan=" + encodeURIComponent(baseId) + addonQuery);
      }

      // Build formatted WhatsApp quotation message using verified SITE_CONFIG number
      if (estWhatsappBtn) {
        const addonLines = selectedAddons.length
          ? selectedAddons
              .map(function (a) {
                return "- " + a.name + ": " + formatINR(a.price);
              })
              .join("\n")
          : "- None selected";

        const isStarting = baseId === "ecommerce" || baseId === "signature";
        const msg = [
          "Namaste Sagar Web Studio,",
          "I would like to request a quote for my website project.",
          "",
          "Selected Package: " + baseName,
          "Package Price: " + formatINR(basePrice) + (isStarting ? " (starting)" : ""),
          "",
          "Selected Optional Services:",
          addonLines,
          "",
          "Total Estimated Investment: " + formatINR(total) + (isStarting ? " (starting)" : ""),
          "Estimated Delivery Timeline: " + days,
          "",
          "Please let me know a convenient time to discuss my project requirements."
        ].join("\n");

        estWhatsappBtn.setAttribute("href", buildWhatsAppUrl(msg));
      }
    }

    baseBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        baseBtns.forEach(function (b) {
          b.classList.remove("is-selected");
        });
        btn.classList.add("is-selected");
        recalcEstimate();
      });
    });

    addonBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (btn.disabled) return;
        const id = btn.getAttribute("data-addon-id");
        if (!id) return;
        if (selectedAddonIds.has(id)) {
          selectedAddonIds.delete(id);
          btn.classList.remove("is-selected");
        } else {
          selectedAddonIds.add(id);
          btn.classList.add("is-selected");
        }
        recalcEstimate();
      });
    });

    recalcEstimate();
  }

  // ============================================================
  // 13. FILTERABLE PORTFOLIO PILLS (work.html)
  // ============================================================
  const filterPills = Array.from(document.querySelectorAll(".filter-pill[data-filter]"));
  const filterItems = Array.from(document.querySelectorAll("[data-category]"));
  if (filterPills.length && filterItems.length) {
    filterPills.forEach(function (pill) {
      pill.addEventListener("click", function () {
        const cat = pill.getAttribute("data-filter");
        filterPills.forEach(function (p) {
          p.classList.toggle("is-active", p === pill);
        });
        filterItems.forEach(function (item) {
          const cats = (item.getAttribute("data-category") || "").split(" ");
          const show = cat === "all" || cats.includes(cat);
          item.classList.toggle("is-hidden", !show);
        });
      });
    });
  }

  // ============================================================
  // 14. INTERACTIVE CASE STUDY MODAL (2 LIVE WEBSITES & DEMOS)
  // ============================================================
  const CASE_STUDIES = {
    ezeevent: {
      crumb: "PROJECT 01 · LIVE CLIENT WEBSITE",
      titleMain: "Eze",
      titleItalic: "Event.in",
      lead:
        "A complete Indian event planning and booking website built from the ground up — combining clean editorial design, fast mobile loading, Google SEO structure, and 1-tap WhatsApp enquiry flows for weddings, corporate events, and private celebrations.",
      liveUrl: config.featuredProjectUrl || "https://ezeevent.in",
      liveDomain: config.featuredProjectDomain || "ezeevent.in",
      client: "EzeEvent",
      location: "India",
      platform: "Custom Web + SEO",
      services: "Design · Development · Mobile-First · Google SEO · WhatsApp Booking · Launch",
      challenge:
        "Indian customers searching for event planners on mobile phones often leave slow, cluttered websites within seconds. EzeEvent needed a sharp, trustworthy website that explains services clearly and turns visitors into WhatsApp enquiries immediately.",
      solution:
        "Designed a clean, fast-loading responsive layout with clear service categories, structured Google Search metadata, mobile-first navigation, and prominent WhatsApp booking triggers on every section.",
      impact: [
        "Live custom .in website deployed with full HTTPS security",
        "Opens smoothly inside Instagram's in-app browser & 4G/5G phones",
        "Direct 1-tap WhatsApp quote flow for faster customer booking",
        "Search-ready headings, clean URLs, and structured SEO foundation"
      ],
      whatsappPrompt:
        "Namaste Sagar Web Studio, I explored the ezeevent.in case study on sagarwebstudio.in and want a similar website for my business."
    },
    "ap-photography": {
      crumb: "PROJECT 02 · LIVE PHOTOGRAPHY DEMO",
      titleMain: "AP ",
      titleItalic: "Photography",
      lead:
        "A visual-first photography studio website built to showcase curated photo galleries, shoot packages, and instant booking enquiries with fast loading and crisp mobile framing.",
      liveUrl: "https://b558ffbd.ap-photography.pages.dev/",
      liveDomain: "ap-photography.pages.dev",
      client: "AP Photography (Live Demo)",
      location: "India",
      platform: "Custom Portfolio · Cloudflare Pages",
      services: "Editorial UI · Gallery Layout · Mobile-First · Fast Image Loading · Booking CTA",
      challenge:
        "Photography websites often load slowly on mobile data or bury booking buttons beneath heavy galleries, causing Instagram visitors to drop off before enquiring.",
      solution:
        "Built a clean, gallery-focused studio experience with refined visual spacing, fast-rendering responsive sections, and effortless client enquiry paths.",
      impact: [
        "Live deployed demo hosted on Cloudflare Pages edge network",
        "Designed specifically to make photography portfolios look high-end",
        "Smooth mobile gallery browsing for Instagram bio traffic",
        "Ready to customize with your own photos, pricing & custom .in domain"
      ],
      whatsappPrompt:
        "Namaste Sagar Web Studio, I viewed the AP Photography live demo on sagarwebstudio.in and want a similar website for my photography business."
    }
  };

  const caseModal = document.getElementById("caseStudyModal");
  const caseModalBody = document.getElementById("caseModalBody");
  const csCrumb = document.getElementById("csCrumb");
  const closeCaseModalBtn = document.getElementById("closeCaseModal");

  function openCaseStudy(id) {
    const data = CASE_STUDIES[id];
    if (!data || !caseModal || !caseModalBody) return;

    csCrumb.textContent = data.crumb;

    const liveViewerHtml = data.liveUrl
      ? '<div class="cs-live-viewer">' +
        '  <div class="cs-viewer-bar">' +
        '    <div class="win-url"><span class="live-indicator"></span> ' + data.liveDomain + "</div>" +
        '    <div class="cs-viewer-tabs" role="tablist">' +
        '      <button type="button" class="cs-tab is-active" data-cs-tab="live">Live Website Preview</button>' +
        '      <button type="button" class="cs-tab" data-cs-tab="overview">Project Breakdown</button>' +
        "    </div>" +
        "  </div>" +
        '  <div id="csLivePane">' +
        '    <iframe class="cs-live-iframe" src="' + data.liveUrl + '" title="' + data.liveDomain + ' live preview" loading="lazy" referrerpolicy="no-referrer"></iframe>' +
        '    <div class="cs-iframe-note">' +
        "      <span>Live preview of <strong>" + data.liveDomain + "</strong>.</span>" +
        '      <a href="' + data.liveUrl + '" target="_blank" rel="noopener noreferrer">Open ' + data.liveDomain + " Full Screen ↗</a>" +
        "    </div>" +
        "  </div>" +
        "</div>"
      : "";

    const primaryAction = data.liveUrl
      ? '<a href="' + data.liveUrl + '" target="_blank" rel="noopener noreferrer" class="btn btn-dark btn-lg"><span>VISIT LIVE WEBSITE</span><span class="arrow" aria-hidden="true">→</span></a>'
      : "";

    caseModalBody.innerHTML =
      '<h2 class="cs-title" id="csTitle">' +
      data.titleMain +
      '<em class="italic-accent">' +
      data.titleItalic +
      "</em></h2>" +
      '<p class="cs-lead">' +
      data.lead +
      "</p>" +
      '<div class="cs-top-actions">' +
      primaryAction +
      '<a href="' +
      buildWhatsAppUrl(data.whatsappPrompt) +
      '" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp btn-lg"><span>Want a Website Like This?</span><span class="arrow" aria-hidden="true">↗</span></a>' +
      "</div>" +
      '<div class="cs-meta-grid">' +
      '  <div class="cs-meta-item"><small>CLIENT</small><strong>' + data.client + "</strong></div>" +
      '  <div class="cs-meta-item"><small>LOCATION</small><strong>' + data.location + "</strong></div>" +
      '  <div class="cs-meta-item"><small>PLATFORM</small><strong>' + data.platform + "</strong></div>" +
      '  <div class="cs-meta-item"><small>SERVICES</small><strong>' + data.services + "</strong></div>" +
      "</div>" +
      liveViewerHtml +
      '<div class="cs-story-grid" id="csStoryGrid">' +
      '  <div class="cs-story-box"><h4>The Challenge</h4><p>' + data.challenge + "</p></div>" +
      '  <div class="cs-story-box"><h4>What I Built</h4><p>' + data.solution + "</p></div>" +
      '  <div class="cs-story-box"><h4>Key Deliverables</h4><ul class="cs-highlights">' +
      data.impact.map(function (it) { return "<li>" + it + "</li>"; }).join("") +
      "  </ul></div>" +
      "</div>";

    const tabs = caseModalBody.querySelectorAll("[data-cs-tab]");
    const livePane = caseModalBody.querySelector("#csLivePane");
    const storyGrid = caseModalBody.querySelector("#csStoryGrid");
    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        const mode = tab.getAttribute("data-cs-tab");
        tabs.forEach(function (t) {
          t.classList.toggle("is-active", t === tab);
        });
        if (livePane) livePane.style.display = mode === "live" ? "block" : "none";
        if (storyGrid && mode === "overview") storyGrid.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });
    });

    caseModal.hidden = false;
    caseModal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    caseModal.querySelector(".modal-sheet").scrollTop = 0;
  }

  function closeCaseStudy() {
    if (!caseModal) return;
    caseModal.hidden = true;
    caseModal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    if (caseModalBody) caseModalBody.innerHTML = "";
  }

  document.querySelectorAll("[data-open-case]").forEach(function (trigger) {
    trigger.addEventListener("click", function () {
      openCaseStudy(trigger.getAttribute("data-open-case"));
    });
    trigger.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openCaseStudy(trigger.getAttribute("data-open-case"));
      }
    });
  });

  if (closeCaseModalBtn) closeCaseModalBtn.addEventListener("click", closeCaseStudy);
  if (caseModal) {
    caseModal.addEventListener("click", function (e) {
      if (e.target === caseModal) closeCaseStudy();
    });
  }

  // ============================================================
  // 15. SEO GUIDE MODAL
  // ============================================================
  const SEO_GUIDES = {
    "google-seo": {
      kicker: "GOOGLE & AI SEARCH · SEO PLAYBOOK",
      title: "How I Structure Your Website to Rank on Google & AI Search",
      intro: "Search engines and AI assistants only recommend clear, fast, properly structured websites:",
      points: [
        { h: "1. Clean Semantic Headings & Keyword Clarity", p: "One clear H1 headline describing your service and Indian city, followed by structured H2/H3 answers." },
        { h: "2. Structured Business Schema (JSON-LD)", p: "Machine-readable schema telling Google your business name, services, phone, areas served, and FAQ answers." },
        { h: "3. Google Search Console, Sitemap & Fast Indexing", p: "XML sitemap submission, clean canonical URLs, and verified robots setup from launch day." }
      ],
      waMsg: "Namaste Sagar, I read your Google SEO breakdown on sagarwebstudio.in and want an SEO-ready website."
    },
    "local-seo": {
      kicker: "LOCAL INDIA SEO · CITY RANKINGS",
      title: "Local City SEO: Winning Google Maps & 'Near Me' Searches",
      intro: "For Indian clinics, event planners, coaching centres, salons, and local shops, city searches bring ready-to-buy calls:",
      points: [
        { h: "1. Google Business Profile Alignment", p: "Exact Name, Address, Phone, and category matching between your website and Google Maps listing." },
        { h: "2. City & Area Keyword Architecture", p: "Natural service sections written for the Indian cities and neighbourhoods you actually serve." },
        { h: "3. Trust & Instant Action Signals", p: "Embedded Google Maps location, one-tap Call & WhatsApp buttons, and clear business hours." }
      ],
      waMsg: "Namaste Sagar, I want help with Local City SEO and a website for my Indian business."
    },
    "conversion-ux": {
      kicker: "CONVERSION DESIGN · ENQUIRY FLOW",
      title: "Why Pretty Websites Still Lose Enquiries — And My 5-Part Fix",
      intro: "Your website should actively turn Instagram and Google visitors into confident WhatsApp enquiries:",
      points: [
        { h: "1. Clear Promise Above the Fold", p: "Visitors understand what you offer and why they can trust you within the first 3 seconds." },
        { h: "2. Interactive Proof Before Selling", p: "Live case studies, before/after views, and clear ₹ pricing remove buyer hesitation." },
        { h: "3. Thumb-Zone WhatsApp Lead Capture", p: "Pre-filled WhatsApp enquiry buttons designed specifically for Indian smartphone users." }
      ],
      waMsg: "Namaste Sagar, I want a conversion-focused interactive website that brings WhatsApp leads."
    },
    "mobile-speed": {
      kicker: "PERFORMANCE ENGINEERING · 4G / 5G",
      title: "Sub-Second Mobile Loading Without Heavy Bloated Templates",
      intro: "Slow sites lose half their visitors before the page opens on Indian mobile networks:",
      points: [
        { h: "1. Clean Hand-Crafted Code", p: "Zero heavy plugin chains or sluggish themes weighing down every scroll." },
        { h: "2. 60fps GPU-Accelerated Motion", p: "Smooth scroll animations and 3D hover states built with transform/opacity for crisp smoothness." },
        { h: "3. Core Web Vitals Optimization", p: "Fast first paint and zero layout jump so Google rewards your site in mobile rankings." }
      ],
      waMsg: "Namaste Sagar, I want a fast, animated, mobile-friendly website for my business."
    }
  };

  const guideModal = document.getElementById("guideModal");
  const guideModalBody = document.getElementById("guideModalBody");
  const guideKicker = document.getElementById("guideKicker");
  const closeGuideModalBtn = document.getElementById("closeGuideModal");

  function openGuide(id) {
    const g = SEO_GUIDES[id];
    if (!g || !guideModal || !guideModalBody) return;
    guideKicker.textContent = g.kicker;
    guideModalBody.innerHTML =
      '<h2 id="guideTitle">' + g.title + "</h2>" +
      '<p class="guide-intro">' + g.intro + "</p>" +
      '<div class="guide-points">' +
      g.points.map(function (pt) { return '<div class="guide-point"><strong>' + pt.h + "</strong><p>" + pt.p + "</p></div>"; }).join("") +
      "</div>" +
      '<a href="' + buildWhatsAppUrl(g.waMsg) + '" target="_blank" rel="noopener noreferrer" class="btn btn-ivory btn-lg"><span>Discuss This for Your Website</span><span class="arrow" aria-hidden="true">→</span></a>';

    guideModal.hidden = false;
    guideModal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
  }

  function closeGuide() {
    if (!guideModal) return;
    guideModal.hidden = true;
    guideModal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
  }

  document.querySelectorAll("[data-open-guide]").forEach(function (card) {
    card.addEventListener("click", function () {
      openGuide(card.getAttribute("data-open-guide"));
    });
    card.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openGuide(card.getAttribute("data-open-guide"));
      }
    });
  });

  if (closeGuideModalBtn) closeGuideModalBtn.addEventListener("click", closeGuide);
  if (guideModal) {
    guideModal.addEventListener("click", function (e) {
      if (e.target === guideModal) closeGuide();
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (caseModal && !caseModal.hidden) closeCaseStudy();
      if (guideModal && !guideModal.hidden) closeGuide();
    }
  });

  // ============================================================
  // 16. QUICK WHATSAPP ENQUIRY FORM
  // ============================================================
  const enquiryForm = document.getElementById("enquiryForm");
  const copyEnquiryBtn = document.getElementById("copyEnquiryBtn");
  const feedbackEl = document.getElementById("formFeedback");

  function setFeedback(text, isError) {
    if (!feedbackEl) return;
    feedbackEl.textContent = text;
    feedbackEl.classList.toggle("is-error", Boolean(isError));
  }

  function composeEnquiry() {
    const nameEl = document.getElementById("clientName");
    const bizEl = document.getElementById("businessType");
    const projEl = document.getElementById("projectType");
    const noteEl = document.getElementById("projectNote");

    const name = nameEl ? nameEl.value.trim() : "";
    const biz = bizEl ? bizEl.value.trim() : "";
    const proj = projEl ? projEl.value : "";
    const note = noteEl ? noteEl.value.trim() : "";

    if (!name) {
      setFeedback("Please enter your name first.", true);
      if (nameEl) nameEl.focus();
      return null;
    }
    if (!biz) {
      setFeedback("Please share your business name and city.", true);
      if (bizEl) bizEl.focus();
      return null;
    }

    const lines = [
      "Namaste " + config.name + ",",
      "I visited " + config.domain + " and want to discuss a website.",
      "",
      "Name: " + name,
      "Business & City: " + biz,
      "Requirement: " + proj
    ];
    if (note) lines.push("Details: " + note);
    return lines.join("\n");
  }

  if (enquiryForm) {
    enquiryForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const msg = composeEnquiry();
      if (!msg) return;
      setFeedback("Opening WhatsApp with your enquiry...", false);
      window.open(buildWhatsAppUrl(msg), "_blank", "noopener,noreferrer");
    });
  }

  if (copyEnquiryBtn) {
    copyEnquiryBtn.addEventListener("click", function () {
      const msg = composeEnquiry();
      if (!msg) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText(msg)
          .then(function () {
            setFeedback("Enquiry message copied. Paste it in WhatsApp or email.", false);
          })
          .catch(function () {
            setFeedback("Click 'Send Enquiry on WhatsApp' to send directly.", true);
          });
      }
    });
  }

  // ============================================================
  // 17. LIGHT / OBSIDIAN DARK STUDIO THEME TOGGLE
  // ============================================================
  const themeToggleBtn = document.getElementById("themeToggle");
  function applyStudioTheme(isDark) {
    document.body.classList.toggle("theme-dark", isDark);
    if (themeToggleBtn) {
      const iconEl = themeToggleBtn.querySelector(".ts-icon");
      const labelEl = themeToggleBtn.querySelector(".ts-label");
      if (iconEl) iconEl.textContent = isDark ? "☀" : "☾";
      if (labelEl) labelEl.textContent = isDark ? "Cream" : "Dark";
      themeToggleBtn.setAttribute("aria-pressed", String(isDark));
    }
  }

  if (themeToggleBtn) {
    const savedTheme = localStorage.getItem("sagar_studio_theme");
    if (savedTheme === "dark") applyStudioTheme(true);
    themeToggleBtn.addEventListener("click", function () {
      const nextDark = !document.body.classList.contains("theme-dark");
      applyStudioTheme(nextDark);
      localStorage.setItem("sagar_studio_theme", nextDark ? "dark" : "light");
    });
  }

  // ============================================================
  // 18. HERO KINETIC ROTATING ROLE PILL
  // ============================================================
  const heroRoleText = document.getElementById("heroRoleText");
  if (heroRoleText && !reducedMotion) {
    const rolePhrases = [
      "Impossible to Ignore.",
      "Built to Rank on Google.",
      "Fast on Indian 4G & 5G.",
      "Engineered for Enquiries."
    ];
    let roleIdx = 0;
    setInterval(function () {
      roleIdx = (roleIdx + 1) % rolePhrases.length;
      heroRoleText.classList.add("is-swapping-out");
      setTimeout(function () {
        heroRoleText.textContent = rolePhrases[roleIdx];
        heroRoleText.classList.remove("is-swapping-out");
        heroRoleText.classList.add("is-swapping-in");
        requestAnimationFrame(function () {
          requestAnimationFrame(function () {
            heroRoleText.classList.remove("is-swapping-in");
          });
        });
      }, 310);
    }, 2900);
  }

  // ============================================================
  // 19. INTERACTIVE 3D DOORS + FULL-SCREEN PORTAL WALKTHROUGH
  // ============================================================
  const DOORS_DATA = {
    web: {
      kicker: "DOOR 01 · WEB DESIGN & DEVELOPMENT",
      title: "Custom Indian Business Websites",
      lead: "Editorial typography, fluid 60fps scroll motion, and conversion-focused architecture built cleanly without bloated page-builder templates.",
      accent: "radial-gradient(ellipse 68% 44% at 50% 0%, rgba(43, 103, 176, 0.28), transparent 64%)",
      peekTitle: "Custom-coded websites engineered to look unmistakable",
      peekDesc: "From 1-page Instagram bio portfolios to 5-page business websites built for trust and instant WhatsApp leads.",
      peekPoints: [
        "1-Page Portfolio & Landing Builds (₹6,999)",
        "Up to 5-Page Business Websites (₹11,999)",
        "Custom GPU-accelerated scroll & hover motion",
        "Zero heavy templates — opens fast on 4G/5G"
      ],
      cards: [
        {
          kicker: "STARTER · 3–5 WORKING DAYS",
          title: "1-Page Portfolio & Landing Website",
          desc: "Ideal for photographers, independent professionals, cafes, and founders who want an unmistakable Instagram bio link that converts visitors into WhatsApp enquiries.",
          tags: ["₹6,999", "Mobile-First UI", "WhatsApp & Call CTA", "Basic SEO"],
          points: [
            "Custom editorial layout tailored to your Indian brand",
            "About, services, showcase, and direct contact sections",
            "Basic SEO metadata & 2 rounds of design revisions",
            "Built for fast loading inside Instagram's in-app browser"
          ],
          ctaLabel: "See Starter Package (₹6,999)",
          ctaHref: "#pricing",
          waMsg: "Namaste Sagar, I walked through Door 01 (Web Design) and want to discuss a Starter website (₹6,999)."
        },
        {
          kicker: "BUSINESS · 6–9 WORKING DAYS",
          title: "Professional Business Website (Up to 5 Pages)",
          desc: "Built for growing Indian businesses — event companies, clinics, restaurants, and studios ready to command authority and capture local search traffic.",
          tags: ["₹11,999", "Up to 5 Pages", "Google Maps & Form", "30-Day Bug Support"],
          points: [
            "Custom multi-page visual architecture & smooth transitions",
            "On-page SEO, XML sitemap & Google Search Console setup",
            "WhatsApp enquiry integration + structured contact form",
            "30 days of post-launch bug-fix support included"
          ],
          ctaLabel: "Book 50% Advance (₹5,999)",
          ctaHref: "booking.html?plan=business",
          waMsg: "Namaste Sagar, I walked through Door 01 and want to discuss the Professional Business Website (₹11,999)."
        }
      ]
    },
    work: {
      kicker: "DOOR 02 · LIVE CASE STUDIES",
      title: "Real Projects You Can Inspect Live",
      lead: "Every project is deployed live — explore how we craft high-speed booking platforms, photography portfolios, and matching 500 GSM print-ready brand identities.",
      accent: "radial-gradient(ellipse 68% 44% at 50% 0%, rgba(114, 24, 36, 0.34), transparent 64%)",
      peekTitle: "Real Indian websites you can inspect live right now",
      peekDesc: "Walk through ezeevent.in, AP Photography, and our 500 GSM Obsidian-Burgundy Gold Foil digital identity.",
      peekPoints: [
        "Live client platform: ezeevent.in",
        "Live Cloudflare demo: AP Photography",
        "Responsive desktop, tablet & mobile engineering",
        "500 GSM Gold Foil Digital & Print Card"
      ],
      cards: [
        {
          kicker: "LIVE CLIENT · EVENT PLATFORM",
          title: "EzeEvent (ezeevent.in)",
          desc: "Our #1 featured live client website — designed for weddings, corporate setups, and family celebrations with clear package browsing and instant 1-tap WhatsApp quote enquiries.",
          tags: ["Live at ezeevent.in", "Google SEO Indexed", "WhatsApp Booking", "Mobile-First"],
          points: [
            "Clean service categorization for fast mobile browsing",
            "Structured SEO headings and Google Search Console ready",
            "Friction-free WhatsApp enquiry buttons across every view",
            "Responsive across Indian budget Android phones & laptops"
          ],
          ctaLabel: "Visit ezeevent.in ↗",
          ctaHref: "https://ezeevent.in",
          external: true,
          caseId: "ezeevent",
          waMsg: "Namaste Sagar, I inspected ezeevent.in inside Door 02 and want a similar standout website."
        },
        {
          kicker: "LIVE DEMO · PHOTOGRAPHY STUDIO",
          title: "AP Photography",
          desc: "Visual-first photography portfolio hosted live on Cloudflare Pages — refined gallery framing, fast mobile image pacing, and seamless shoot booking for Instagram audiences.",
          tags: ["Cloudflare Pages", "Editorial Galleries", "Fast Mobile Load", "Shoot Enquiries"],
          points: [
            "Minimal distraction-free layout so every photograph shines",
            "Fast edge hosting built for instant Instagram bio clicks",
            "Clear package structure and direct WhatsApp shoot enquiries",
            "Balanced spacing & smooth scroll reveals on phone and desktop"
          ],
          ctaLabel: "Visit Live Demo ↗",
          ctaHref: "https://b558ffbd.ap-photography.pages.dev/",
          external: true,
          caseId: "ap-photography",
          waMsg: "Namaste Sagar, I inspected AP Photography inside Door 02 and want to build my studio portfolio."
        },
        {
          kicker: "BRAND & PRINT · 500 GSM FOIL",
          title: "Obsidian-Burgundy Digital & Print Business Card",
          desc: "Interactive 3D flippable digital card with scannable portfolio QR code, 1-tap contact save (.vcf), and matching 600 DPI both-side gold foil print files.",
          tags: ["3D Flip Card", "Scannable QR", "1-Tap vCard", "₹999 Add-on"],
          points: [
            "Interactive Front & Back 3D flip right inside the browser",
            "Crisp high-contrast QR code linking straight to your website",
            "Print-ready artwork option for 450–500 GSM velvet foil cards",
            "Available as an optional ₹999 add-on with any website plan"
          ],
          ctaLabel: "Flip Business Card →",
          ctaHref: "card.html",
          waMsg: "Namaste Sagar, I loved your Obsidian-Burgundy Gold Foil business card and want one for my brand."
        }
      ]
    },
    seo: {
      kicker: "DOOR 03 · GOOGLE & LOCAL CITY SEO",
      title: "Engineered to Be Found on Google",
      lead: "Great visuals mean nothing if customers in your city cannot find you. Every build follows clean technical SEO fundamentals, fast Core Web Vitals, and local Indian search signals.",
      accent: "radial-gradient(ellipse 68% 44% at 50% 0%, rgba(47, 104, 78, 0.3), transparent 64%)",
      peekTitle: "Technical SEO, city keywords & Core Web Vitals built in",
      peekDesc: "Clean semantic HTML, XML sitemaps, Schema JSON-LD, and Google Search Console setup — honest SEO without fake ranking guarantees.",
      peekPoints: [
        "Clean page titles, meta descriptions & H1–H3 hierarchy",
        "XML sitemap generation & Google Search Console submission",
        "Local city & Google Business Profile alignment",
        "Optional dedicated Local SEO Setup (+₹1,999)"
      ],
      cards: [
        {
          kicker: "TECHNICAL FOUNDATION · INCLUDED",
          title: "On-Page SEO & Google Search Console Setup",
          desc: "Every Business, E-Commerce, and Signature website ships with properly structured semantic markup, clean URLs, XML sitemaps, and direct Search Console indexing.",
          tags: ["Semantic HTML5", "XML Sitemap", "Schema JSON-LD", "Search Console"],
          points: [
            "Custom page titles & click-worthy meta descriptions per page",
            "ProfessionalService & LocalBusiness JSON-LD schema markup",
            "Clean Open Graph previews for WhatsApp & Instagram sharing",
            "Honest distinction between foundational setup & ongoing SEO"
          ],
          ctaLabel: "Open Full SEO Lab →",
          ctaHref: "seo.html",
          waMsg: "Namaste Sagar, I walked through Door 03 (SEO) and want my website structured cleanly for Google Search."
        },
        {
          kicker: "LOCAL VISIBILITY · +₹1,999 ADD-ON",
          title: "Indian City & Local SEO Setup",
          desc: "Tailored for local service brands — event planners, restaurants, clinics, salons, and studios targeting customers searching in their specific Indian city.",
          tags: ["City Keywords", "Google Maps Embed", "NAP Consistency", "Mobile Speed"],
          points: [
            "City-targeted service headings and natural Indian copy",
            "Google Maps embed and consistent contact details across pages",
            "Sub-second mobile load speed for stronger user retention",
            "Transparent expectations — structured for growth, zero fake promises"
          ],
          ctaLabel: "Calculate With Local SEO",
          ctaHref: "#pricing",
          waMsg: "Namaste Sagar, I want to add the Local SEO Setup (₹1,999) to my website build."
        }
      ]
    },
    commerce: {
      kicker: "DOOR 04 · STORES & SIGNATURE PRO",
      title: "E-Commerce & Flagship Custom Platforms",
      lead: "Online stores, Razorpay UPI/card checkout flows, booking pipelines, and bespoke brand websites engineered to pay for themselves through higher-ticket Indian clients.",
      accent: "radial-gradient(ellipse 68% 44% at 50% 0%, rgba(185, 82, 45, 0.3), transparent 64%)",
      peekTitle: "Online stores, Razorpay checkout & Signature Pro builds",
      peekDesc: "From ₹14,999 product catalogues to ₹19,999+ flagship event & brand systems with interactive estimators and priority support.",
      peekPoints: [
        "E-Commerce / Custom Platforms (Starting ₹14,999)",
        "Signature Pro Flagship Systems (Starting ₹19,999)",
        "Razorpay UPI / Card & WhatsApp ordering flows",
        "50% advance milestone booking for transparent trust"
      ],
      cards: [
        {
          kicker: "MOST POPULAR · 10–14 WORKING DAYS",
          title: "E-Commerce / Custom Web Platform",
          desc: "Designed for Indian clothing brands, gifting stores, wholesalers, and growing D2C sellers who want clean product browsing, cart management, and Razorpay or WhatsApp ordering.",
          tags: ["Starting ₹14,999", "Product Catalogue", "Cart & Orders", "Admin Dashboard"],
          points: [
            "Product catalogue, categories & crisp product detail pages",
            "Shopping cart, basic order management & agreed admin dashboard",
            "Payment gateway implementation + WhatsApp ordering option",
            "Testing, deployment, and client handover training included"
          ],
          ctaLabel: "Book E-Commerce (50% Advance)",
          ctaHref: "booking.html?plan=ecommerce",
          waMsg: "Namaste Sagar, I walked through Door 04 and want to discuss an E-Commerce / Custom Platform (starting ₹14,999)."
        },
        {
          kicker: "FLAGSHIP · 15–18 WORKING DAYS",
          title: "Signature Pro — Bespoke Brand & Booking System",
          desc: "Built for established event planners, wedding companies, architects, and ambitious Indian brands who want an unforgettable custom-animated presence with interactive booking & quote tools.",
          tags: ["Starting ₹19,999", "Bespoke Motion", "Quote Calculator", "Razorpay 50% Flow"],
          points: [
            "Hand-crafted signature layout with bespoke scroll choreography",
            "Interactive package estimator or custom client booking flow",
            "Local SEO + schema + speed tuning + digital business card",
            "Priority WhatsApp support & 60-day post-launch bug care"
          ],
          ctaLabel: "Explore Signature Pro (₹19,999+)",
          ctaHref: "#pricing",
          waMsg: "Namaste Sagar, I walked through Door 04 and want to discuss the Signature Pro package (starting ₹19,999)."
        }
      ]
    }
  };

  const doorsSection = document.getElementById("doors");
  const doorsStage = document.getElementById("doorsStage");
  const doorUnits = Array.from(document.querySelectorAll(".door-unit[data-door]"));
  const peekKicker = document.getElementById("peekKicker");
  const peekTitle = document.getElementById("peekTitle");
  const peekDesc = document.getElementById("peekDesc");
  const peekPoints = document.getElementById("peekPoints");
  const peekEnterBtn = document.getElementById("peekEnterBtn");

  const doorPortal = document.getElementById("doorPortal");
  const portalAmbient = document.getElementById("portalAmbient");
  const portalEyebrow = document.getElementById("portalEyebrow");
  const portalTitle = document.getElementById("portalTitle");
  const portalLead = document.getElementById("portalLead");
  const portalDeck = document.getElementById("portalDeck");
  const closeDoorPortalBtn = document.getElementById("closeDoorPortal");

  let activeDoorEl = null;

  function updateDoorPeek(key) {
    const data = DOORS_DATA[key];
    if (!data) return;
    if (peekKicker) peekKicker.textContent = data.kicker;
    if (peekTitle) peekTitle.textContent = data.peekTitle;
    if (peekDesc) peekDesc.textContent = data.peekDesc;
    if (peekPoints) {
      peekPoints.innerHTML = data.peekPoints
        .map(function (pt) {
          return "<li>" + pt + "</li>";
        })
        .join("");
    }
    if (peekEnterBtn) peekEnterBtn.setAttribute("data-enter-door", key);
  }

  function renderPortalContent(key) {
    const data = DOORS_DATA[key];
    if (!data || !portalDeck) return;
    if (portalAmbient) portalAmbient.style.background = data.accent;
    if (portalEyebrow) portalEyebrow.textContent = data.kicker;
    if (portalTitle) portalTitle.textContent = data.title;
    if (portalLead) portalLead.textContent = data.lead;

    portalDeck.innerHTML = data.cards
      .map(function (card) {
        const extAttrs = card.external ? ' target="_blank" rel="noopener noreferrer"' : "";
        const closeAttr = card.ctaHref && card.ctaHref.startsWith("#") ? ' data-portal-jump="1"' : "";
        const caseBtn = card.caseId
          ? '<button type="button" class="btn btn-outline-light btn-sm" data-portal-case="' + card.caseId + '"><span>Inspect Case Study</span></button>'
          : "";
        return (
          '<article class="portal-card">' +
          '<div class="portal-card-left">' +
          '<span class="portal-card-kicker">' + card.kicker + "</span>" +
          "<h3>" + card.title + "</h3>" +
          "<p>" + card.desc + "</p>" +
          '<div class="portal-tags">' +
          card.tags.map(function (t) { return "<span>" + t + "</span>"; }).join("") +
          "</div>" +
          '<div class="portal-card-actions">' +
          '<a href="' + card.ctaHref + '" class="btn btn-ivory btn-sm"' + extAttrs + closeAttr + "><span>" + card.ctaLabel + "</span></a>" +
          caseBtn +
          '<a href="' + buildWhatsAppUrl(card.waMsg) + '" target="_blank" rel="noopener noreferrer" class="deck-live-link"><span>WhatsApp About This ↗</span></a>' +
          "</div>" +
          "</div>" +
          '<div class="portal-card-right"><ul>' +
          card.points.map(function (pt) { return "<li>" + pt + "</li>"; }).join("") +
          "</ul></div>" +
          "</article>"
        );
      })
      .join("");

    portalDeck.querySelectorAll("[data-portal-jump]").forEach(function (a) {
      a.addEventListener("click", function () {
        closeDoorPortal();
      });
    });

    portalDeck.querySelectorAll("[data-portal-case]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const cid = btn.getAttribute("data-portal-case");
        closeDoorPortal(true);
        setTimeout(function () {
          openCaseStudy(cid);
        }, 220);
      });
    });
  }

  function enterDoor(key, triggerUnit) {
    if (!doorPortal || !DOORS_DATA[key]) return;
    renderPortalContent(key);
    activeDoorEl = triggerUnit || document.querySelector('.door-unit[data-door="' + key + '"]');
    const isMobile = window.innerWidth <= 900;

    if (activeDoorEl) {
      activeDoorEl.classList.add("is-opening");
      updateDoorPeek(key);
    }

    // On phones: skip heavy full-section scale(1.9) zoom for silky 60fps GPU door swing + portal fade
    if (reducedMotion) {
      doorPortal.hidden = false;
      doorPortal.setAttribute("aria-hidden", "false");
      document.body.classList.add("modal-open");
      doorPortal.classList.add("is-open");
      return;
    }

    if (isMobile) {
      setTimeout(function () {
        doorPortal.hidden = false;
        doorPortal.setAttribute("aria-hidden", "false");
        document.body.classList.add("modal-open");
        const scroller = doorPortal.querySelector(".portal-scroll");
        if (scroller) scroller.scrollTop = 0;
        requestAnimationFrame(function () {
          doorPortal.classList.add("is-open");
        });
      }, 280);
      return;
    }

    setTimeout(function () {
      if (doorsSection) doorsSection.classList.add("is-zooming");
      setTimeout(function () {
        doorPortal.hidden = false;
        doorPortal.setAttribute("aria-hidden", "false");
        document.body.classList.add("modal-open");
        const scroller = doorPortal.querySelector(".portal-scroll");
        if (scroller) scroller.scrollTop = 0;
        requestAnimationFrame(function () {
          doorPortal.classList.add("is-open");
        });
      }, 220);
    }, 260);
  }

  function closeDoorPortal(skipScrollRestore) {
    if (!doorPortal || doorPortal.hidden) return;
    doorPortal.classList.remove("is-open");
    if (doorsSection) doorsSection.classList.remove("is-zooming");
    setTimeout(function () {
      doorPortal.hidden = true;
      doorPortal.setAttribute("aria-hidden", "true");
      document.body.classList.remove("modal-open");
      if (activeDoorEl) {
        activeDoorEl.classList.remove("is-opening");
        activeDoorEl = null;
      }
      if (!skipScrollRestore && doorsStage) {
        doorsStage.classList.remove("has-focus");
        doorUnits.forEach(function (u) {
          u.classList.remove("is-focused");
        });
      }
    }, reducedMotion ? 0 : 340);
  }

  if (doorsStage && doorUnits.length) {
    doorUnits.forEach(function (unit) {
      const key = unit.getAttribute("data-door");
      function focusUnit() {
        doorsStage.classList.add("has-focus");
        doorUnits.forEach(function (u) {
          u.classList.toggle("is-focused", u === unit);
        });
        updateDoorPeek(key);
      }
      unit.addEventListener("mouseenter", focusUnit);
      unit.addEventListener("focus", focusUnit);
      unit.addEventListener("click", function () {
        enterDoor(key, unit);
      });
      unit.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          enterDoor(key, unit);
        }
      });
    });

    doorsStage.addEventListener("mouseleave", function () {
      doorsStage.classList.remove("has-focus");
      doorUnits.forEach(function (u) {
        u.classList.remove("is-focused");
      });
    });

    // Mobile: gently pre-open Door 02 once on scroll (zero background interval lag while scrolling!)
    if (!finePointer && !reducedMotion && "IntersectionObserver" in window) {
      let mobPeekDone = false;
      const doorObs = new IntersectionObserver(
        function (entries) {
          if (entries[0].isIntersecting && !mobPeekDone) {
            mobPeekDone = true;
            const featuredDoor = doorUnits[1] || doorUnits[0];
            if (featuredDoor) {
              featuredDoor.classList.add("is-focused");
              updateDoorPeek(featuredDoor.getAttribute("data-door"));
            }
            doorObs.disconnect();
          }
        },
        { threshold: 0.25 }
      );
      doorObs.observe(doorsStage);
    }
  }

  if (peekEnterBtn) {
    peekEnterBtn.addEventListener("click", function () {
      enterDoor(peekEnterBtn.getAttribute("data-enter-door") || "work");
    });
  }

  if (closeDoorPortalBtn) {
    closeDoorPortalBtn.addEventListener("click", function () {
      closeDoorPortal();
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && doorPortal && !doorPortal.hidden) {
      closeDoorPortal();
    }
  });

  // ============================================================
  // 20. STICKY 3D STACKED WORK DECK DEPTH SCALING
  // ============================================================
  const deckCards = Array.from(document.querySelectorAll("#workStackedDeck [data-deck-card]"));
  if (deckCards.length > 1 && !reducedMotion) {
    let deckTick = false;
    function updateDeckStack() {
      deckTick = false;
      if (window.innerWidth <= 768) {
        deckCards.forEach(function (c) {
          c.style.removeProperty("--stack-scale");
          c.style.removeProperty("--stack-bright");
        });
        return;
      }
      for (let i = 0; i < deckCards.length - 1; i++) {
        const cur = deckCards[i];
        const next = deckCards[i + 1];
        const curRect = cur.getBoundingClientRect();
        const nextRect = next.getBoundingClientRect();
        const overlap = Math.max(0, curRect.bottom - nextRect.top);
        const progress = Math.min(1, overlap / Math.max(240, curRect.height * 0.85));
        const scale = 1 - progress * 0.055;
        const bright = 1 - progress * 0.24;
        cur.style.setProperty("--stack-scale", scale.toFixed(4));
        cur.style.setProperty("--stack-bright", bright.toFixed(3));
      }
    }
    window.addEventListener(
      "scroll",
      function () {
        if (!deckTick) {
          deckTick = true;
          requestAnimationFrame(updateDeckStack);
        }
      },
      { passive: true }
    );
    updateDeckStack();
  }

  // Smooth scroll-in motion for stacked work cards on mobile
  if (deckCards.length && "IntersectionObserver" in window && !reducedMotion) {
    const mobDeckObs = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-mob-visible");
            mobDeckObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    deckCards.forEach(function (c) {
      mobDeckObs.observe(c);
    });
  } else {
    deckCards.forEach(function (c) {
      c.classList.add("is-mob-visible");
    });
  }
})();
