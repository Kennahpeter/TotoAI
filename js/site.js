/* Toto AI Solutions site script.
   Change your details here; they update on every page. */
{
  const CONFIG = {
    email: "hello@totoai.example",   // your real email address
    phone: "+254 700 000 000",       // your real phone number
    whatsapp: "254700000000",        // WhatsApp number in international format, digits only (no + or spaces)
    address: "Nairobi, Kenya",       // your office address (also used for the map)

    // Social media pages. Leave "" to hide that icon.
    social: {
      facebook: "",
      linkedin: "",
      x: "",
      instagram: "",
      tiktok: "",
      youtube: ""
    },

    // Tracking tools. Leave a value empty ("") to switch that tool off.
    // Nothing here loads until the visitor accepts that kind of cookie.
    googleAnalyticsId: "",           // e.g. "G-XXXXXXXXXX"  (Analytics cookies)
    metaPixelId: "",                 // e.g. "123456789012345" (Marketing cookies)

    consentVersion: 1,               // raise this number if you change your cookie policy, to ask everyone again
    consentDays: 365                 // how long a choice is remembered
  };

  // ---------- Contact details ----------
  for (const el of document.querySelectorAll("[data-email]")) el.textContent = CONFIG.email;
  for (const el of document.querySelectorAll("[data-phone]")) el.textContent = CONFIG.phone;
  for (const el of document.querySelectorAll("[data-year]")) el.textContent = String(new Date().getFullYear());
  for (const el of document.querySelectorAll("[data-address]")) el.textContent = CONFIG.address;
  const waPretty = "+" + CONFIG.whatsapp.replace(/^(\d{3})(\d{3})(\d{3})(\d+)$/, "$1 $2 $3 $4");
  for (const el of document.querySelectorAll("[data-whatsapp-text]")) el.textContent = waPretty;
  for (const el of document.querySelectorAll("[data-whatsapp]")) el.href = "https://wa.me/" + CONFIG.whatsapp;
  for (const el of document.querySelectorAll("[data-social]")) {
    const url = CONFIG.social[el.getAttribute("data-social")];
    if (url) { el.href = url; el.target = "_blank"; el.rel = "noopener"; } else { el.remove(); }
  }
  const socials = document.querySelector(".socials");
  if (socials && !socials.children.length) socials.remove();


  // ---------- Mobile menu ----------
  const menuBtn = document.querySelector(".menu-btn");
  const nav = document.getElementById("nav");
  if (menuBtn && nav) {
    menuBtn.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(open));
      menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    nav.addEventListener("click", (e) => {
      if (e.target.closest("a")) { nav.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); }
    });
  }

  // ---------- Contact form ----------
  // Opens the visitor's email app with the message filled in.
  // To receive messages without email, replace this with a form service (e.g. Formspree) or your own API.
  const form = document.getElementById("contact-form");
  if (form) {
    const note = document.getElementById("f-note");
    const show = (text) => { note.textContent = text; note.hidden = false; };
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = form.elements.name.value.trim();
      const email = form.elements.email.value.trim();
      if (!name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
        show("Please add your name and a valid email address.");
        (name ? form.elements.email : form.elements.name).focus();
        return;
      }
      const body = [
        "Name: " + name,
        "Email: " + email,
        "Organisation: " + form.elements.home.value.trim(),
        "Phone: " + form.elements.phone.value.trim(),
        "",
        form.elements.message.value.trim()
      ].join("\n");
      const href = "mailto:" + CONFIG.email +
        "?subject=" + encodeURIComponent(form.elements.topic.value + " - " + name) +
        "&body=" + encodeURIComponent(body);
      try { window.location.href = href; } catch (err) { /* some viewers block mailto */ }
      show("Your email app should open with the message ready to send. If it doesn't, email us at " + CONFIG.email + ".");
    });
  }

  // ---------- Cookie consent ----------
  // Choices are saved in a first-party cookie named "toto_consent" (necessary, so it needs no consent).
  const COOKIE = "toto_consent";

  // The choice is kept in a cookie AND in the browser's local storage, so one answer
  // covers every page, even where a browser won't keep cookies (e.g. files opened directly).
  const valid = (c) => c && c.v === CONFIG.consentVersion &&
    (Date.now() - new Date(c.date).getTime()) < CONFIG.consentDays * 86400000;
  const readConsent = () => {
    let c = null;
    try {
      const m = document.cookie.match(/(?:^|;\s*)toto_consent=([^;]+)/);
      if (m) c = JSON.parse(decodeURIComponent(m[1]));
    } catch (err) { c = null; }
    if (!valid(c)) {
      try { c = JSON.parse(localStorage.getItem(COOKIE) || "null"); } catch (err) { c = null; }
    }
    return valid(c) ? c : null;
  };

  const saveConsent = (analytics, marketing) => {
    const c = { v: CONFIG.consentVersion, analytics: !!analytics, marketing: !!marketing, date: new Date().toISOString().slice(0, 10) };
    const secure = location.protocol === "https:" ? "; Secure" : "";
    try {
      document.cookie = COOKIE + "=" + encodeURIComponent(JSON.stringify(c)) +
        "; Max-Age=" + CONFIG.consentDays * 86400 + "; Path=/; SameSite=Lax" + secure;
    } catch (err) { /* cookies blocked */ }
    try { localStorage.setItem(COOKIE, JSON.stringify(c)); } catch (err) { /* storage blocked */ }
    return c;
  };

  // Remove cookies already set by a tool the visitor has now switched off.
  const clearCookies = (prefixes) => {
    const host = location.hostname;
    const domains = ["", host, "." + host, "." + host.split(".").slice(-2).join(".")];
    for (const pair of document.cookie.split(";")) {
      const name = pair.split("=")[0].trim();
      if (!prefixes.some((p) => name.startsWith(p))) continue;
      for (const d of domains) {
        document.cookie = name + "=; Max-Age=0; Path=/" + (d ? "; Domain=" + d : "");
      }
    }
  };

  const loaded = { analytics: false, marketing: false };

  const loadAnalytics = () => {
    if (loaded.analytics || !CONFIG.googleAnalyticsId) return;
    loaded.analytics = true;
    const s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(CONFIG.googleAnalyticsId);
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", CONFIG.googleAnalyticsId, { anonymize_ip: true });
  };

  const loadMarketing = () => {
    if (loaded.marketing || !CONFIG.metaPixelId) return;
    loaded.marketing = true;
    /* Meta Pixel base code */
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = [];
      t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    window.fbq("init", CONFIG.metaPixelId);
    window.fbq("track", "PageView");
  };

  const apply = (c) => {
    if (c.analytics) loadAnalytics(); else clearCookies(["_ga", "_gid", "_gat"]);
    if (c.marketing) loadMarketing(); else clearCookies(["_fbp", "_fbc"]);
  };

  // Banner and settings panel
  const ui = document.createElement("div");
  ui.innerHTML = `
<div class="cookie-bar" id="cookie-bar" role="region" aria-label="Cookie choices" hidden>
  <img src="assets/toto/toto-mark.svg" alt="" width="44" height="44">
  <div class="cookie-text">
    <strong>We use cookies, with your permission</strong>
    <p>Necessary cookies keep this site working. With your OK we'd also use analytics cookies to see which pages help people, and marketing cookies to measure our adverts. <a href="privacy-and-cookies.html">Read our cookie policy</a>.</p>
  </div>
  <div class="cookie-actions">
    <button type="button" class="cbtn ghost" data-cookie="settings">Settings</button>
    <button type="button" class="cbtn ghost" data-cookie="reject">Reject all</button>
    <button type="button" class="cbtn solid" data-cookie="accept">Accept all</button>
  </div>
</div>
<div class="cookie-modal" id="cookie-modal" hidden>
  <div class="cookie-panel" role="dialog" aria-modal="true" aria-labelledby="cookie-title">
    <div class="cookie-head">
      <h2 id="cookie-title">Cookie settings</h2>
      <button type="button" class="cookie-x" data-cookie="close" aria-label="Close cookie settings">&times;</button>
    </div>
    <p>Choose which cookies we may use. You can change this at any time from "Cookie settings" at the bottom of every page.</p>
    <div class="cookie-opt">
      <div><strong>Necessary</strong><span>Keep the site working and remember your cookie choice. Always on.</span></div>
      <label class="switch"><input type="checkbox" checked disabled aria-label="Necessary cookies, always on"><i></i></label>
    </div>
    <div class="cookie-opt">
      <div><strong>Analytics</strong><span>Count visits and see which pages are useful (Google Analytics). No names collected.</span></div>
      <label class="switch"><input type="checkbox" id="ck-analytics" aria-label="Analytics cookies"><i></i></label>
    </div>
    <div class="cookie-opt">
      <div><strong>Marketing</strong><span>Measure whether our adverts on Facebook and Instagram work (Meta Pixel).</span></div>
      <label class="switch"><input type="checkbox" id="ck-marketing" aria-label="Marketing cookies"><i></i></label>
    </div>
    <div class="cookie-actions">
      <button type="button" class="cbtn ghost" data-cookie="reject">Reject all</button>
      <button type="button" class="cbtn ghost" data-cookie="save">Save my choices</button>
      <button type="button" class="cbtn solid" data-cookie="accept">Accept all</button>
    </div>
    <p class="cookie-saved" id="cookie-saved" role="status"></p>
  </div>
</div>`;
  document.body.appendChild(ui);

  const bar = document.getElementById("cookie-bar");
  const modal = document.getElementById("cookie-modal");
  const ckA = document.getElementById("ck-analytics");
  const ckM = document.getElementById("ck-marketing");
  const saved = document.getElementById("cookie-saved");
  let lastFocus = null;

  const openSettings = () => {
    const c = readConsent();
    ckA.checked = !!(c && c.analytics);
    ckM.checked = !!(c && c.marketing);
    saved.textContent = "";
    lastFocus = document.activeElement;
    modal.hidden = false;
    ckA.focus();
  };
  const closeSettings = () => {
    modal.hidden = true;
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  };
  const decide = (analytics, marketing) => {
    const c = saveConsent(analytics, marketing);
    apply(c);
    bar.hidden = true;
    document.body.classList.remove("has-cookie-bar");
    return c;
  };

  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-cookie]");
    if (!t) return;
    const action = t.getAttribute("data-cookie");
    if (action === "accept") { decide(true, true); closeSettings(); }
    else if (action === "reject") { decide(false, false); closeSettings(); }
    else if (action === "save") { decide(ckA.checked, ckM.checked); saved.textContent = "Your choices are saved."; setTimeout(closeSettings, 700); }
    else if (action === "settings") { e.preventDefault(); openSettings(); }
    else if (action === "close") { closeSettings(); }
  });
  modal.addEventListener("click", (e) => { if (e.target === modal) closeSettings(); });
  document.addEventListener("keydown", (e) => {
    if (modal.hidden) return;
    if (e.key === "Escape") { closeSettings(); return; }
    if (e.key === "Tab") { // keep focus inside the dialog
      const f = [...modal.querySelectorAll("button, input:not([disabled]), a[href]")];
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  const existing = readConsent();
  if (existing) apply(existing);
  else { bar.hidden = false; document.body.classList.add("has-cookie-bar"); }
}
