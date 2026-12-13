// flydownwind.ch – static site generator (no dependencies): node build.mjs
// Writes plain HTML next to this file, so GitHub Pages needs no build step. English at /, German at /de/.
// Edit the texts below, run the script again, commit the result.
import fs from "node:fs";
import path from "node:path";

const SITE = "https://flydownwind.ch";
const UPDATED = { en: "13 December 2026", de: "13. Dezember 2026" };
const POLICY_VERSION = { en: "1.0", de: "1.0" };   // version 1: for the public launch (private operator); 13 Dec: expert panel additions
const MAIL = { hello: "hello@flydownwind.ch" };
// Store links (TODO at launch: swap the text buttons for the official Apple/Google badges from their marketing pages): as soon as a link is filled in, the home page shows the store button instead of the beta sign-up (and hides the beta terms in the footer once both are set)
const STORE = { ios: "", android: "" };
const LIVE = !!(STORE.ios || STORE.android);
const BETA_OPEN = !(STORE.ios && STORE.android);   // the beta / Android-test sign-up stays until both stores are live
// app demo on the home page: on once the real, anonymised flights are in app-demo/ (until then the screenshots are shown)
const DEMO_ON = true;
// beta sign-up form → Supabase function beta_signup() (public anon key, like in the app; the table is readable by admins only)
const SB = { url: "https://zjtezzimjqtcvvjkldlk.supabase.co", anon: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpqdGV6emltanF0Y3Z2amtsZGxrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTExMzM2MzQsImV4cCI6MjEwNjcwOTYzNH0.Uw-d5YKEWScnpUp25WQw7mfTMgFzOf6Vy9-ogvbQa2k" };
const SIGNUP = {
  en: { title: "Join the beta", intro: "Downwind is tested on the iPhone with Apple TestFlight and on Android with a Google Play test. Leave your details and we will invite you by e-mail.",
    first: "First name", last: "Last name", email: "E-mail", emailHint: "Ideally the e-mail of your Apple ID (iPhone) or Google account (Android) – the invitation goes there.",
    device: "Your phone", devOpts: [["iphone", "iPhone (TestFlight beta)"], ["android", "Android (Google Play test)"], ["other", "Computer / other – web version"]],
    source: "How did you hear about Downwind?", choose: "Please choose", opts: [["instagram", "Instagram"], ["friends", "Friends / pilot colleagues"], ["airfield", "At the airfield"], ["club", "Club / flying group"], ["search", "Search (Google etc.)"], ["other", "Other"]],
    note: "Tell us more (optional)", notePh: "e.g. what you fly, where you are based, what you expect from Downwind",
    consent: "I agree that Downwind stores these details to invite me to the beta, and I accept the", termsLink: "beta terms", privacy: "Privacy policy",
    send: "Sign up", sending: "Sending …", cancel: "Close",
    okTitle: "Thank you!", ok: "We will invite you by e-mail via TestFlight in the next days. Tip: install <b>TestFlight</b> from the App Store already.",
    okWeb: "You can start right away in the browser: <a href=\"https://flydownwind.app\">flydownwind.app</a> (same account, same wingmen; flights are imported from your EFB app). Tip: «Add to home screen».",
    okAndroid: "We will add you to the Android test in Google Play and send you the link by e-mail – it works with the e-mail of your Google account. Until then you can start in the browser: <a href=\"https://flydownwind.app\">flydownwind.app</a>.",
    guide: "Tester guide (PDF)", err: "That did not work. Please try again or write to", errBusy: "Many sign-ups right now – please try again in a few minutes or write to" },
  de: { title: "Bei der Beta mitmachen", intro: "Downwind wird auf dem iPhone mit Apple TestFlight und auf Android mit einem Google-Play-Test getestet. Hinterlass deine Angaben, wir laden dich per E-Mail ein.",
    first: "Vorname", last: "Nachname", email: "E-Mail", emailHint: "Am besten die E-Mail deiner Apple-ID (iPhone) oder deines Google-Kontos (Android) – dorthin kommt die Einladung.",
    device: "Dein Handy", devOpts: [["iphone", "iPhone (TestFlight-Beta)"], ["android", "Android (Google-Play-Test)"], ["other", "Computer / anderes – Web-Version"]],
    source: "Wie bist du auf Downwind gekommen?", choose: "Bitte wählen", opts: [["instagram", "Instagram"], ["friends", "Freunde / Fliegerkollegen"], ["airfield", "Am Flugplatz"], ["club", "Club / Fliegergruppe"], ["search", "Suche (Google usw.)"], ["other", "Anderes"]],
    note: "Erzähl uns mehr (freiwillig)", notePh: "z. B. was du fliegst, wo du stationiert bist, was du dir von Downwind wünschst",
    consent: "Ich bin einverstanden, dass Downwind diese Angaben speichert, um mich zur Beta einzuladen, und akzeptiere die", termsLink: "Beta-Bedingungen", privacy: "Datenschutz",
    send: "Anmelden", sending: "Wird gesendet …", cancel: "Schliessen",
    okTitle: "Danke!", ok: "Wir laden dich in den nächsten Tagen per E-Mail über TestFlight ein. Tipp: Installiere schon mal <b>TestFlight</b> aus dem App Store.",
    okWeb: "Du kannst gleich im Browser loslegen: <a href=\"https://flydownwind.app\">flydownwind.app</a> (gleiches Konto, gleiche Wingmen; Flüge importierst du aus deiner EFB-App). Tipp: «Zum Startbildschirm hinzufügen».",
    okAndroid: "Wir nehmen dich in den Android-Test bei Google Play auf und schicken dir den Link per E-Mail – es braucht die E-Mail deines Google-Kontos. Bis dahin kannst du im Browser loslegen: <a href=\"https://flydownwind.app\">flydownwind.app</a>.",
    guide: "Testerheft (PDF)", err: "Das hat nicht geklappt. Versuch es nochmals oder schreib an", errBusy: "Gerade melden sich viele an – versuch es in ein paar Minuten nochmals oder schreib an" },
};
const signupDialog = lang => { const t = SIGNUP[lang], pv = lang === "de" ? "/de/privacy/" : "/privacy/", tv = lang === "de" ? "/de/terms/" : "/terms/";
  return `<dialog class="signup" id="signup" aria-labelledby="signupTitle" data-url="${SB.url}" data-key="${SB.anon}" data-lang="${lang}">
<form method="dialog" class="signup-form" novalidate>
  <button class="signup-x" value="cancel" aria-label="${t.cancel}" formnovalidate>×</button>
  <div class="signup-body">
  <h2 id="signupTitle">${t.title}</h2><p class="muted">${t.intro}</p>
  <div class="two"><label>${t.first}<input name="first" autocomplete="given-name" required maxlength="60"></label>
  <label>${t.last}<input name="last" autocomplete="family-name" required maxlength="60"></label></div>
  <label>${t.device}<select name="device" required>${t.devOpts.map(([v, l]) => `<option value="${v}">${l}</option>`).join("")}</select></label>
  <label>${t.email}<input name="email" type="email" autocomplete="email" required maxlength="200"><small>${t.emailHint}</small></label>
  <label>${t.source}<select name="source" required><option value="">${t.choose}</option>${t.opts.map(([v, l]) => `<option value="${v}">${l}</option>`).join("")}</select></label>
  <label>${t.note}<textarea name="note" rows="3" maxlength="1000" placeholder="${t.notePh}"></textarea></label>
  <label class="hp" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label>
  <label class="check"><input type="checkbox" name="consent" required> <span>${t.consent} <a href="${tv}" target="_blank" rel="noopener">${t.termsLink}</a>. <a href="${pv}" target="_blank" rel="noopener">${t.privacy}</a></span></label>
  <p class="signup-err" role="alert" hidden data-err="${t.err}" data-busy="${t.errBusy}"></p>
  <button class="btn" type="submit" data-sending="${t.sending}">${t.send}</button>
  </div>
  <div class="signup-ok" hidden><h2>${t.okTitle}</h2><p class="ok-ios">${t.ok}</p><p class="ok-android" hidden>${t.okAndroid}</p><p class="ok-web" hidden>${t.okWeb}</p><p><a class="btn ghost" href="/beta/testerheft.pdf">${t.guide}</a></p></div>
</form></dialog>
<script src="/assets/signup.js" defer></script>`; };
// beta testers are invited by e-mail only (TestFlight external group, no public link)

const T = {
  en: {
    nav: { home: "Home", beta: "Beta", support: "Support", privacy: "Privacy" }, other: "Deutsch",
    foot: { nav: "Downwind is not for navigation.", privacy: "Privacy", terms: "Beta terms", tou: "Terms of use", support: "Support", imprint: "Imprint", made: "Made in Switzerland" },
    skip: "Skip to content",
  },
  de: {
    nav: { home: "Start", beta: "Beta", support: "Hilfe", privacy: "Datenschutz" }, other: "English",
    foot: { nav: "Downwind ist nicht zur Navigation bestimmt.", privacy: "Datenschutz", terms: "Beta-Bedingungen", tou: "Nutzungsbedingungen", support: "Hilfe", imprint: "Impressum", made: "Gemacht in der Schweiz" },
    skip: "Zum Inhalt",
  },
};
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const url = (lang, p) => (lang === "de" ? "/de" : "") + (p ? `/${p}/` : "/");

function layout({ lang, page, title, desc, body, noindex }) {
  const t = T[lang], other = lang === "en" ? "de" : "en", rel = page === "404" || page === "home" ? "" : page;
  const canon = SITE + url(lang, rel);
  const nav = ["", BETA_OPEN ? "beta" : null, "support", "privacy"].filter(p => p !== null).map(p => `<a class="nav-${p || "home"}" href="${url(lang, p)}"${p === page || (p === "" && page === "home") ? ' aria-current="page"' : ""}>${t.nav[p || "home"]}</a>`).join("");
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
${page === "live" || page === "souvenir" ? "" : `<script>/* a sign-in link that landed here (Supabase falls back to the site URL) belongs to the web version */
(function(){var s=location.search,h=location.hash;if(/[?&]code=/.test(s)||/(access_token|error_description)=/.test(h))location.replace("https://flydownwind.app/"+s+h)})()</script>`}
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${canon}">
<link rel="alternate" hreflang="en" href="${SITE + url("en", rel)}">
<link rel="alternate" hreflang="de" href="${SITE + url("de", rel)}">
<link rel="alternate" hreflang="x-default" href="${SITE + url("en", rel)}">`}
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta name="theme-color" content="#CFE8FB">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Downwind">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${canon}">
<meta property="og:image" content="${SITE}/assets/og.png">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="stylesheet" href="/assets/site.css">
</head>
<body class="${page === "home" ? "is-home" : ""}">
<a class="skip" href="#main">${t.skip}</a>
<header class="top"><div class="wrap"><a class="brand" href="${url(lang, "")}"><img src="/assets/icon.svg" alt="" width="30" height="30">Downwind</a>
<nav class="main" aria-label="Main">${nav}<a class="lang" href="${url(other, rel)}" hreflang="${other}" lang="${other}">${T[other].other === "English" ? "Deutsch" : "English"}</a></nav></div></header>
<main id="main">
${body}
</main>
<footer class="foot"><div class="wrap"><b>${t.foot.nav}</b><a href="${url(lang, "privacy")}">${t.foot.privacy}</a><a href="${url(lang, "terms-of-use")}">${t.foot.tou}</a>${BETA_OPEN ? `<a href="${url(lang, "terms")}">${t.foot.terms}</a>` : ""}<a href="${url(lang, "support")}">${t.foot.support}</a><a href="${url(lang, "imprint")}">${t.foot.imprint}</a><span>© 2026 Downwind · ${t.foot.made}</span></div></footer>
${signupDialog(lang)}
</body>
</html>
`;
}

/* ---------- pages ---------- */
// Photos: Jürg Umbricht (@exploring_the_skies) – registrations retouched out; credit on every picture
const CREDIT = { en: "Photo: Jürg Umbricht", de: "Foto: Jürg Umbricht" };
const credit = lang => `<a class="credit" href="https://www.instagram.com/exploring_the_skies" rel="noopener">${CREDIT[lang]} · @exploring_the_skies</a>`;
const hero = (lang, t) => `<section class="hero-photo">
  <picture><source media="(max-width: 700px)" srcset="/assets/photos/hero-tall.webp"><img src="/assets/photos/hero-wide.webp" alt="" width="1800" height="1155" fetchpriority="high"></picture>
  <div class="hero-shade"></div>
  <div class="wrap hero-in">
    <div class="hero-brand"><img src="/assets/icon.svg" alt="" width="56" height="56"><span>Fly / Log / Share</span></div>
    <h1>${t.h1}</h1>
    <p class="lead">${t.lead}</p>
    <div class="row">${LIVE ? storeBtns(lang) + (STORE.android ? "" : `<a class="btn glass" href="mailto:${MAIL.hello}?subject=Downwind%20Android" data-signup>${lang === "de" ? "Android: beim Test mitmachen" : "Android: join the test"}</a>`) : `<a class="btn" href="mailto:${MAIL.hello}?subject=Downwind%20beta" data-signup>${t.cta}</a><a class="btn glass" href="${lang === "de" ? "/de/beta/" : "/beta/"}">${t.how}</a>`}</div>
    <span class="badge glass">${LIVE ? t.free : t.soon}</span>
  </div>${credit(lang)}</section>`;
const feature = (lang, img, kicker, title, text, flip) => `<section class="feature${flip ? " flip" : ""}">
  <figure><img src="/assets/photos/${img}.webp" alt="" width="960" height="720" loading="lazy">${credit(lang)}</figure>
  <div class="ft"><div class="kicker">${kicker}</div><h2>${title}</h2><p>${text}</p></div></section>`;
const band = (lang, text) => `<section class="band"><img src="/assets/photos/band.webp" alt="" width="1800" height="838" loading="lazy"><div class="band-shade"></div>
  <div class="wrap band-in"><p>${text}</p></div>${credit(lang)}</section>`;

const screens = (lang, title, items) => `<section class="screens"><div class="wrap"><h2>${title}</h2></div>
  <div class="screens-row">${items.map(([f, cap]) => `<figure class="phone"><img src="/assets/screens/${lang}/${f}.webp" alt="${cap}" width="540" height="1171" loading="lazy"><figcaption>${cap}</figcaption></figure>`).join("")}</div></section>`;

const faq = (items) => items.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("\n");
const storeBtns = lang => {
  const de = lang === "de", b = [];
  if (STORE.ios) b.push(`<a class="btn store" href="${STORE.ios}" rel="noopener"><span class="store-k">${de ? "Laden im" : "Get it on the"}</span>App Store</a>`);
  if (STORE.android) b.push(`<a class="btn store" href="${STORE.android}" rel="noopener"><span class="store-k">${de ? "Jetzt bei" : "Get it on"}</span>Google Play</a>`);
  return b.join("");
};
const points = (title, items) => `<section class="points"><h2>${title}</h2><div class="points-grid">${items.map(([k, h, p]) => `<div class="point"><div class="kicker">${k}</div><h3>${h}</h3><p>${p}</p></div>`).join("")}</div></section>`;
const homeFaq = (title, items, more) => `<section class="home-faq"><h2>${title}</h2>${faq(items)}<p class="muted">${more}</p></section>`;
const jsonLd = lang => `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "MobileApplication", name: "Downwind", alternateName: "Downwind – Fly / Log / Share", operatingSystem: "iOS, Android", applicationCategory: "TravelApplication", inLanguage: ["en", "de", "fr", "it", "es"], url: SITE + url(lang, ""), image: SITE + "/assets/og.png", offers: { "@type": "Offer", price: "0", priceCurrency: "CHF" }, author: { "@type": "Person", name: "Christoph Umbricht" } })}</script>`;

const DEMO_TXT = {
  en: { h: "Try it right here", p: "A working version of the app with real flights and photos, anonymised. Tap through it yourself or jump to the best parts.", start: "Start the demo", note: "Loads the swisstopo map. Nothing is saved.", full: "Open full screen",
    steps: [["feed", "Feed", "Every flight as a post with map and numbers."], ["replay:best", "Replay", "A real flight, replayed on the national map."], ["log", "Logbook", "Times, 90-day rule, streak and Pilot Form."], ["sectors:best", "Sectors", "Switzerland in 5-NM squares: the map shows which ones a flight opened up."], ["sectorcard", "Collection", "How much of Switzerland you have flown, badges and routes."], ["sharephoto", "Photo with route", "Your photo with the route you flew drawn on it – ready for Instagram."], ["sharevideo", "Share as video", "Turn any flight into a short video for Instagram, WhatsApp or TikTok – made on your phone."]] },
  de: { h: "Gleich hier ausprobieren", p: "Eine funktionierende Version der App mit echten Flügen und Fotos, anonymisiert. Klick dich selbst durch oder spring zu den besten Teilen.", start: "Demo starten", note: "Lädt die swisstopo-Karte. Es wird nichts gespeichert.", full: "Im Vollbild öffnen",
    steps: [["feed", "Feed", "Jeder Flug als Beitrag mit Karte und Werten."], ["replay:best", "Wiedergabe", "Ein echter Flug, abgespielt auf der Landeskarte."], ["log", "Flugbuch", "Zeiten, 90-Tage-Regel, Serie und Pilot Form."], ["sectors:best", "Sektoren", "Die Schweiz in 5-NM-Feldern: Die Karte zeigt, welche ein Flug neu erschlossen hat."], ["sectorcard", "Sammlung", "Wie viel der Schweiz du erflogen hast, Abzeichen und Routen."], ["sharephoto", "Foto mit Route", "Dein Foto mit der geflogenen Route darauf – bereit für Instagram."], ["sharevideo", "Als Video teilen", "Aus jedem Flug ein kurzes Video für Instagram, WhatsApp oder TikTok – direkt auf dem Handy erstellt."]] },
};
const demoSection = lang => { const d = DEMO_TXT[lang];
  return `<section class="demo" id="demo"><div class="wrap demo-in">
  <div class="demo-txt"><h2>${d.h}</h2><p>${d.p}</p>
    <ol class="demo-steps">${d.steps.map(([to, h, p], i) => `<li><button type="button" data-demo-go="${to}"${i ? "" : ' aria-current="true"'}><b>${h}</b><span>${p}</span></button></li>`).join("")}</ol>
    <p class="muted small">${d.note} <a href="/app-demo/?lang=${lang}" target="_blank" rel="noopener">${d.full}</a></p></div>
  <div class="demo-phone"><div class="demo-screen"><div class="demo-status" aria-hidden="true"><span>9:41</span><i class="demo-island"></i><span class="demo-icons">●●● ▮</span></div>
    <div class="demo-view" data-demo-screen data-src="/app-demo/?lang=${lang}"><img src="/assets/screens/${lang}/demo-poster.webp" alt="" width="780" height="1600" loading="lazy">
    <button type="button" class="btn demo-start" data-demo-start>${d.start}</button></div></div></div>
  </div></section>
<script>(function(){var box=document.querySelector("[data-demo-screen]");if(!box)return;var frame=null,queue=null;
function start(then){if(frame){if(then)send(then);return}queue=then||null;frame=document.createElement("iframe");frame.title="Downwind demo";frame.src=box.dataset.src;frame.setAttribute("loading","eager");
frame.onload=function(){if(queue)setTimeout(function(){send(queue);queue=null},2200)};box.innerHTML="";box.appendChild(frame);fit()}
function fit(){if(!frame)return;var k=box.clientWidth/390;frame.style.transform="scale("+k+")"}window.addEventListener("resize",fit);
function send(to){frame.contentWindow.postMessage({dw:"go",to:to},location.origin)}
box.querySelector("[data-demo-start]").onclick=function(){start()};
document.querySelectorAll("[data-demo-go]").forEach(function(b){b.onclick=function(){document.querySelectorAll("[data-demo-go]").forEach(function(x){x.removeAttribute("aria-current")});b.setAttribute("aria-current","true");start(b.dataset.demoGo);if(window.matchMedia("(max-width:820px)").matches)box.scrollIntoView({behavior:"smooth",block:"center"})}})})()</script>`; };
const home = {
  en: () => ({
    title: "Downwind – the social logbook for private pilots", desc: "Record your flights, see them on the Swiss national map, keep your EASA logbook and share with your wingmen. Free for iPhone and Android.",
    body: jsonLd("en") + hero("en", { h1: "Your flights.<br>Your logbook.<br>Your wingmen.", lead: "The social logbook for private pilots. Your phone records the flight – Downwind turns it into a logbook entry and a flight you can share with your wingmen.", cta: "Join the beta", how: "How the beta works", soon: "Free · iPhone from 1 January 2027 · Android in January", free: "Free for iPhone and Android" }) +
      `<div class="wrap features">` +
      feature("en", "record", "Recording", "Just fly.", "On the iPhone, Downwind notices take-off and landing near an airfield and records block times and the track – even with the phone in your pocket. On Android you start the recording with one tap. Or import the track from your EFB app. After landing you review and share.") +
      feature("en", "map", "Swiss national map", "Every flight on the map.", "Your tracks on the swisstopo map with altitude colours and a replay, a photo with your route and a short video to share – and GAFOR routes and classics to collect.", true) +
      feature("en", "logbook", "Logbook", "Your flying at a glance.", "Block and flight times, landings, night and PIC in the EASA columns, export as CSV. Take-offs and landings of the last 90 days (FCL.060), your expiry dates and a reminder before they run out.") +
      feature("en", "wingmen", "Wingmen & club", "Share with the people you fly with.", "New flights are visible to the wingmen you confirm – or only to you. Club page, fly-outs and fly-ins, chat – and friendly collecting, never racing.", true) +
      `</div>` +
      (DEMO_ON ? demoSection("en") : screens("en", "A look inside the app", [["feed", "Feed – flights of your wingmen"], ["flight", "Every flight on the swisstopo map"], ["logbook", "Logbook – current & valid"], ["explore", "Explore routes and classics"]])) +
      `<div class="wrap">` +
      points("Made for flying in Switzerland and Europe", [
        ["Free", "No subscription to start.", "Recording, logbook, map, wingmen and clubs are free. Extras for later are marked – and free for everybody for now."],
        ["Swiss & EASA", "Built around your rules.", "swisstopo national map, Swiss airfields, EASA logbook columns and the 90-day rule. In English, German, French, Italian and Spanish."],
        ["Privacy", "Your flights, your choice.", "No ads and no selling of data. You decide who sees each flight, and you can hide the start and end of your tracks."],
      ]) +
      homeFaq("Questions", [
        ["Which phones does Downwind run on?", "iPhone (App Store, from 1 January 2027) and Android (Google Play, in January 2027). Automatic recording is on the iPhone; on Android you start the recording with one tap."],
        ["Does Downwind replace my official logbook?", "Downwind keeps your flights in the EASA logbook columns and exports them. Whether a digital logbook counts as your official one depends on your authority – keep your paper or official logbook as required."],
        ["Who sees my flights?", "New flights are visible to the wingmen you confirm. You can set each flight to «only me», hide the start and end of the track and delete your account at any time in the app."],
        ["Can I use Downwind to navigate?", "No. Downwind is not for navigation. Plan and fly with official charts, AIP, VAC and NOTAM."],
      ], `More in the <a href="/support/">help section</a> or at <a href="mailto:${MAIL.hello}">${MAIL.hello}</a>.`) +
      `</div>` +
      band("en", "Downwind is not for navigation. Plan and fly with official charts, AIP, VAC and NOTAM.") +
      (LIVE ? `<div class="wrap"><section class="cta-card"><h2>Ready for your next flight?</h2><p class="row">${storeBtns("en")}</p></section></div>`
        : `<div class="wrap"><section class="cta-card"><h2>Fly with us in the beta</h2><p><a class="btn" href="mailto:${MAIL.hello}?subject=Downwind%20beta" data-signup>Join the beta</a></p><p>Want to try Downwind before the launch? Sign up above, write to <a href="mailto:${MAIL.hello}?subject=Downwind%20beta">${MAIL.hello}</a> or read <a href="/beta/">how the TestFlight beta works</a>.</p></section></div>`),
  }),
  de: () => ({
    title: "Downwind – das soziale Flugbuch für Privatpiloten", desc: "Flüge aufzeichnen, auf der Landeskarte sehen, EASA-Flugbuch führen und mit deinen Wingmen teilen. Gratis für iPhone und Android.",
    body: jsonLd("de") + hero("de", { h1: "Deine Flüge.<br>Dein Flugbuch.<br>Deine Wingmen.", lead: "Das soziale Flugbuch für Privatpilotinnen und&nbsp;&#8209;piloten. Dein Handy zeichnet den Flug auf – Downwind macht daraus einen Flugbucheintrag und einen Flug, den du mit deinen Wingmen teilst.", cta: "Bei der Beta mitmachen", how: "So funktioniert die Beta", soon: "Gratis · iPhone ab 1. Januar 2027 · Android im Januar", free: "Gratis für iPhone und Android" }) +
      `<div class="wrap features">` +
      feature("de", "record", "Aufzeichnung", "Einfach fliegen.", "Auf dem iPhone erkennt Downwind Start und Landung bei einem Flugplatz und zeichnet Blockzeiten und Track auf – auch mit dem Handy in der Tasche. Auf Android startest du die Aufzeichnung mit einem Tipp. Oder du importierst den Track aus deiner EFB-App. Nach der Landung prüfen und teilen.") +
      feature("de", "map", "Landeskarte", "Jeder Flug auf der Karte.", "Deine Tracks auf der swisstopo-Karte mit Höhenfarben und Wiedergabe, ein Foto mit deiner Route und ein kurzes Video zum Teilen – und GAFOR-Routen und Klassiker zum Sammeln.", true) +
      feature("de", "logbook", "Flugbuch", "Dein Fliegen auf einen Blick.", "Block- und Flugzeiten, Landungen, Nacht und PIC in den EASA-Spalten, Export als CSV. Starts und Landungen der letzten 90 Tage (FCL.060), deine Ablaufdaten und eine Erinnerung, bevor etwas abläuft.") +
      feature("de", "wingmen", "Wingmen & Club", "Teilen mit denen, mit denen du fliegst.", "Neue Flüge sehen die Wingmen, die du bestätigst – oder nur du. Clubseite, Ausflüge und Fly-ins, Chat – und ein bisschen Sammeln, nie Wettrennen.", true) +
      `</div>` +
      (DEMO_ON ? demoSection("de") : screens("de", "Ein Blick in die App", [["feed", "Feed – Flüge deiner Wingmen"], ["flight", "Jeder Flug auf der Landeskarte"], ["logbook", "Flugbuch – aktuell & gültig"], ["explore", "Routen und Klassiker entdecken"]])) +
      `<div class="wrap">` +
      points("Gemacht fürs Fliegen in der Schweiz und in Europa", [
        ["Gratis", "Kein Abo zum Start.", "Aufzeichnung, Flugbuch, Karte, Wingmen und Clubs sind gratis. Extras für später sind markiert – und vorerst für alle gratis."],
        ["Schweiz & EASA", "Gebaut nach deinen Regeln.", "swisstopo-Landeskarte, Schweizer Flugplätze, EASA-Flugbuchspalten und die 90-Tage-Regel. Auf Deutsch, Englisch, Französisch, Italienisch und Spanisch."],
        ["Datenschutz", "Deine Flüge, deine Wahl.", "Keine Werbung, kein Verkauf von Daten. Du bestimmst, wer welchen Flug sieht, und kannst Start und Ende deiner Tracks ausblenden."],
      ]) +
      homeFaq("Fragen", [
        ["Auf welchen Handys läuft Downwind?", "iPhone (App Store, ab 1. Januar 2027) und Android (Google Play, im Januar 2027). Die automatische Aufzeichnung gibt es auf dem iPhone; auf Android startest du die Aufzeichnung mit einem Tipp."],
        ["Ersetzt Downwind mein offizielles Flugbuch?", "Downwind führt deine Flüge in den EASA-Flugbuchspalten und exportiert sie. Ob ein digitales Flugbuch als offizielles gilt, entscheidet deine Behörde – führe dein Papier- oder offizielles Flugbuch wie vorgeschrieben weiter."],
        ["Wer sieht meine Flüge?", "Neue Flüge sehen die Wingmen, die du bestätigst. Du kannst jeden Flug auf «nur ich» stellen, Start und Ende des Tracks ausblenden und dein Konto jederzeit in der App löschen."],
        ["Kann ich mit Downwind navigieren?", "Nein. Downwind ist nicht zur Navigation bestimmt. Plane und fliege mit offiziellen Karten, AIP, VAC und NOTAM."],
      ], `Mehr in der <a href="/de/support/">Hilfe</a> oder an <a href="mailto:${MAIL.hello}">${MAIL.hello}</a>.`) +
      `</div>` +
      band("de", "Downwind ist nicht zur Navigation bestimmt. Plane und fliege mit offiziellen Karten, AIP, VAC und NOTAM.") +
      (LIVE ? `<div class="wrap"><section class="cta-card"><h2>Bereit für deinen nächsten Flug?</h2><p class="row">${storeBtns("de")}</p></section></div>`
        : `<div class="wrap"><section class="cta-card"><h2>Flieg mit in der Beta</h2><p><a class="btn" href="mailto:${MAIL.hello}?subject=Downwind%20Beta" data-signup>Bei der Beta mitmachen</a></p><p>Möchtest du Downwind vor dem Start ausprobieren? Melde dich oben an, schreib an <a href="mailto:${MAIL.hello}?subject=Downwind%20Beta">${MAIL.hello}</a> oder lies, <a href="/de/beta/">wie die TestFlight-Beta funktioniert</a>.</p></section></div>`),
  }),
};
const beta = {
  en: () => ({
    title: "Downwind beta – TestFlight", desc: "How to join the Downwind beta on your iPhone with Apple TestFlight.",
    body: `<div class="wrap prose"><h1>Join the beta</h1>
<p>Downwind is tested with <b>TestFlight</b>, Apple's app for beta versions. You need an iPhone with iOS 15 or newer. <b>No iPhone?</b> Use the web version <a href="https://flydownwind.app">flydownwind.app</a> (Android, computer) – same account, flights are imported from your EFB app.</p>
<ol>
<li><a class="btn" href="mailto:${MAIL.hello}?subject=Downwind%20beta" data-signup>Sign up for the beta</a> – or write to <a href="mailto:${MAIL.hello}?subject=Downwind%20beta">${MAIL.hello}</a> with your name and the e-mail address of your Apple ID. The beta is by invitation – there is no public link.</li>
<li>Install <b>TestFlight</b> from the App Store (free, by Apple).</li>
<li>You get an invitation e-mail from TestFlight. Open it on your iPhone and tap <b>View in TestFlight</b>.</li>
<li>In TestFlight tap <b>Accept</b> and then <b>Install</b>. Downwind appears on your home screen.</li>
<li>Updates come through TestFlight; turn on automatic updates there.</li>
</ol>
<div class="note"><b>Tester guide:</b> what Downwind can do and what to test, with a checklist – <a href="/beta/testerheft.pdf">Downwind beta tester guide (PDF, German, 4 MB)</a>.</div>
<h2>Feedback</h2>
<ul><li>In Downwind: <b>Settings → Help &amp; legal → Send feedback</b> (text and an optional screenshot).</li>
<li>Or take a screenshot and choose <b>Share Beta Feedback</b> in the share sheet, or open TestFlight → Downwind → <b>Send Beta Feedback</b>.</li>
<li>Or write to <a href="mailto:${MAIL.hello}">${MAIL.hello}</a>.</li></ul>
<div class="note">Beta versions can contain errors. Downwind is not for navigation – please keep your official logbook as well. The traffic circuits in the app are not yet verified by the airfields; always use the official VAC. <a href="/terms/">Beta terms</a></div></div>`,
  }),
  de: () => ({
    title: "Downwind Beta – TestFlight", desc: "So machst du mit Apple TestFlight bei der Downwind-Beta mit.",
    body: `<div class="wrap prose"><h1>Bei der Beta mitmachen</h1>
<p>Downwind wird mit <b>TestFlight</b> getestet, Apples App für Beta-Versionen. Du brauchst ein iPhone mit iOS 15 oder neuer. <b>Kein iPhone?</b> Nutze die Web-Version <a href="https://flydownwind.app">flydownwind.app</a> (Android, Computer) – gleiches Konto, Flüge importierst du aus deiner EFB-App.</p>
<ol>
<li><a class="btn" href="mailto:${MAIL.hello}?subject=Downwind%20Beta" data-signup>Für die Beta anmelden</a> – oder schreib an <a href="mailto:${MAIL.hello}?subject=Downwind%20Beta">${MAIL.hello}</a> mit deinem Namen und der E-Mail-Adresse deiner Apple-ID. Die Beta läuft nur auf Einladung – es gibt keinen öffentlichen Link.</li>
<li>Installiere <b>TestFlight</b> aus dem App Store (gratis, von Apple).</li>
<li>Du bekommst eine Einladungs-E-Mail von TestFlight. Öffne sie auf dem iPhone und tippe auf <b>In TestFlight anzeigen</b>.</li>
<li>Tippe in TestFlight auf <b>Annehmen</b> und dann <b>Installieren</b>. Downwind erscheint auf dem Home-Bildschirm.</li>
<li>Updates kommen über TestFlight; schalte dort automatische Updates ein.</li>
</ol>
<div class="note"><b>Testerheft:</b> was Downwind kann und was du testen kannst, mit Checkliste zum Abhaken – <a href="/beta/testerheft.pdf">Downwind Beta-Testerheft (PDF, 4 MB)</a>.</div>
<h2>Feedback</h2>
<ul><li>In Downwind: <b>Einstellungen → Hilfe &amp; Rechtliches → Feedback senden</b> (Text und optional ein Bildschirmfoto).</li>
<li>Oder ein Bildschirmfoto machen und im Teilen-Menü <b>Beta-Feedback teilen</b> wählen, oder TestFlight → Downwind → <b>Beta-Feedback senden</b>.</li>
<li>Oder schreib an <a href="mailto:${MAIL.hello}">${MAIL.hello}</a>.</li></ul>
<div class="note">Beta-Versionen können Fehler enthalten. Downwind ist nicht zur Navigation bestimmt – führe bitte dein offizielles Flugbuch weiter. Die Platzrunden in der App sind noch nicht von den Flugplätzen geprüft; massgebend ist immer die offizielle VAC. <a href="/de/terms/">Beta-Bedingungen</a></div></div>`,
  }),
};

const support = {
  en: () => ({
    title: "Downwind – Support", desc: "Questions and answers about Downwind: import, auto-record, the last 90 days, deleting your account, reporting content.",
    body: `<div class="wrap prose"><h1>Support</h1>
<p>Questions, problems or ideas: <a href="mailto:${MAIL.hello}">${MAIL.hello}</a> – or in the app under <b>Settings → Help &amp; legal → Send feedback</b>.</p>
<h2>Frequent questions</h2>
${faq([
  ["How do I import flights from ForeFlight or SkyDemon?", "Export the track as GPX (SkyDemon: Logbook → export track; ForeFlight: Track Logs → export GPX or KML) and open it in Downwind under <b>Settings → Data → Import a flight</b>. Garmin, IGC and Flightradar24 CSV work too. Older logbook entries without a track: <b>Settings → Data → Import logbook (CSV)</b>."],
  ["How does auto-record work?", "With location permission <b>Always</b>, Downwind only watches the areas of about 2 km around nearby airfields – it does not use GPS in between. Near an airfield it detects taxiing, take-off and landing and records the track. After landing the flight waits as a <b>private draft</b> until you review and share it. States: <i>off</i>, <i>waiting near airfields</i>, <i>recording</i>, <i>paused until midnight</i>. You can start and stop a recording by hand at any time."],
  ["What does Downwind show about the last 90 days?", "Downwind counts your logged take-offs and landings of the last 90 days – numbers only. It does not tell you whether you may carry passengers: check your licence, EASA FCL.060 and FCL.740.A and your official logbook."],
  ["How do I delete my account?", "In the app: <b>Settings → Account → Delete account</b>. Your account, flights, tracks, photos, messages and all other data are deleted at once. Export first if you want to keep anything (<b>Settings → Data</b>: CSV, PDF, GPX, JSON). No longer have the app (iPhone or Android)? Write to <a href=\"mailto:hello@flydownwind.ch?subject=Delete%20my%20Downwind%20account\">hello@flydownwind.ch</a> from the e-mail address of your account, subject «Delete my Downwind account» – we delete the account and all data within 30 days and confirm it by e-mail."],
  ["How do I report content or block a pilot?", "Tap <b>Report</b> on a flight, comment, chat message, review or profile. Moderators look at reports within 24 hours. On a pilot's profile you can also <b>Block pilot</b>."],
  ["Who sees my flights?", "Only confirmed wingmen (both of you agreed), passengers you tagged, or only you – you choose per flight."],
  ["Is there an Android app?", "Not yet – but Downwind runs in the browser: <a href=\"https://flydownwind.app\">flydownwind.app</a> (Android, computer). Same account, same wingmen; in Chrome tap ⋮ → <b>Add to home screen</b>. Automatic recording works only in the iPhone app – record with your EFB app and import the track."],
  ["I fly as a passenger – can I use Downwind?", "Yes. Choose <b>I fly along as passenger</b> when you start, or the role <b>Passenger</b> for a flight (with the pilot’s name, also when the pilot does not use Downwind). Your passenger flights get their own logbook and count for airfields, sectors and routes – never for a pilot logbook, PIC time or the 90-day rule."],
  ["Can I log airline flights?", "Yes, just for fun: role <b>Airline flight</b> with flight number and airline. Downwind suggests it by itself for very fast or high flights. Airline flights are only visible to you and count for nothing."],
  ["I do not know the ICAO code of an airfield.", "Just type the name – e.g. «Birrfeld» or «Bern». Downwind suggests matching airfields and stores the code."],
  ["Can I navigate with Downwind?", "<b>No. Downwind is not for navigation.</b> Traffic circuits and airfield data are shown for information and may be wrong or out of date. Use official charts, AIP, VAC and NOTAM."],
])}
</div>`,
  }),
  de: () => ({
    title: "Downwind – Hilfe", desc: "Fragen und Antworten zu Downwind: Import, automatische Aufzeichnung, die letzten 90 Tage, Konto löschen, Inhalte melden.",
    body: `<div class="wrap prose"><h1>Hilfe</h1>
<p>Fragen, Probleme oder Ideen: <a href="mailto:${MAIL.hello}">${MAIL.hello}</a> – oder in der App unter <b>Einstellungen → Hilfe &amp; Rechtliches → Feedback senden</b>.</p>
<h2>Häufige Fragen</h2>
${faq([
  ["Wie importiere ich Flüge aus ForeFlight oder SkyDemon?", "Exportiere den Track als GPX (SkyDemon: Logbook → Track exportieren; ForeFlight: Track Logs → GPX oder KML exportieren) und öffne ihn in Downwind unter <b>Einstellungen → Daten → Flug importieren</b>. Garmin, IGC und Flightradar24-CSV gehen auch. Ältere Flugbucheinträge ohne Track: <b>Einstellungen → Daten → Flugbuch importieren (CSV)</b>."],
  ["Wie funktioniert die automatische Aufzeichnung?", "Mit der Standortfreigabe <b>Immer</b> beobachtet Downwind nur Bereiche von etwa 2 km um nahe Flugplätze – dazwischen wird kein GPS verwendet. Beim Flugplatz erkennt es Rollen, Start und Landung und zeichnet den Track auf. Nach der Landung wartet der Flug als <b>privater Entwurf</b>, bis du ihn prüfst und teilst. Zustände: <i>aus</i>, <i>wartet bei Flugplätzen</i>, <i>zeichnet auf</i>, <i>pausiert bis Mitternacht</i>. Du kannst eine Aufzeichnung jederzeit von Hand starten und stoppen."],
  ["Was zeigt Downwind zu den letzten 90 Tagen?", "Downwind zählt deine erfassten Starts und Landungen der letzten 90 Tage – nur Zahlen. Ob du Passagiere mitnehmen darfst, sagt die App nicht: massgebend sind deine Lizenz, EASA FCL.060 und FCL.740.A und dein offizielles Flugbuch."],
  ["Wie lösche ich mein Konto?", "In der App: <b>Einstellungen → Konto → Konto löschen</b>. Konto, Flüge, Tracks, Fotos, Nachrichten und alle anderen Daten werden sofort gelöscht. Exportiere vorher, was du behalten willst (<b>Einstellungen → Daten</b>: CSV, PDF, GPX, JSON). Keine App mehr (iPhone oder Android)? Schreib an <a href=\"mailto:hello@flydownwind.ch?subject=Downwind-Konto%20l%C3%B6schen\">hello@flydownwind.ch</a>, und zwar von der E-Mail-Adresse deines Kontos, Betreff «Downwind-Konto löschen» – wir löschen das Konto und alle Daten innert 30 Tagen und bestätigen es per E-Mail."],
  ["Wie melde ich Inhalte oder blockiere einen Piloten?", "Tippe bei einem Flug, Kommentar, einer Chatnachricht, Bewertung oder einem Profil auf <b>Melden</b>. Moderatoren schauen Meldungen innert 24 Stunden an. Im Profil eines Piloten kannst du ihn auch <b>blockieren</b>."],
  ["Wer sieht meine Flüge?", "Nur bestätigte Wingmen (ihr habt beide zugestimmt), markierte Passagiere oder nur du – du wählst pro Flug."],
  ["Gibt es eine Android-App?", "Noch nicht – aber Downwind läuft im Browser: <a href=\"https://flydownwind.app\">flydownwind.app</a> (Android, Computer). Gleiches Konto, gleiche Wingmen; in Chrome ⋮ → <b>Zum Startbildschirm hinzufügen</b>. Die automatische Aufzeichnung gibt es nur in der iPhone-App – zeichne mit deiner EFB-App auf und importiere den Track."],
  ["Ich fliege als Passagier mit – kann ich Downwind nutzen?", "Ja. Wähle beim Start <b>Ich fliege als Passagier/in mit</b> oder bei einem Flug die Rolle <b>Passagier</b> (mit dem Namen des Piloten, auch wenn er Downwind nicht nutzt). Deine Passagierflüge bekommen ein eigenes Flugbuch und zählen für Flugplätze, Sektoren und Routen – nie für ein Piloten-Flugbuch, PIC-Zeit oder die 90-Tage-Regel."],
  ["Kann ich Linienflüge erfassen?", "Ja, zum Spass: Rolle <b>Linienflug</b> mit Flugnummer und Airline. Bei sehr schnellen oder hohen Flügen schlägt Downwind das selbst vor. Linienflüge siehst nur du, und sie zählen nirgends."],
  ["Ich kenne den ICAO-Code eines Flugplatzes nicht.", "Tippe einfach den Namen – z. B. «Birrfeld» oder «Bern». Downwind schlägt passende Flugplätze vor und speichert den Code."],
  ["Kann ich mit Downwind navigieren?", "<b>Nein. Downwind ist nicht zur Navigation bestimmt.</b> Platzrunden und Flugplatzdaten sind zur Information und können falsch oder veraltet sein. Verwende offizielle Karten, AIP, VAC und NOTAM."],
])}
</div>`,
  }),
};

// Impressum. Später ersetzt die GmbH diese Angaben (Firma, Sitz, UID, Handelsregister).
const imprint = {
  en: () => ({
    title: "Downwind – Imprint", desc: "Imprint of flydownwind.ch",
    body: `<div class="wrap prose"><!-- Later the GmbH replaces this (company name, seat, UID/commercial register). --><h1>Imprint</h1>
<p><b>Christoph Umbricht</b><br>Huebacherstrasse 18<br>5417 Untersiggenthal<br>Switzerland</p>
<p>E-mail: <a href="mailto:${MAIL.hello}">${MAIL.hello}</a></p>
<p class="muted">Responsible for the content of this website and the Downwind app. Map data in the app: © swisstopo, © OpenStreetMap contributors / OpenFreeMap.</p></div>`,
  }),
  de: () => ({
    title: "Downwind – Impressum", desc: "Impressum von flydownwind.ch",
    body: `<div class="wrap prose"><!-- Später ersetzt die GmbH diese Angaben (Firma, Sitz, UID/Handelsregister). --><h1>Impressum</h1>
<p><b>Christoph Umbricht</b><br>Huebacherstrasse 18<br>5417 Untersiggenthal<br>Schweiz</p>
<p>E-Mail: <a href="mailto:${MAIL.hello}">${MAIL.hello}</a></p>
<p class="muted">Verantwortlich für den Inhalt dieser Website und der App Downwind. Kartendaten in der App: © swisstopo, © OpenStreetMap-Mitwirkende / OpenFreeMap.</p></div>`,
  }),
};

/* privacy policy – written from what the app really does (code, migrations, Edge Functions, 8 Oct 2026) */
const privacy = {
  en: () => ({
    title: "Downwind – Privacy policy", desc: "How Downwind handles your data (Swiss revDSG and EU GDPR).",
    body: `<div class="wrap prose">
<h1>Privacy policy</h1>
<p class="muted">Last updated: ${UPDATED.en} · Version ${POLICY_VERSION.en}</p>
<p>This policy explains which personal data the Downwind app and this website process, why, and what rights you have. It follows the Swiss Federal Act on Data Protection (revDSG/nDSG) and, for users in the EU/EEA, the General Data Protection Regulation (GDPR).</p>

<h2>1. Controller</h2>
<p>Christoph Umbricht, Huebacherstrasse 18, 5417 Untersiggenthal, Switzerland · <a href="mailto:${MAIL.hello}">${MAIL.hello}</a>. Questions about privacy: same address.</p>

<h2>2. Short version</h2>
<ul><li>No ads, no selling of data, no analytics, no tracking, no cookies on this website.</li>
<li>Your flights are visible only to the pilots you confirm as wingmen (or only to you).</li>
<li>Location is used only while a flight is recorded and, with auto-record, to notice that you are near an airfield.</li>
<li>The web version on flydownwind.app uses the same account and data as the app; it does not record location.</li>
<li>You can export everything and delete your account in the app at any time.</li></ul>

<h2>3. Data we process</h2>
<ul>
<li><b>Account:</b> e-mail address (sign-in link). If you choose Sign in with Apple or Google, the identifier and e-mail address that service gives us.</li>
<li><b>Profile:</b> first name, last name, pilot name, profile photo, home airfield, licences and ratings, language, links to your social profiles, clubs you belong to.</li>
<li><b>Expiry dates</b> of ratings, medical and licences that you enter – private, visible only to you.</li>
<li><b>Flights:</b> date and times (block and flight), airfields, aircraft registration and type, role (e.g. PIC), landings, night time, notes, photos and the GPS track (position, altitude, speed, time).</li>
<li><b>Passengers:</b> pilots you tag as passengers, or first names of guests you enter; souvenir links you create for them – only after the passenger agreed, with first names only and only the photos you tick; you can revoke them. A passenger can leave a short note for the pilot on the souvenir page; the pilot decides whether it is shown.</li>
<li><b>Shared flights (optional):</b> if you switch it on, Downwind compares the times and airfields of flights between mutual wingmen to suggest a shared flight (same aircraft, passenger, aerotow). Nothing is linked without the yes of both pilots.</li>
<li><b>Training (optional):</b> if you train with a flight instructor in Downwind: the exercises and notes of your training, visible to you and the instructor you choose; personal notes stay private.</li>
<li><b>Social:</b> wingman requests and connections, likes, comments, chat and club chat messages and photos, fly-out events with answers and comments, airfield reviews, photos and links, aircraft directory entries, badges, sectors and collected routes, reports and blocked pilots.</li>
<li><b>Family and live link (optional):</b> people you link as family and positions you share with a live link – only when you switch it on for a flight. Others see your position 5 minutes delayed and without altitude or speed; the link ends 2 hours after landing at the latest. Linked family members see a simple view of your flights after landing and can get a "landed" message; you can end the link at any time.</li>
<li><b>Notifications:</b> a push token of your device and your notification settings.</li>
<li><b>Settings:</b> your app settings (e.g. language, visibility, theory quiz) and, once required, the version and time you agreed to the terms of use.</li>
<li><b>Theory quiz (optional):</b> your answers to the theory questions (question, right or wrong, time, catalogue version) – private, only you see them, no ranking. If you report a question: reason, your text and the app language; admins see it to check the question.</li>
<li><b>Feedback</b> you send: text, optional screenshot, app version and device type.</li>
<li><b>Error reports:</b> error message, technical details, app version and platform, so we can fix problems.</li>
<li><b>Beta sign-up on this website (optional):</b> first name, last name, e-mail address, how you heard of Downwind and your message – only to invite you to the TestFlight beta. The form sends these details to our database (Supabase, Frankfurt) only when you submit it.</li>
<li><b>Verification (optional):</b> if you ask to be shown as the official account of an airfield or club, or as a flight instructor: the contact e-mail and message you enter; for instructors also a photo of the licence page with the FI certificate and its expiry date. Only Downwind admins see the request. <b>The photo is deleted as soon as the request is decided.</b> The verified role (e.g. “official account of LSZG”, “FI”) and the date are visible to signed-in pilots. Airfield accounts can send feedback on traffic circuits, optionally with a photo or PDF of the official circuit chart (only admins see it).</li>
</ul>

<h2>4. Location</h2>
<ul>
<li><b>While recording</b> a flight (started by you or automatically), the app uses GPS to record the track – also in the background.</li>
<li><b>Auto-record</b> (optional, permission "Always"): outside airfields Downwind uses no GPS; iOS only tells the app when you enter an area of about 2 km around a nearby airfield (geofence). Near an airfield, GPS detects taxiing, take-off and landing.</li>
<li>After landing, a recorded flight stays a <b>private draft</b> on your phone until you review and share it. You can turn auto-record off or pause it at any time.</li>
<li><b>Motion &amp; Fitness</b> (iPhone, only with auto-record): to tell car and train rides from flights, Downwind asks iOS whether the phone was in a vehicle during a recording. This is checked on your phone only; nothing about your motion is sent to us. A recording that turns out to be a drive is not kept.</li>
<li>To check that a recording was really a flight, the app also loads terrain heights (AWS Open Data) for the area of the recording.</li>
<li><b>Android:</b> Downwind records only after you tap "Start recording" and stops when you tap "Stop"; a notification is shown the whole time. There is no automatic recording on Android yet, and Downwind does not use your location in the background otherwise.</li>
</ul>

<h2>5. Who sees what</h2>
<ul>
<li>Flights, tracks, photos and statistics are visible to <b>confirmed wingmen</b> (both agreed), to tagged passengers, or only to you – you choose per flight. New flights are visible to your wingmen unless you choose otherwise.</li>
<li>Pilots who are not your wingmen see your name and profile photo, so they can send you a request. Earned badges and collected routes (not the flights behind them) can be seen by signed-in pilots.</li>
<li>Airfield reviews, airfield photos and aircraft directory entries are visible to all signed-in pilots, with your name. Club members see club content; fly-out events are visible according to the visibility you choose (club, wingmen or public).</li>
<li>A live link or souvenir link can be opened by anyone who has the link, until it ends or you revoke it.</li>
<li>Moderators see reported content to handle reports. Downwind admins see feedback, error reports, beta sign-ups, verification requests and reported quiz questions to handle them, and anonymous totals (e.g. number of pilots and flights).</li>
<li>Your confirmed wingmen see a monthly leaderboard (hours, landings, airfields, activity, sectors) of you and the other wingmen – not if you set your map to "Only me" or block them.</li>
<li><b>Chat messages are not end-to-end encrypted.</b> They are encrypted in transit and stored on our provider's servers; only the members of a chat can read them in the app.</li>
</ul>

<h2>6. Purposes and legal basis</h2>
<p>We process your data to provide the app (logbook, sharing, community features) – GDPR Art. 6(1)(b), contract; to keep the service safe and fix errors (moderation, error reports) – Art. 6(1)(f), legitimate interest; and for optional features such as auto-record, live link, push or ADS-B only with your consent – Art. 6(1)(a), which you can withdraw at any time in the app or in the iPhone settings.</p>

<h2>7. Service providers and third parties</h2>
<ul>
<li><b>Supabase</b> (database, sign-in, file storage, server functions) – servers in the <b>EU (Frankfurt, Germany)</b>. Supabase Inc. is based in the USA; data transfers are covered by the EU standard contractual clauses.</li>
<li><b>Apple</b> – App Store / TestFlight distribution, Apple Push Notification service, Sign in with Apple (if you use it).</li>
<li><b>Google</b> – Google Play distribution (Android).</li>
<li><b>Google Firebase Cloud Messaging</b> – delivers push notifications to your device (push token and the notification content). Sign in with Google (if offered and you use it).</li>
<li><b>Map tiles:</b> swisstopo (Swiss Federal Office of Topography), OpenFreeMap / OpenStreetMap, terrain data from AWS Open Data. Your device loads map images directly from these services, so they see your IP address and the map area.</li>
<li><b>Weather:</b> aviationweather.gov (NOAA) – after a flight our server fetches the METAR and TAF of that time for the departure and destination airfield, shown in your logbook as a reminder; only airfield codes and times are sent, no personal data.</li>
<li><b>ADS-B:</b> currently switched off in the app. Data stored earlier stays protected and is deleted on request.</li>
<li><b>Links</b> to airfield websites and webcams open in your browser; those sites have their own privacy policies.</li>
<li><b>Resend</b> (USA) – sends service e-mails to the operator, e.g. a report about content, with the reporter's call sign or first name.</li>
<li><b>E-mail:</b> messages to ${MAIL.hello} are received through Google (Gmail, USA).</li>
<li>Push notifications for chats contain the sender's name and the beginning of the message; they are delivered through Apple and Google.</li>
<li>The app is built with Codemagic; Codemagic receives no user data.</li>
</ul>
<p><b>Transfers abroad:</b> Apple, Google, GitHub, Resend and Supabase Inc. are based in the USA. Where a company is certified under the Swiss-US and EU-US Data Privacy Framework, transfers rely on it; otherwise on the standard contractual clauses (with the Swiss addendum).</p>
<p>We do not sell personal data and do not share it for advertising.</p>

<h2>8. Retention and deletion</h2>
<ul>
<li>Your data is kept as long as you have an account.</li>
<li><b>Beta sign-ups</b> are deleted on request (write to ${MAIL.hello}) and at the latest six months after the public launch of the app.</li>
<li><b>Settings → Account → Delete account</b> deletes your account, profile, flights, tracks, photos, messages and all other personal data at once (and revokes Sign in with Apple). Reports you made are deleted with your account; error reports remain without a link to you. Backups of our provider are overwritten within at most 30 days.</li>
<li><b>Live links</b> end 2 hours after landing, or at the latest 14 hours after they were created if no landing is reported; the positions are deleted 7 days after the link has ended. <b>Souvenir links</b> stay valid until you revoke them or delete your account.</li>
<li><b>Export:</b> Settings → Data – logbook as CSV and PDF, tracks as GPX, all your data as a JSON file.</li>
</ul>

<h2>9. Your rights</h2>
<p>You can request access to your data, correction, deletion, restriction, data portability, and object to processing. Most of it you can do directly in the app; otherwise write to <a href="mailto:${MAIL.hello}">${MAIL.hello}</a>. You can complain to the Swiss Federal Data Protection and Information Commissioner (FDPIC/EDÖB, <a href="https://www.edoeb.admin.ch">edoeb.admin.ch</a>) or to the data protection authority in your EU country.</p>

<h2>10. Children</h2>
<p>Downwind is meant for pilots and passengers aged <b>16 or older</b>.</p>
<p><b>People who are not users:</b> pilots can add passengers' first names, tag passengers and share a souvenir link; passengers can leave a note on the souvenir page, which the pilot sees. Family members are linked only with both sides agreeing. The pilot is responsible for asking passengers before adding them or sharing photos of them. Anyone who does not want to appear can ask the pilot or write to ${MAIL.hello}; we then remove the data.</p>

<h2>11. This website</h2>
<p>flydownwind.ch is a static website hosted by GitHub Pages (GitHub Inc., USA). GitHub processes technical access data (e.g. IP address) to deliver the pages and keep them secure. We use no cookies and no analytics; fonts and scripts are served from this website. The app demo, the live page and the souvenir page load map images from swisstopo, OpenFreeMap and AWS (terrain) when they show a map, and the live and souvenir pages fetch the flight from our server (Supabase, EU). The beta sign-up form sends your details to Supabase (EU).</p>

<h2>12. Not for navigation</h2>
<p>Downwind is a logbook and a way to share flights. It is not for navigation and not a flight tracking or alerting service.</p>

<h2>13. Changes</h2>
<p>We update this policy when the app changes and announce important changes in the app. The date at the top shows the current version.</p>
</div>`,
  }),
  de: () => ({
    title: "Downwind – Datenschutzerklärung", desc: "Wie Downwind mit deinen Daten umgeht (revDSG und DSGVO).",
    body: `<div class="wrap prose">
<h1>Datenschutzerklärung</h1>
<p class="muted">Stand: ${UPDATED.de} · Version ${POLICY_VERSION.de}</p>
<p>Diese Erklärung zeigt, welche Personendaten die App Downwind und diese Website bearbeiten, wozu, und welche Rechte du hast. Sie richtet sich nach dem Schweizer Datenschutzgesetz (revDSG/nDSG) und für Nutzerinnen und Nutzer in der EU/im EWR nach der Datenschutz-Grundverordnung (DSGVO).</p>

<h2>1. Verantwortlich</h2>
<p>Christoph Umbricht, Huebacherstrasse 18, 5417 Untersiggenthal, Schweiz · <a href="mailto:${MAIL.hello}">${MAIL.hello}</a>. Fragen zum Datenschutz: gleiche Adresse.</p>

<h2>2. Kurz gesagt</h2>
<ul><li>Keine Werbung, kein Verkauf von Daten, keine Analyse, kein Tracking, keine Cookies auf dieser Website.</li>
<li>Deine Flüge sehen nur die Piloten, die du als Wingmen bestätigst (oder nur du).</li>
<li>Der Standort wird nur während der Aufzeichnung eines Flugs verwendet und – mit automatischer Aufzeichnung – um zu merken, dass du bei einem Flugplatz bist.</li>
<li>Die Web-Version auf flydownwind.app nutzt dasselbe Konto und dieselben Daten wie die App; sie zeichnet keinen Standort auf.</li>
<li>Du kannst jederzeit alles exportieren und dein Konto in der App löschen.</li></ul>

<h2>3. Welche Daten wir bearbeiten</h2>
<ul>
<li><b>Konto:</b> E-Mail-Adresse (Anmeldelink). Wenn du «Mit Apple anmelden» oder Google wählst, die Kennung und E-Mail-Adresse, die uns dieser Dienst übermittelt.</li>
<li><b>Profil:</b> Vorname, Nachname, Pilotenname, Profilbild, Heimatflugplatz, Lizenzen und Berechtigungen, Sprache, Links zu deinen Social-Media-Profilen, Clubs.</li>
<li><b>Ablaufdaten</b> von Berechtigungen, Medical und Lizenzen, die du eingibst – privat, nur für dich sichtbar.</li>
<li><b>Flüge:</b> Datum und Zeiten (Block- und Flugzeit), Flugplätze, Kennzeichen und Typ des Flugzeugs, Funktion (z. B. PIC), Landungen, Nachtzeit, Notizen, Fotos und der GPS-Track (Position, Höhe, Geschwindigkeit, Zeit).</li>
<li><b>Passagiere:</b> Piloten, die du als Passagiere markierst, oder Vornamen von Gästen, die du eingibst; Erinnerungs-Links, die du für sie erstellst – nur mit Einverständnis des Passagiers, nur mit Vornamen und nur mit den Fotos, die du ankreuzt; widerrufbar. Ein Passagier kann auf der Erinnerungsseite eine kurze Notiz für den Piloten hinterlassen; der Pilot entscheidet, ob sie angezeigt wird.</li>
<li><b>Gemeinsame Flüge (freiwillig):</b> Wenn du es einschaltest, vergleicht Downwind Zeiten und Flugplätze der Flüge von gegenseitigen Wingmen, um einen gemeinsamen Flug vorzuschlagen (gleiches Flugzeug, Passagier, Schlepp). Verknüpft wird nichts ohne das Ja beider Piloten.</li>
<li><b>Ausbildung (freiwillig):</b> Wenn du in Downwind mit einem Fluglehrer trainierst: die Übungen und Notizen deiner Ausbildung, sichtbar für dich und den Fluglehrer, den du wählst; persönliche Notizen bleiben privat.</li>
<li><b>Community:</b> Wingman-Anfragen und -Verbindungen, Likes, Kommentare, Chat- und Club-Chat-Nachrichten und -Fotos, Ausflüge mit Zusagen und Kommentaren, Flugplatz-Bewertungen, -Fotos und -Links, Einträge im Flugzeugverzeichnis, Abzeichen, Sektoren und gesammelte Routen, Meldungen und blockierte Piloten.</li>
<li><b>Familie und Live-Link (freiwillig):</b> Personen, die du als Familie verknüpfst, und Positionen, die du mit einem Live-Link teilst – nur wenn du ihn für einen Flug einschaltest. Andere sehen deine Position 5 Minuten verzögert und ohne Höhe oder Geschwindigkeit; der Link endet spätestens 2 Stunden nach der Landung. Verknüpfte Familienmitglieder sehen eine einfache Ansicht deiner Flüge nach der Landung und können eine «Gelandet»-Mitteilung erhalten; du kannst die Verknüpfung jederzeit beenden.</li>
<li><b>Mitteilungen:</b> ein Push-Token deines Geräts und deine Einstellungen für Mitteilungen.</li>
<li><b>Einstellungen:</b> deine App-Einstellungen (z. B. Sprache, Sichtbarkeit, Theorie-Quiz) und, sobald nötig, Version und Zeitpunkt deiner Zustimmung zu den Nutzungsbedingungen.</li>
<li><b>Theorie-Quiz (freiwillig):</b> deine Antworten auf die Theoriefragen (Frage, richtig oder falsch, Zeitpunkt, Katalogversion) – privat, nur du siehst sie, keine Rangliste. Wenn du eine Frage meldest: Grund, dein Text und die App-Sprache; die Admins sehen die Meldung, um die Frage zu prüfen.</li>
<li><b>Feedback</b>, das du sendest: Text, optional ein Bildschirmfoto, App-Version und Gerätetyp.</li>
<li><b>Fehlerberichte:</b> Fehlermeldung, technische Angaben, App-Version und Plattform, damit wir Fehler beheben können.</li>
<li><b>Beta-Anmeldung auf dieser Website (freiwillig):</b> Vorname, Nachname, E-Mail-Adresse, wie du auf Downwind gekommen bist, und deine Nachricht – nur, um dich zur TestFlight-Beta einzuladen. Das Formular sendet die Angaben erst beim Absenden an unsere Datenbank (Supabase, Frankfurt).</li>
<li><b>Verifizierung (freiwillig):</b> Wenn du als offizielles Konto eines Flugplatzes oder Clubs oder als Fluglehrer angezeigt werden möchtest: die Kontakt-E-Mail und Nachricht, die du eingibst; bei Fluglehrern zusätzlich ein Foto der Lizenzseite mit der FI-Berechtigung und deren Ablaufdatum. Die Anfrage sehen nur die Downwind-Admins. <b>Das Foto wird gelöscht, sobald über die Anfrage entschieden ist.</b> Die bestätigte Rolle (z. B. «offizielles Konto von LSZG», «FI») und das Datum sehen angemeldete Piloten. Flugplatzkonten können Rückmeldungen zu Platzrunden senden, optional mit Foto oder PDF des offiziellen Platzrundenplans (nur für Admins sichtbar).</li>
</ul>

<h2>4. Standort</h2>
<ul>
<li><b>Während der Aufzeichnung</b> eines Flugs (von dir oder automatisch gestartet) verwendet die App GPS für den Track – auch im Hintergrund.</li>
<li><b>Automatische Aufzeichnung</b> (freiwillig, Freigabe «Immer»): Ausserhalb von Flugplätzen verwendet Downwind kein GPS; iOS meldet der App nur, wenn du einen Bereich von etwa 2 km um einen nahen Flugplatz betrittst (Geofence). Beim Flugplatz erkennt GPS Rollen, Start und Landung.</li>
<li>Nach der Landung bleibt ein aufgezeichneter Flug ein <b>privater Entwurf</b> auf deinem Handy, bis du ihn prüfst und teilst. Du kannst die automatische Aufzeichnung jederzeit ausschalten oder pausieren.</li>
<li><b>Bewegung &amp; Fitness</b> (iPhone, nur mit automatischer Aufzeichnung): Um Auto- und Zugfahrten von Flügen zu unterscheiden, fragt Downwind iOS, ob das Handy während einer Aufzeichnung in einem Fahrzeug war. Das wird nur auf deinem Handy geprüft; nichts über deine Bewegung wird an uns gesendet. Eine Aufzeichnung, die eine Fahrt war, wird nicht behalten.</li>
<li>Um zu prüfen, ob eine Aufzeichnung wirklich ein Flug war, lädt die App zudem Geländehöhen (AWS Open Data) für das Gebiet der Aufzeichnung.</li>
<li><b>Android:</b> Downwind zeichnet erst auf, wenn du «Aufzeichnung starten» tippst, und hört auf, wenn du «Stopp» tippst; währenddessen ist immer eine Mitteilung sichtbar. Eine automatische Aufzeichnung gibt es auf Android noch nicht, und sonst verwendet Downwind deinen Standort nicht im Hintergrund.</li>
</ul>

<h2>5. Wer was sieht</h2>
<ul>
<li>Flüge, Tracks, Fotos und Statistiken sehen <b>bestätigte Wingmen</b> (beide haben zugestimmt), markierte Passagiere oder nur du – du wählst pro Flug. Neue Flüge sehen deine Wingmen, ausser du wählst etwas anderes.</li>
<li>Piloten, die nicht deine Wingmen sind, sehen deinen Namen und dein Profilbild, damit sie dir eine Anfrage schicken können. Erreichte Abzeichen und gesammelte Routen (nicht die Flüge dahinter) können angemeldete Piloten sehen.</li>
<li>Flugplatz-Bewertungen, -Fotos und Einträge im Flugzeugverzeichnis sehen alle angemeldeten Piloten, mit deinem Namen. Clubmitglieder sehen die Inhalte des Clubs; Ausflüge sind so sichtbar, wie du es wählst (Club, Wingmen oder öffentlich).</li>
<li>Einen Live-Link oder Erinnerungs-Link kann öffnen, wer den Link hat – bis er endet oder du ihn widerrufst.</li>
<li>Moderatoren sehen gemeldete Inhalte, um Meldungen zu bearbeiten. Die Downwind-Admins sehen Feedback, Fehlerberichte, Beta-Anmeldungen, Verifizierungs-Anfragen und gemeldete Quizfragen, um sie zu bearbeiten, sowie anonyme Gesamtzahlen (z. B. Anzahl Piloten und Flüge).</li>
<li>Deine bestätigten Wingmen sehen eine Monats-Rangliste (Stunden, Landungen, Flugplätze, Aktivität, Sektoren) von dir und den anderen Wingmen – nicht, wenn deine Karte auf «Nur ich» steht oder du sie blockierst.</li>
<li><b>Chatnachrichten sind nicht Ende-zu-Ende-verschlüsselt.</b> Sie werden verschlüsselt übertragen und auf den Servern unseres Anbieters gespeichert; lesen können sie in der App nur die Mitglieder eines Chats.</li>
</ul>

<h2>6. Zwecke und Rechtsgrundlagen</h2>
<p>Wir bearbeiten deine Daten, um die App bereitzustellen (Flugbuch, Teilen, Community) – DSGVO Art. 6 Abs. 1 lit. b, Vertrag; um den Dienst sicher zu halten und Fehler zu beheben (Moderation, Fehlerberichte) – Art. 6 Abs. 1 lit. f, berechtigtes Interesse; und für freiwillige Funktionen wie automatische Aufzeichnung, Live-Link, Push oder ADS-B nur mit deiner Einwilligung – Art. 6 Abs. 1 lit. a, die du jederzeit in der App oder in den iPhone-Einstellungen widerrufen kannst.</p>

<h2>7. Dienstleister und Dritte</h2>
<ul>
<li><b>Supabase</b> (Datenbank, Anmeldung, Dateispeicher, Serverfunktionen) – Server in der <b>EU (Frankfurt, Deutschland)</b>. Supabase Inc. hat ihren Sitz in den USA; Übermittlungen sind durch die EU-Standardvertragsklauseln abgesichert.</li>
<li><b>Apple</b> – Verteilung über App Store / TestFlight, Apple Push Notification service, «Mit Apple anmelden» (wenn du es nutzt).</li>
<li><b>Google</b> – Verteilung über Google Play (Android).</li>
<li><b>Google Firebase Cloud Messaging</b> – stellt Push-Mitteilungen auf dein Gerät zu (Push-Token und Inhalt der Mitteilung). Anmeldung mit Google (wenn angeboten und von dir genutzt).</li>
<li><b>Kartenkacheln:</b> swisstopo (Bundesamt für Landestopografie), OpenFreeMap / OpenStreetMap, Geländedaten von AWS Open Data. Dein Gerät lädt die Kartenbilder direkt bei diesen Diensten; sie sehen deine IP-Adresse und den Kartenausschnitt.</li>
<li><b>Wetter:</b> aviationweather.gov (NOAA) – nach einem Flug holt unser Server das METAR und den TAF von damals für Start- und Zielflugplatz, als Erinnerung in deinem Flugbuch; es werden nur Flugplatz-Codes und Zeiten übermittelt, keine Personendaten.</li>
<li><b>ADS-B:</b> in der App zurzeit ausgeschaltet. Früher gespeicherte Daten bleiben geschützt und werden auf Wunsch gelöscht.</li>
<li><b>Links</b> zu Flugplatz-Websites und Webcams öffnen sich in deinem Browser; dort gelten deren Datenschutzerklärungen.</li>
<li><b>Resend</b> (USA) – verschickt Service-E-Mails an den Betreiber, z. B. eine Meldung zu Inhalten, mit Rufzeichen oder Vornamen der meldenden Person.</li>
<li><b>E-Mail:</b> Nachrichten an ${MAIL.hello} gehen über Google (Gmail, USA) ein.</li>
<li>Push-Mitteilungen zu Chats enthalten den Namen der absendenden Person und den Anfang der Nachricht; sie werden über Apple und Google zugestellt.</li>
<li>Die App wird mit Codemagic gebaut; Codemagic erhält keine Nutzerdaten.</li>
</ul>
<p><b>Übermittlung ins Ausland:</b> Apple, Google, GitHub, Resend und Supabase Inc. haben ihren Sitz in den USA. Ist ein Unternehmen unter dem Swiss-U.S. und EU-U.S. Data Privacy Framework zertifiziert, stützt sich die Übermittlung darauf, sonst auf die Standardvertragsklauseln (mit Schweizer Zusatz).</p>
<p>Wir verkaufen keine Personendaten und geben sie nicht für Werbung weiter.</p>

<h2>8. Aufbewahrung und Löschung</h2>
<ul>
<li>Deine Daten bleiben gespeichert, solange du ein Konto hast.</li>
<li><b>Beta-Anmeldungen</b> löschen wir auf Wunsch (Nachricht an ${MAIL.hello}) und spätestens sechs Monate nach dem öffentlichen Start der App.</li>
<li><b>Einstellungen → Konto → Konto löschen</b> löscht Konto, Profil, Flüge, Tracks, Fotos, Nachrichten und alle anderen Personendaten sofort (und widerruft «Mit Apple anmelden»). Deine Meldungen werden mit dem Konto gelöscht; Fehlerberichte bleiben ohne Verbindung zu dir. Sicherungskopien unseres Anbieters werden innert höchstens 30 Tagen überschrieben.</li>
<li><b>Live-Links</b> enden 2 Stunden nach der Landung, spätestens 14 Stunden nach dem Erstellen, falls keine Landung gemeldet wird; die Positionen werden 7 Tage nach dem Ende des Links gelöscht. <b>Erinnerungs-Links</b> gelten, bis du sie widerrufst oder dein Konto löschst.</li>
<li><b>Export:</b> Einstellungen → Daten – Flugbuch als CSV und PDF, Tracks als GPX, alle deine Daten als JSON-Datei.</li>
</ul>

<h2>9. Deine Rechte</h2>
<p>Du kannst Auskunft über deine Daten, Berichtigung, Löschung, Einschränkung und Datenherausgabe verlangen und der Bearbeitung widersprechen. Das meiste geht direkt in der App; sonst schreib an <a href="mailto:${MAIL.hello}">${MAIL.hello}</a>. Du kannst dich beim Eidgenössischen Datenschutz- und Öffentlichkeitsbeauftragten (EDÖB, <a href="https://www.edoeb.admin.ch">edoeb.admin.ch</a>) oder bei der Datenschutzbehörde deines EU-Landes beschweren.</p>

<h2>10. Kinder</h2>
<p>Downwind ist für Piloten und Passagiere ab <b>16 Jahren</b> gedacht.</p>
<p><b>Personen, die Downwind nicht nutzen:</b> Piloten können Vornamen von Passagieren erfassen, Passagiere markieren und einen Erinnerungs-Link teilen; Passagiere können auf der Erinnerungsseite eine Notiz hinterlassen, die der Pilot sieht. Familienmitglieder werden nur verbunden, wenn beide Seiten zustimmen. Der Pilot ist dafür verantwortlich, Passagiere zu fragen, bevor er sie erfasst oder Fotos von ihnen teilt. Wer nicht erscheinen möchte, kann den Piloten fragen oder an ${MAIL.hello} schreiben; wir entfernen die Daten dann.</p>

<h2>11. Diese Website</h2>
<p>flydownwind.ch ist eine statische Website bei GitHub Pages (GitHub Inc., USA). GitHub bearbeitet technische Zugriffsdaten (z. B. IP-Adresse), um die Seiten auszuliefern und sicher zu halten. Wir verwenden keine Cookies und keine Analyse; Schriften und Skripte kommen von dieser Website. Die App-Demo, die Live-Seite und die Erinnerungsseite laden Kartenbilder von swisstopo, OpenFreeMap und AWS (Gelände), wenn sie eine Karte zeigen, und die Live- und Erinnerungsseite holen den Flug von unserem Server (Supabase, EU). Das Beta-Formular schickt deine Angaben an Supabase (EU).</p>

<h2>12. Nicht zur Navigation</h2>
<p>Downwind ist ein Flugbuch und eine Möglichkeit, Flüge zu teilen. Es ist nicht zur Navigation bestimmt und kein Dienst zur Flugverfolgung oder Alarmierung.</p>

<h2>13. Änderungen</h2>
<p>Wir passen diese Erklärung an, wenn sich die App ändert, und kündigen wichtige Änderungen in der App an. Das Datum oben zeigt den aktuellen Stand.</p>
</div>`,
  }),
};

const notFound = {
  en: () => ({ title: "Page not found – Downwind", desc: "Page not found", body: `<div class="wrap prose"><h1>Page not found</h1><p>This page does not exist (any more). <a href="/">Back to the start page</a> · <a href="/de/">Zur deutschen Startseite</a></p></div>` }),
};


// ---------- beta terms (draft wording, to be checked by a lawyer before the App Store launch) ----------
const TERMS_UPDATED = { en: "8 October 2026", de: "8. Oktober 2026" };
const terms = {
  en: () => ({
    title: "Beta terms – Downwind", desc: "Terms for taking part in the Downwind beta on TestFlight.",
    body: `<div class="wrap prose"><h1>Beta terms</h1>
<p class="muted">Last updated: ${TERMS_UPDATED.en} · Version 1.0</p>
<p>These terms apply to taking part in the beta of the Downwind app (Apple TestFlight) and its web version (flydownwind.app), provided by Christoph Umbricht, Untersiggenthal, Switzerland («Downwind», «we»). By signing up for the beta or using a beta version you accept them. Our <a href="/privacy/">privacy policy</a> applies as well.</p>
<h2>1. Beta software</h2><p>Beta versions are test versions. They can contain errors, crash or show wrong values. Features can change or disappear without notice.</p>
<h2>2. Not for navigation – the pilot in command decides</h2><p>Downwind is <b>not for navigation and not for flight planning</b>. Downwind shows no map, position or flight data during a flight. Maps, traffic circuits (only those verified by the airfield are shown prominently), routes and the 90-day numbers are for information only. Plan and fly with official charts, AIP, VAC and NOTAM. The responsibility for every flight stays with the pilot in command.</p>
<h2>3. Safety</h2><p>Operate the app before taxi and after shutdown only – never in critical phases of flight. Never fly lower, faster, longer or in worse weather because of Downwind, its challenges or routes.</p>
<h2>4. Your logbook and your data</h2><p>Please keep your <b>official logbook</b>; Downwind does not replace it during the beta. In rare cases data can be lost during the beta – export your logbook regularly (Settings → Data). How we handle personal data is described in the <a href="/privacy/">privacy policy</a>.</p>
<h2>5. Costs and Pro</h2><p>The beta is free. As a thank you, beta testers get Downwind Pro until the date shown in the app. Pro never renews automatically and nothing becomes payable without your active purchase in the App Store; prices after the launch are announced in advance.</p>
<h2>6. Feedback</h2><p>We are grateful for feedback. You allow us to use your suggestions to improve Downwind, free of charge and without an obligation to implement them.</p>
<h2>7. Content and behaviour</h2><p>You are responsible for what you post (flights, photos, comments, messages) and need the rights to it; share photos of other people only with their consent. No unlawful, offensive or misleading content. We may hide content and block accounts that break these rules.</p>
<h2>8. End of the beta</h2><p>TestFlight versions expire after 90 days. We can end the beta or your participation at any time. You can leave at any time and delete your account in the app (Settings → Account).</p>
<h2>9. Liability</h2><p>Downwind is provided «as is», without warranty of availability or accuracy. Liability is excluded as far as the law permits; this does not apply to intent or gross negligence (Art. 100 Swiss Code of Obligations) or to mandatory consumer law.</p>
<h2>10. Law and place of jurisdiction</h2><p>Swiss law applies. Place of jurisdiction is Baden (canton of Aargau), unless a mandatory place of jurisdiction applies.</p>
<p>Questions: <a href="mailto:${MAIL.hello}">${MAIL.hello}</a></p></div>`,
  }),
  de: () => ({
    title: "Beta-Bedingungen – Downwind", desc: "Bedingungen für die Teilnahme an der Downwind-Beta über TestFlight.",
    body: `<div class="wrap prose"><h1>Beta-Bedingungen</h1>
<p class="muted">Stand: ${TERMS_UPDATED.de} · Version 1.0</p>
<p>Diese Bedingungen gelten für die Teilnahme an der Beta der App Downwind (Apple TestFlight) und ihrer Web-Version (flydownwind.app), angeboten von Christoph Umbricht, Untersiggenthal («Downwind», «wir»). Mit der Anmeldung zur Beta oder der Nutzung einer Beta-Version akzeptierst du sie. Zusätzlich gilt unsere <a href="/de/privacy/">Datenschutzerklärung</a>.</p>
<h2>1. Beta-Software</h2><p>Beta-Versionen sind Testversionen. Sie können Fehler enthalten, abstürzen oder falsche Werte anzeigen. Funktionen können sich ohne Ankündigung ändern oder wegfallen.</p>
<h2>2. Nicht zur Navigation – der PIC entscheidet</h2><p>Downwind ist <b>nicht zur Navigation und nicht zur Flugvorbereitung</b> bestimmt. Während des Flugs zeigt Downwind keine Karte, Position oder Flugdaten. Karten, Platzrunden (gross nur, wenn vom Flugplatz geprüft), Routen und die 90-Tage-Zahlen dienen nur zur Information. Plane und fliege mit offiziellen Karten, AIP, VAC und NOTAM. Die Verantwortung für jeden Flug liegt beim verantwortlichen Piloten (PIC).</p>
<h2>3. Sicherheit</h2><p>Bediene die App nur vor dem Rollen und nach dem Abstellen – nie in kritischen Flugphasen. Fliege wegen Downwind, seiner Challenges oder Routen nie tiefer, schneller, länger oder bei schlechterem Wetter.</p>
<h2>4. Dein Flugbuch und deine Daten</h2><p>Führe bitte dein <b>offizielles Flugbuch</b> weiter; Downwind ersetzt es während der Beta nicht. In seltenen Fällen können während der Beta Daten verloren gehen – exportiere dein Flugbuch regelmässig (Einstellungen → Daten). Wie wir mit Personendaten umgehen, steht in der <a href="/de/privacy/">Datenschutzerklärung</a>.</p>
<h2>5. Kosten und Pro</h2><p>Die Beta ist gratis. Als Dankeschön erhalten Beta-Testerinnen und -Tester Downwind Pro bis zu dem Datum, das in der App angezeigt wird. Pro verlängert sich nie automatisch, und ohne deinen aktiven Kauf im App Store wird nichts kostenpflichtig; Preise nach dem Start kündigen wir vorher an.</p>
<h2>6. Feedback</h2><p>Wir freuen uns über Rückmeldungen. Du erlaubst uns, deine Vorschläge kostenlos zur Verbesserung von Downwind zu verwenden – ohne Pflicht, sie umzusetzen.</p>
<h2>7. Inhalte und Verhalten</h2><p>Du bist verantwortlich für das, was du teilst (Flüge, Fotos, Kommentare, Nachrichten), und brauchst die Rechte daran; Fotos von anderen Personen nur mit deren Einverständnis. Keine rechtswidrigen, beleidigenden oder irreführenden Inhalte. Wir dürfen Inhalte ausblenden und Konten sperren, die gegen diese Regeln verstossen.</p>
<h2>8. Ende der Beta</h2><p>TestFlight-Versionen laufen nach 90 Tagen ab. Wir können die Beta oder deine Teilnahme jederzeit beenden. Du kannst jederzeit aussteigen und dein Konto in der App löschen (Einstellungen → Konto).</p>
<h2>9. Haftung</h2><p>Downwind wird «wie besehen» angeboten, ohne Gewähr für Verfügbarkeit oder Richtigkeit. Die Haftung ist ausgeschlossen, soweit das Gesetz es zulässt; ausgenommen sind Absicht und grobe Fahrlässigkeit (Art. 100 OR) sowie zwingendes Konsumentenrecht.</p>
<h2>10. Recht und Gerichtsstand</h2><p>Es gilt Schweizer Recht. Gerichtsstand ist Baden (Kanton Aargau), soweit kein zwingender Gerichtsstand gilt.</p>
<p>Fragen: <a href="mailto:${MAIL.hello}">${MAIL.hello}</a></p></div>`,
  }),
};

/* ---------- write ---------- */
const ROOT = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"));
const out = (rel, html) => { const f = path.join(ROOT, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, html); };
const PAGES = { home, beta, terms, support, privacy, imprint };
const urls = [];
for (const lang of ["en", "de"]) for (const [name, p] of Object.entries(PAGES)) {
  const slug = name === "home" ? "" : name, c = p[lang]();
  out(path.join(lang === "de" ? "de" : "", slug, "index.html"), layout({ lang, page: name === "home" ? "home" : name, ...c }));
  urls.push(SITE + url(lang, slug));
}
out("404.html", layout({ lang: "en", page: "404", noindex: true, ...notFound.en() }));
// /get/: one link for shares, posters, souvenir and live pages – sends iPhone / Android to the right store once STORE has the links
out("get/index.html", layout({ lang: "en", page: "get", noindex: true, title: "Get Downwind", desc: "Downwind for iPhone and Android.",
  body: `<div class="wrap prose"><h1>Get Downwind</h1>
<p>The social logbook for private pilots – free for iPhone and Android.</p>
<p class="row">${STORE.ios ? `<a class="btn store" href="${STORE.ios}" rel="noopener"><span class="store-k">Get it on the</span>App Store</a>` : ""}${STORE.android ? `<a class="btn store" href="${STORE.android}" rel="noopener"><span class="store-k">Get it on</span>Google Play</a>` : ""}</p>
${LIVE ? "" : `<p><b>Coming to the App Store on 1 January 2027, Android in January.</b> Until then: <a href="/" data-signup>join the beta</a> (iPhone or the Android test) or look at the <a href="/#demo">app demo</a>.</p>`}
<p class="muted">Deutsch: <a href="/de/">flydownwind.ch/de</a>. Downwind is not for navigation.</p></div>
<script>(function(){var ua=navigator.userAgent,ios=${JSON.stringify(STORE.ios)},and=${JSON.stringify(STORE.android)};if(/iPhone|iPad|iPod/.test(ua)&&ios)location.replace(ios);else if(/Android/.test(ua)&&and)location.replace(and);})()</script>` }));

// sample file for Apple's app review (task apple-demokonto): English only, not in the sitemap
out("demo/index.html", layout({ lang: "en", page: "demo", noindex: true, title: "Downwind – Sample track",
  desc: "A sample GPX file to try the track import of Downwind.",
  body: `<div class="wrap prose"><h1>Sample track</h1>
<p>A small sample flight to try the track import of Downwind without flying: two traffic circuits at Bern-Belp (LSZB), runway 14.
It is a synthetic track, not a real flight.</p>
<p><a class="btn" href="/demo/downwind-sample-circuits.gpx" download>Download the sample GPX</a></p>
<h2>How to import it on the iPhone</h2>
<ol><li>Tap <b>Download the sample GPX</b> above. Safari saves the file to <b>Files → Downloads</b>.</li>
<li>Open Downwind and tap the <b>+</b> button.</li>
<li>Choose <b>Import track</b>, tap <b>tap to choose a file</b> and pick <b>downwind-sample-circuits.gpx</b> from Downloads.</li>
<li>Check the flight and save it – it appears in the logbook and on the map.</li></ol>
<p class="muted">Downwind is a social flight log and is not for navigation.</p></div>` }));
// terms of use (version 1, released 8 Dec 2026: private operator Christoph Umbricht, app free): linked in the footer, in the sitemap
const TOU = JSON.parse(fs.readFileSync(path.join(ROOT, "content-terms-of-use.json"), "utf8"));
const touHtml = x => x.sections.map(([h, ps]) => `<h2>${h}</h2>${ps.map(q => `<p>${q.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")}</p>`).join("")}`).join("\n");
for (const lang of ["en", "de"]) { const x = TOU[lang];
  out(path.join(lang === "de" ? "de" : "", "terms-of-use", "index.html"), layout({ lang, page: "terms-of-use", title: `Downwind – ${x.title}`, desc: x.title,
    body: `<div class="wrap prose">${x.draft ? `<p class="note"><b>${x.draft}</b></p>` : ""}<h1>${x.title}</h1><p class="muted">${x.stand}</p>${touHtml(x)}</div>` })); urls.push(SITE + url(lang, "terms-of-use")); }
out("robots.txt", `User-agent: *\nAllow: /\nDisallow: /app-demo/\nSitemap: ${SITE}/sitemap.xml\n`);
out("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>${u}</loc></url>`).join("\n")}\n</urlset>\n`);
out("CNAME", "flydownwind.ch\n");
out(".nojekyll", "");
console.log(`written: ${urls.length} pages + 404, robots.txt, sitemap.xml, CNAME`);
