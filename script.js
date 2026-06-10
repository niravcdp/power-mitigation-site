/* =========================================================
   Power Mitigation and Restoration Company LLC
   Interaction layer
   ========================================================= */
(function () {
  "use strict";

  /* ---- Current year in footer ---- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---- Mobile nav toggle ---- */
  var toggle = document.querySelector(".nav-toggle");
  var menu = document.getElementById("nav-menu");

  if (toggle && menu) {
    toggle.addEventListener("click", function () {
      var open = menu.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });

    // Close menu after selecting a link
    menu.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        menu.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Open menu");
      }
    });
  }

  /* ---- Scroll reveal ---- */
  var revealEls = document.querySelectorAll(".reveal");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  } else {
    var observer = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry, i) {
        if (entry.isIntersecting) {
          // small stagger for grouped elements
          var delay = Math.min(i * 60, 240);
          setTimeout(function () { entry.target.classList.add("is-visible"); }, delay);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });

    revealEls.forEach(function (el) { observer.observe(el); });
  }

  /* ---- Contact form (front-end placeholder) ----
     DEV NOTE: Replace this handler with a real submission
     (Formspree, Netlify Forms, or a custom endpoint). */
  var form = document.querySelector(".contact-form");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var status = form.querySelector(".form-status");
      var name = form.querySelector("#name");
      var email = form.querySelector("#email");

      if (!name.value.trim() || !email.value.trim()) {
        if (status) status.textContent = "Please add your name and email so we can reply.";
        return;
      }
      if (status) {
        status.style.color = "var(--signal)";
        status.textContent = "Thanks — your message is ready to send. (Connect a form handler to deliver it.)";
      }
      form.reset();
    });
  }
})();


/* =========================================================
   CHAT ASSISTANT — scripted, grounded in real vendor data
   No AI/LLM call. The assistant can only return the answers
   defined in CHAT_KB below, so it cannot invent credentials,
   NAICS codes, certifications, or past performance.
   DEV NOTE: update CHAT_KB if the vendor's registered data changes.
   ========================================================= */
(function () {
  "use strict";

  var PHONE = '<a href="tel:+16788919452">(678)&nbsp;891-9452</a>';

  /* ---- Knowledge base. Ordered most-specific first. ---- */
  var CHAT_KB = [
    {
      id: "greeting",
      keywords: ["hi", "hello", "hey", "good morning", "good afternoon"],
      answer: "Hi. I can answer questions about Power Mitigation and Restoration's capabilities, registrations, and codes. What do you need?",
      chips: [
        { label: "Are you SAM registered?", q: "sam registered" },
        { label: "NAICS codes", q: "naics codes" },
        { label: "Services", q: "what services" },
        { label: "Contact", q: "contact" }
      ]
    },
    {
      id: "emergency",
      keywords: ["emergency", "urgent", "asap", "right now", "immediately"],
      answer: "For an active emergency, call us now at " + PHONE + " so we can mobilize and stabilize the site.",
      chips: [{ label: "What services do you offer?", q: "what services" }]
    },
    {
      id: "registration",
      keywords: ["sam", "registered", "registration", "verified", "usfcr", "active", "vendor seal", "simplified acquisition", "sap", "certified", "eligible"],
      answer: "Yes. We are registered and <strong>active in SAM.gov</strong>, a <strong>USFCR Verified Vendor</strong>, and enrolled in the <strong>Simplified Acquisition Program</strong> — ready to contract.",
      chips: [
        { label: "UEI & CAGE", q: "uei cage" },
        { label: "NAICS codes", q: "naics codes" }
      ]
    },
    {
      id: "identifiers",
      keywords: ["uei", "cage", "duns", "identifier", "entity id", "unique entity"],
      answer: "Here are our identifiers:<ul><li><strong>UEI:</strong> <span class='mono'>UZ71PBKNSG94</span></li><li><strong>CAGE:</strong> <span class='mono'>9FPR6</span></li></ul>",
      chips: [
        { label: "NAICS codes", q: "naics codes" },
        { label: "Contact", q: "contact" }
      ]
    },
    {
      id: "naics_full",
      keywords: ["list all", "all codes", "full list", "secondary", "every code", "show all", "all naics"],
      answer:
        "Here is the full registered NAICS list:" +
        "<ul>" +
        "<li><strong>Mitigation &amp; Remediation:</strong> <span class='mono'>562910 (primary), 561710, 541620</span></li>" +
        "<li><strong>Restoration &amp; Construction:</strong> <span class='mono'>236115, 236116, 236117, 236118, 236220, 238150, 238160</span></li>" +
        "<li><strong>Mechanical / HVAC:</strong> <span class='mono'>238210, 238220</span></li>" +
        "<li><strong>Furnishings, Equipment &amp; Repair:</strong> <span class='mono'>337211, 337214, 423420, 423430, 423440, 423620, 811412, 811420</span></li>" +
        "<li><strong>Design &amp; Consulting:</strong> <span class='mono'>541310, 541410, 541430, 541618</span></li>" +
        "</ul>",
      chips: [{ label: "What services do you offer?", q: "what services" }]
    },
    {
      id: "naics",
      keywords: ["naics", "naic", "code", "codes", "classification"],
      answer: "We hold <strong>24 NAICS registrations</strong>. Primary is <span class='mono'>562910 — Remediation Services</span>, plus 23 secondary codes across construction, mechanical trades, equipment supply, and consulting.",
      chips: [
        { label: "List all codes", q: "list all codes" },
        { label: "Services", q: "what services" }
      ]
    },
    {
      id: "planner_cost",
      keywords: ["cost", "price", "pricing", "how much", "quote", "estimate", "calculator", "planner", "afford", "rebate", "incentive", "tax credit", "payback", "new system", "replace my", "seer"],
      answer: "For HVAC replacement, our planner shows your estimated installed cost, current Georgia and utility rebates, payback, and yearly savings in about 30 seconds — no email needed. <a href=\"planner.html\">Open the HVAC planner</a>. For mitigation or restoration project pricing, the best step is to talk to the team at " + PHONE + ".",
      chips: [{ label: "Open the HVAC planner", q: "action:planner" }, { label: "Contact", q: "contact" }]
    },
    {
      id: "mitigation",
      keywords: ["mitigation", "remediation", "water", "mold", "flood", "damage", "environmental", "pest", "cleanup", "clean up"],
      answer: "<strong>Mitigation &amp; Remediation:</strong> we stop damage from spreading — rapid stabilization, water extraction, mold and environmental remediation, and pest control to make a site safe and stable.",
      chips: [
        { label: "Restoration", q: "restoration construction" },
        { label: "HVAC", q: "hvac" }
      ]
    },
    {
      id: "restoration",
      keywords: ["restoration", "restore", "rebuild", "construction", "remodel", "roofing", "roof", "glazing", "glass", "build"],
      answer: "<strong>Restoration &amp; Construction:</strong> residential and commercial construction, remodeling, roofing, and glazing that returns a property to full service.",
      chips: [
        { label: "Mitigation", q: "mitigation" },
        { label: "HVAC", q: "hvac" }
      ]
    },
    {
      id: "hvac",
      keywords: ["hvac", "heating", "cooling", "air conditioning", " ac ", "a/c", "plumbing", "electrical", "mechanical", "furnace"],
      answer: "<strong>Mechanical, Electrical &amp; HVAC:</strong> full HVAC service, heating and air conditioning, plumbing, and electrical installation handled by licensed trades.",
      chips: [
        { label: "Mitigation", q: "mitigation" },
        { label: "Restoration", q: "restoration construction" }
      ]
    },
    {
      id: "services",
      keywords: ["services", "service", "offer", "provide", "capabilit", "what do you do", "help with"],
      answer: "We deliver three core lines of work:<ul><li><strong>Mitigation</strong> — stop and contain the damage</li><li><strong>Restoration</strong> — rebuild residential and commercial property</li><li><strong>HVAC &amp; mechanical</strong> — restore comfort and power</li></ul>Which one would you like detail on?",
      chips: [
        { label: "Mitigation", q: "mitigation" },
        { label: "Restoration", q: "restoration construction" },
        { label: "HVAC", q: "hvac" }
      ]
    },
    {
      id: "pastperf",
      keywords: ["past performance", "references", "projects", "experience", "portfolio", "clients", "track record", "done before"],
      answer: "Past performance references are available on request for active solicitations. The fastest path is to reach the team directly at " + PHONE + " or through the contact form.",
      chips: [{ label: "Go to contact form", q: "action:contact" }]
    },
    {
      id: "location",
      keywords: ["where", "located", "location", "area", "serve", "region", "state", "city", "address", "coverage"],
      answer: "For service area and availability, the best step is to reach the team at " + PHONE + " or use the contact form, and they will confirm coverage for your site.",
      chips: [{ label: "Go to contact form", q: "action:contact" }]
    },
    {
      id: "contact",
      keywords: ["contact", "phone", "call", "email", "reach", "talk", "speak", "briefing", "get in touch"],
      answer: "You can reach us by phone at " + PHONE + ", or send a message through the contact form and we will respond quickly.",
      chips: [{ label: "Go to contact form", q: "action:contact" }]
    }
  ];

  var STARTER_CHIPS = [
    { label: "Are you SAM registered?", q: "sam registered" },
    { label: "What will a new system cost?", q: "cost" },
    { label: "NAICS codes", q: "naics codes" },
    { label: "What services do you offer?", q: "what services" },
    { label: "How do I contact you?", q: "contact" }
  ];

  var FALLBACK = {
    answer: "I can help with our capabilities, registrations (SAM, UEI, CAGE), NAICS codes, services, and how to reach us. For anything else, call " + PHONE + " or use the contact form.",
    chips: STARTER_CHIPS
  };

  /* ---- Elements ---- */
  var root = document.getElementById("chat");
  var launcher = document.getElementById("chatLauncher");
  var panel = document.getElementById("chatPanel");
  var closeBtn = document.getElementById("chatClose");
  var log = document.getElementById("chatLog");
  var quick = document.getElementById("chatQuick");
  var form = document.getElementById("chatForm");
  var field = document.getElementById("chatField");
  if (!root || !launcher || !panel) return;

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var seeded = false;

  /* ---- Matching ---- */
  function matchIntent(text) {
    var t = " " + text.toLowerCase().replace(/[^\w/\s]/g, " ") + " ";
    var best = null, bestScore = 0;
    CHAT_KB.forEach(function (intent) {
      var score = 0;
      intent.keywords.forEach(function (k) { if (t.indexOf(k.toLowerCase()) !== -1) score++; });
      if (score > bestScore) { bestScore = score; best = intent; }
    });
    return bestScore > 0 ? best : FALLBACK;
  }

  /* ---- Rendering ---- */
  function addMsg(html, who) {
    var el = document.createElement("div");
    el.className = "msg msg-" + who;
    el.innerHTML = html;
    log.appendChild(el);
    log.scrollTop = log.scrollHeight;
    return el;
  }

  function renderChips(list) {
    quick.innerHTML = "";
    (list || []).forEach(function (c) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "chat-chip";
      b.textContent = c.label;
      b.addEventListener("click", function () { send(c.q, c.label); });
      quick.appendChild(b);
    });
  }

  function botReply(intent) {
    renderChips([]); // clear while "typing"
    var delay = reduce ? 0 : 360;
    setTimeout(function () {
      addMsg(intent.answer, "bot");
      renderChips(intent.chips || STARTER_CHIPS);
    }, delay);
  }

  /* ---- Send ---- */
  function send(query, displayLabel) {
    if (query && query.indexOf("action:") === 0) {
      if (query === "action:contact") {
        if (typeof window.__goHome === "function") { window.__goHome("contact"); closePanel(); }
        else { closePanel(); var c = document.getElementById("contact"); if (c) c.scrollIntoView({ behavior: reduce ? "auto" : "smooth" }); }
      } else if (query === "action:planner") {
        if (typeof window.__goPlanner === "function") { window.__goPlanner(); closePanel(); }
        else { window.location.href = "planner.html"; }
      }
      return;
    }
    var text = (query || "").trim();
    if (!text) return;
    addMsg(displayLabel || text, "user");
    botReply(matchIntent(text));
  }

  /* ---- Open / close ---- */
  function openPanel() {
    panel.hidden = false;
    root.classList.add("is-open");
    launcher.setAttribute("aria-expanded", "true");
    launcher.setAttribute("aria-label", "Close the capabilities assistant");
    if (!seeded) {
      seeded = true;
      addMsg("Hi. I am the capabilities assistant for Power Mitigation and Restoration. Ask about our registrations, NAICS codes, services, or how to get in touch.", "bot");
      renderChips(STARTER_CHIPS);
    }
    setTimeout(function () { field.focus(); }, reduce ? 0 : 280);
  }

  function closePanel() {
    panel.hidden = true;
    root.classList.remove("is-open");
    launcher.setAttribute("aria-expanded", "false");
    launcher.setAttribute("aria-label", "Open the capabilities assistant");
    launcher.focus();
  }

  function togglePanel() { panel.hidden ? openPanel() : closePanel(); }

  /* ---- Events ---- */
  launcher.addEventListener("click", togglePanel);
  closeBtn.addEventListener("click", closePanel);

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var v = field.value;
    field.value = "";
    send(v);
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !panel.hidden) closePanel();
  });

  // Click outside to close
  document.addEventListener("click", function (e) {
    if (!panel.hidden && !root.contains(e.target)) closePanel();
  });
})();
