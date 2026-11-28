/* =========================================================
   UE și România · EPAS Onicescu — interactivitate
   ========================================================= */
(function () {
  "use strict";

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Steaguri de pe flagcdn.com (codurile ISO); dacă nu se încarcă, apare codul țării
  const flagSrc = (code) => `https://flagcdn.com/w160/${code.toLowerCase()}.png`;
  const flagImg = (code, name, cls = "") =>
    `<img class="${cls}" src="${flagSrc(code)}" alt="Steagul ${name}" loading="lazy" onerror="this.onerror=null;this.replaceWith(Object.assign(document.createElement('span'),{className:'flag-fallback',textContent:'${code.toUpperCase()}'}))">`;

  const fmt = (n) => n.toLocaleString("ro-RO");

  /* ---------------------------------------------------------
     DATE
     --------------------------------------------------------- */
  // cod, nume, an aderare, locuri PE 2024–2029, an euro (null = nu), Schengen, populație (mil., aprox. 2024), capitală
  const COUNTRIES = [
    ["be", "Belgia", 1957, 22, 1999, true, 11.8, "Bruxelles"],
    ["fr", "Franța", 1957, 81, 1999, true, 68.4, "Paris"],
    ["de", "Germania", 1957, 96, 1999, true, 83.4, "Berlin"],
    ["it", "Italia", 1957, 76, 1999, true, 59.0, "Roma"],
    ["lu", "Luxemburg", 1957, 6, 1999, true, 0.7, "Luxemburg"],
    ["nl", "Țările de Jos", 1957, 31, 1999, true, 17.9, "Amsterdam"],
    ["dk", "Danemarca", 1973, 15, null, true, 6.0, "Copenhaga"],
    ["ie", "Irlanda", 1973, 14, 1999, false, 5.3, "Dublin"],
    ["gr", "Grecia", 1981, 21, 2001, true, 10.4, "Atena"],
    ["pt", "Portugalia", 1986, 21, 1999, true, 10.6, "Lisabona"],
    ["es", "Spania", 1986, 61, 1999, true, 48.6, "Madrid"],
    ["at", "Austria", 1995, 20, 1999, true, 9.2, "Viena"],
    ["fi", "Finlanda", 1995, 15, 1999, true, 5.6, "Helsinki"],
    ["se", "Suedia", 1995, 21, null, true, 10.6, "Stockholm"],
    ["cy", "Cipru", 2004, 6, 2008, false, 0.9, "Nicosia"],
    ["cz", "Cehia", 2004, 21, null, true, 10.9, "Praga"],
    ["ee", "Estonia", 2004, 7, 2011, true, 1.4, "Tallinn"],
    ["hu", "Ungaria", 2004, 21, null, true, 9.6, "Budapesta"],
    ["lv", "Letonia", 2004, 9, 2014, true, 1.9, "Riga"],
    ["lt", "Lituania", 2004, 11, 2015, true, 2.9, "Vilnius"],
    ["mt", "Malta", 2004, 6, 2008, true, 0.6, "La Valletta"],
    ["pl", "Polonia", 2004, 53, null, true, 36.6, "Varșovia"],
    ["sk", "Slovacia", 2004, 15, 2009, true, 5.4, "Bratislava"],
    ["si", "Slovenia", 2004, 9, 2007, true, 2.1, "Ljubljana"],
    ["bg", "Bulgaria", 2007, 17, 2026, true, 6.4, "Sofia"],
    ["ro", "România", 2007, 33, null, true, 19.1, "București"],
    ["hr", "Croația", 2013, 12, 2023, true, 3.9, "Zagreb"],
  ].map(([code, name, year, seats, euro, schengen, pop, capital]) => ({ code, name, year, seats, euro, schengen, pop, capital }));
  const byCode = Object.fromEntries(COUNTRIES.map((c) => [c.code, c]));
  const TOTAL_POP = COUNTRIES.reduce((s, c) => s + c.pop, 0);

  const TIMELINE = [
    { year: 1950, title: "Declarația Schuman", tag: "Începutul", img: "img/schuman.jpg",
      text: "Pe 9 mai 1950, Robert Schuman, ministrul de externe al Franței, a propus ca producția de cărbune și oțel să fie gestionată în comun, pentru ca nicio țară să nu se poată înarma în secret împotriva celorlalte. Acestea erau materiile prime folosite în pregătirile de război. Pe 9 mai sărbătorim Ziua Europei." },
    { year: 1952, title: "Comunitatea Europeană a Cărbunelui și Oțelului", tag: "6 țări fondatoare", flags: ["be", "fr", "de", "it", "lu", "nl"],
      text: "Belgia, Franța, Germania, Italia, Luxemburg și Țările de Jos au înființat Comunitatea Europeană a Cărbunelui și Oțelului. Această comunitate stă la originea Uniunii Europene de azi." },
    { year: 1957, title: "Tratatul de la Roma", tag: "Comunitatea Economică Europeană", img: "img/tratatul-roma.jpg",
      text: "Cele șase țări fondatoare au decis să își extindă cooperarea și la alte sectoare economice. În 1957 au semnat Tratatul de la Roma, prin care s-a înființat Comunitatea Economică Europeană." },
    { year: 1973, title: "Prima extindere", tag: "9 membri", flags: ["dk", "ie", "gb"],
      text: "Danemarca, Irlanda și Regatul Unit al Marii Britanii au aderat la Comunitate." },
    { year: 1981, title: "Grecia se alătură", tag: "10 membri", flags: ["gr"],
      text: "În 1981 a aderat Grecia." },
    { year: 1986, title: "Extinderea spre sud", tag: "12 membri", flags: ["pt", "es"],
      text: "Cinci ani mai târziu, în 1986, au aderat Portugalia și Spania." },
    { year: 1995, title: "Austria, Finlanda și Suedia", tag: "15 membri", flags: ["at", "fi", "se"],
      text: "Austria, Finlanda și Suedia s-au alăturat Uniunii Europene, iar numărul membrilor a ajuns la 15." },
    { year: 2004, title: "Cea mai mare extindere", tag: "25 de membri", flags: ["ee", "lv", "lt", "pl", "cz", "sk", "si", "hu", "cy", "mt"],
      text: "După sfârșitul Războiului Rece și căderea Zidului Berlinului (1989), țările din Europa Centrală și de Est și-au reformat sistemele și au cerut aderarea. În 2004 au devenit membre Estonia, Letonia, Lituania, Polonia, Cehia, Slovacia, Slovenia și Ungaria, plus insulele mediteraneene Cipru și Malta." },
    { year: 2007, title: "România intră în UE!", tag: "27 de membri", ro: true, flags: ["ro", "bg"],
      text: "Pe 1 ianuarie 2007, România și Bulgaria au aderat la Uniunea Europeană. A fost unul dintre cele mai importante momente din istoria recentă a României." },
    { year: 2013, title: "Croația, cel mai nou membru", tag: "28 de membri", flags: ["hr"],
      text: "Croația a aderat în 2013 și este, până astăzi, ultimul stat care a intrat în UE." },
    { year: 2020, title: "Brexit", tag: "27 de membri", flags: ["gb", "eu"],
      text: "În iunie 2016, Regatul Unit al Marii Britanii și Irlandei de Nord a votat pentru ieșirea din UE. După o perioadă de tranziție, pe 31 ianuarie 2020 a ieșit oficial. Este primul stat care a părăsit Uniunea." },
  ];
  const FLAG_NAMES = { gb: "Regatul Unit", eu: "Uniunea Europeană" };

  const INSTITUTIONS = [
    { id: "pe", name: "Parlamentul European", short: "Parlamentul", img: "img/parlament.jpg", where: "Strasbourg și Bruxelles", role: "Vocea cetățenilor",
      text: [
        "Parlamentul European reprezintă cetățenii țărilor UE. Membrii săi sunt aleși direct, o dată la 5 ani. Țările mai mari au mai mulți membri decât cele mici.",
        "Împreună cu Consiliul UE adoptă legile europene: dacă cele două nu se pun de acord, nu există lege nouă. Parlamentul alege președintele Comisiei Europene, aprobă cei 27 de comisari și adoptă bugetul UE.",
      ],
      keys: [["720", "membri"], ["5 ani", "mandat"], ["12×/an", "sesiuni la Strasbourg"]] },
    { id: "ce", name: "Consiliul European", short: "Consiliul European", img: "img/consiliul-european.jpg", where: "Bruxelles", role: "Stabilește direcția",
      text: [
        "Reunește președinții sau prim-miniștrii țărilor UE. Se întâlnesc de cel puțin patru ori pe an, la „summituri europene”.",
        "Stabilește prioritățile și direcțiile politice generale ale UE. Nu negociază și nu adoptă legi: el stabilește agenda politică. Este condus de un președinte ales o dată la doi ani și jumătate.",
      ],
      keys: [["27", "șefi de stat sau de guvern"], ["≥4", "summituri pe an"], ["2,5 ani", "mandatul președintelui"]] },
    { id: "cue", name: "Consiliul Uniunii Europene", short: "Consiliul UE", img: "img/summit.jpg", where: "Bruxelles și Luxemburg", role: "Vocea guvernelor",
      text: [
        "Reprezintă guvernele statelor membre, de aceea i se mai spune „Consiliul de miniștri”. Miniștrii se reunesc după temă: finanțe, mediu, energie, justiție etc.",
        "Este unul dintre cele două organe care decid: adoptă legi și coordonează politici, elaborează politica externă și de securitate comună și, împreună cu Parlamentul, adoptă bugetul UE. Decide cu majoritate de voturi și, în unele cazuri, în unanimitate.",
      ],
      keys: [["27", "miniștri la fiecare reuniune"], ["6 luni", "președinția prin rotație"], ["~80%", "legi votate cu majoritate calificată"]] },
    { id: "com", name: "Comisia Europeană", short: "Comisia", img: "img/berlaymont.jpg", where: "Bruxelles (clădirea Berlaymont)", role: "Puterea executivă",
      text: [
        "Este alcătuită din 27 de comisari, câte unul pentru fiecare țară, și răspunde de funcționarea de zi cu zi a UE. Mandatul durează cinci ani. Comisarii nu reprezintă țara lor, ci interesul comun al UE.",
        "Comisia propune legi noi și programe. Înainte, cere părerea parlamentelor naționale, a guvernelor, a experților și a publicului. Gestionează politicile și bugetul UE și verifică dacă țările aplică corect legislația europeană.",
      ],
      keys: [["27", "comisari"], ["5 ani", "mandat"], ["1", "inițiază legile"]] },
    { id: "cj", name: "Curtea de Justiție a UE", short: "Curtea de Justiție", img: "img/curtea-justitie.jpg", where: "Luxemburg", role: "Garantul legii",
      text: [
        "Se asigură că legislația UE este interpretată și aplicată la fel în toate țările membre.",
        "Rezolvă litigiile dintre guvernele naționale și instituțiile europene. Și cetățenii, firmele sau organizațiile se pot adresa Curții dacă le-au fost încălcate drepturile de către o instituție a UE.",
      ],
      keys: [["27", "judecători, câte unul din fiecare țară"], ["Luxemburg", "sediul"]] },
    { id: "bce", name: "Banca Centrală Europeană", short: "BCE", img: "img/bce.jpg", where: "Frankfurt", role: "Gardianul monedei euro",
      text: [
        "Gestionează moneda euro și politica monetară a țărilor din zona euro.",
        "Principala ei misiune este să mențină prețurile stabile, astfel încât banii să își păstreze valoarea.",
      ],
      keys: [["21", "țări în zona euro"], ["Frankfurt", "sediul"]] },
    { id: "cc", name: "Curtea de Conturi Europeană", short: "Curtea de Conturi", img: "img/curtea-conturi.jpg", where: "Luxemburg", role: "Verifică banii UE",
      text: [
        "Verifică dacă fondurile UE sunt colectate și cheltuite corect, legal și eficient.",
        "Este „auditorul extern” al Uniunii: protejează banii contribuabililor europeni.",
      ],
      keys: [["27", "membri, câte unul din fiecare țară"], ["Luxemburg", "sediul"]] },
  ];

  const GROUPS = [
    { id: "left", name: "Stânga (The Left)", seats: 46, color: "#b5121b" },
    { id: "sd", name: "Socialiști și Democrați (S&D)", seats: 136, color: "#e3242b" },
    { id: "greens", name: "Verzi/ALE", seats: 53, color: "#1d8a3c" },
    { id: "renew", name: "Renew Europe", seats: 77, color: "#29a3e6" },
    { id: "epp", name: "Partidul Popular European (PPE)", seats: 188, color: "#1a4f9c" },
    { id: "ecr", name: "Conservatori și Reformiști (ECR)", seats: 78, color: "#2d7fc1" },
    { id: "pfe", name: "Patrioți pentru Europa (PfE)", seats: 84, color: "#3b2f8f" },
    { id: "esn", name: "Europa Națiunilor Suverane (ESN)", seats: 25, color: "#0f3466" },
    { id: "ni", name: "Neafiliați (NI)", seats: 32, color: "#8a8f99" },
  ];

  const PRESIDENCY = [
    { y: 2019, s: 1, c: ["ro"], label: "ian–iun 2019" },
    { y: 2019, s: 2, c: ["fi"], label: "iul–dec 2019" },
    { y: 2025, s: 1, c: ["pl"], label: "ian–iun 2025" },
    { y: 2025, s: 2, c: ["dk"], label: "iul–dec 2025" },
    { y: 2026, s: 1, c: ["cy"], label: "ian–iun 2026" },
    { y: 2026, s: 2, c: ["ie"], label: "iul–dec 2026" },
    { y: 2027, s: 1, c: ["lt"], label: "ian–iun 2027" },
    { y: 2027, s: 2, c: ["gr"], label: "iul–dec 2027" },
  ];

  const RO_STEPS = [
    { big: "2007", title: "1 ianuarie 2007: aderarea", text: "România și Bulgaria au devenit state membre ale Uniunii Europene. De atunci, românii sunt și cetățeni europeni: pot locui, studia și lucra în orice țară UE." },
    { big: "2019", title: "Președinția Consiliului UE", text: "În prima jumătate a anului 2019, România a condus pentru prima dată lucrările Consiliului Uniunii Europene, urmată de Finlanda." },
    { big: "33", title: "Europarlamentarii României", text: "La alegerile europene din iunie 2024, românii au ales 33 de membri ai Parlamentului European, pentru legislatura 2024–2029. România are a șasea cea mai mare delegație din Parlament." },
    { big: "2025", title: "Membru deplin Schengen", text: "De la 1 ianuarie 2025, România face parte complet din spațiul Schengen: nu mai există controale la frontierele cu celelalte țări Schengen. Spațiul are acum 29 de țări." },
    { big: "€", title: "Fonduri și oportunități", text: "Prin Planul Național de Redresare și Reziliență (PNRR), fondurile europene și programe precum Erasmus+, UE finanțează școli, spitale, drumuri, digitalizare și proiecte verzi în România." },
  ];

  const MOTTOS = [
    ["Unitate în diversitate", "română"], ["United in diversity", "engleză"], ["Unie dans la diversité", "franceză"],
    ["In Vielfalt geeint", "germană"], ["Unita nella diversità", "italiană"], ["Unida en la diversidad", "spaniolă"],
    ["Unida na diversidade", "portugheză"], ["In verscheidenheid verenigd", "neerlandeză"], ["Zjednoczona w różnorodności", "poloneză"],
    ["Egyesülve a sokféleségben", "maghiară"], ["Jednotná v rozmanitosti", "cehă"], ["Обединен в многообразието", "bulgară"],
    ["Ενωμένη στην πολυμορφία", "greacă"], ["Förenade i mångfalden", "suedeză"], ["Forenet i mangfoldighed", "daneză"],
    ["Moninaisuudessaan yhtenäinen", "finlandeză"], ["Ühinenud mitmekesisuses", "estonă"], ["Vienoti dažādībā", "letonă"],
    ["Suvienijusi įvairovę", "lituaniană"], ["Združeni v raznolikosti", "slovenă"], ["Ujedinjeni u različitosti", "croată"],
    ["Magħquda fid-diversità", "malteză"], ["Aontaithe san éagsúlacht", "irlandeză"], ["Zjednotení v rozmanitosti", "slovacă"],
  ];

  const STAR_FACTS = [
    "Steagul UE are 12 stele, oricâte țări ar fi în Uniune.",
    "Ziua Europei se sărbătorește pe 9 mai.",
    "UE are 24 de limbi oficiale.",
    "Motto-ul UE: „Unitate în diversitate”.",
    "România este membră UE din 1 ianuarie 2007.",
    "21 de țări folosesc moneda euro.",
  ];

  const QUIZ = [
    { q: "Cine a propus, în 1950, gestionarea în comun a cărbunelui și oțelului?", o: ["Winston Churchill", "Robert Schuman", "Charles de Gaulle", "Konrad Adenauer"], a: 1,
      e: "Robert Schuman, ministrul de externe al Franței, pe 9 mai 1950." },
    { q: "În ce an a aderat România la Uniunea Europeană?", o: ["2004", "2013", "2007", "1995"], a: 2,
      e: "Pe 1 ianuarie 2007, împreună cu Bulgaria." },
    { q: "Câte stele are steagul UE?", o: ["27", "12", "15", "28"], a: 1,
      e: "12 stele, un număr care nu se schimbă și simbolizează perfecțiunea și întregul." },
    { q: "Câți membri are Parlamentul European în legislatura 2024–2029?", o: ["705", "751", "650", "720"], a: 3,
      e: "720 de europarlamentari din toate cele 27 de țări." },
    { q: "Câte locuri are România în Parlamentul European?", o: ["33", "21", "31", "17"], a: 0,
      e: "33 de locuri, a șasea delegație ca mărime." },
    { q: "Ce instituție propune legile noi ale UE?", o: ["Consiliul European", "Curtea de Justiție", "Comisia Europeană", "Banca Centrală Europeană"], a: 2,
      e: "Comisia Europeană propune, iar Parlamentul și Consiliul UE decid." },
    { q: "Ce înseamnă „majoritate dublă” în Consiliul UE?", o: ["50% din state și 50% din populație", "Toate statele sunt de acord", "55% din state care reprezintă 65% din populație", "Două treimi din Parlament"], a: 2,
      e: "Cel puțin 15 din 27 de state, care reprezintă cel puțin 65% din populația UE." },
    { q: "Din ce lucrare provine imnul UE?", o: ["Simfonia a IX-a de Beethoven", "Anotimpurile de Vivaldi", "Flautul fermecat de Mozart", "Balada de Ciprian Porumbescu"], a: 0,
      e: "Un fragment din Simfonia a IX-a (1823), pe versurile „Odă bucuriei” de Schiller." },
    { q: "Care a fost primul stat care a părăsit UE?", o: ["Norvegia", "Elveția", "Regatul Unit", "Islanda"], a: 2,
      e: "Regatul Unit a ieșit oficial pe 31 ianuarie 2020 (Brexit)." },
    { q: "Ce program european finanțează schimburile de elevi și profesori?", o: ["Schengen", "Erasmus+", "Pactul verde", "Euroscola"], a: 1,
      e: "Erasmus+. În 2024, România a avut 1.470 de proiecte finanțate." },
  ];

  /* ---------------------------------------------------------
     UTILITARE
     --------------------------------------------------------- */
  const toastEl = $("#toast");
  let toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
  }

  function cssVar(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  }

  function confetti(n = 60) {
    if (reduceMotion) return;
    for (let i = 0; i < n; i++) {
      const s = document.createElement("span");
      s.className = "confetti";
      s.style.left = Math.random() * 100 + "vw";
      s.style.animationDuration = 1.8 + Math.random() * 1.8 + "s";
      s.style.animationDelay = Math.random() * 0.6 + "s";
      const size = 10 + Math.random() * 12;
      s.style.width = s.style.height = size + "px";
      if (Math.random() < 0.35) s.style.background = "#3a8cf3";
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 4200);
    }
  }

  /* ---------------------------------------------------------
     TEMĂ (luminos / întunecat)
     --------------------------------------------------------- */
  const root = document.documentElement;
  try {
    const saved = localStorage.getItem("epas-theme");
    if (saved) root.setAttribute("data-theme", saved);
  } catch (e) { /* stocarea poate lipsi */ }

  $("#themeToggle").addEventListener("click", () => {
    const isDark = root.getAttribute("data-theme")
      ? root.getAttribute("data-theme") === "dark"
      : window.matchMedia("(prefers-color-scheme: dark)").matches;
    const next = isDark ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try { localStorage.setItem("epas-theme", next); } catch (e) {}
    drawHemicycle();
    toast(next === "dark" ? "Tema întunecată" : "Tema luminoasă");
  });

  /* ---------------------------------------------------------
     MENIU MOBIL
     --------------------------------------------------------- */
  const nav = $("#mainNav");
  const menuBtn = $("#menuBtn");
  menuBtn.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(open));
  });
  $$("a", nav).forEach((a) => a.addEventListener("click", () => {
    nav.classList.remove("open");
    menuBtn.setAttribute("aria-expanded", "false");
  }));

  /* ---------------------------------------------------------
     SCROLL: progres, secțiune activă, navigare tip prezentare
     --------------------------------------------------------- */
  const sections = $$("main > section");
  const progressBar = $("#progressBar");
  const toTop = $("#toTop");
  const sectionLabel = $("#sectionLabel");
  let currentIdx = 0;

  function onScroll() {
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    progressBar.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + "%";
    toTop.classList.toggle("show", h.scrollTop > 600);

    const mid = window.innerHeight * 0.35;
    let idx = 0;
    sections.forEach((s, i) => { if (s.getBoundingClientRect().top <= mid) idx = i; });
    if (idx !== currentIdx || !sectionLabel.dataset.init) {
      currentIdx = idx;
      sectionLabel.dataset.init = "1";
      sectionLabel.textContent = sections[idx].dataset.label || "";
      const id = sections[idx].id;
      $$("a", nav).forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + id));
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  function goTo(i) {
    const idx = Math.max(0, Math.min(sections.length - 1, i));
    sections[idx].scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
  }
  $("#prevSection").addEventListener("click", () => goTo(currentIdx - 1));
  $("#nextSection").addEventListener("click", () => goTo(currentIdx + 1));
  toTop.addEventListener("click", () => goTo(0));

  document.addEventListener("keydown", (e) => {
    const tag = (e.target.tagName || "").toLowerCase();
    if (["input", "textarea", "select"].includes(tag)) return;
    if (e.key === "ArrowRight" || e.key === "PageDown") { e.preventDefault(); goTo(currentIdx + 1); }
    if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); goTo(currentIdx - 1); }
  });

  /* ---------------------------------------------------------
     CONTOARE ANIMATE
     --------------------------------------------------------- */
  function animateCount(el) {
    const target = Number(el.dataset.count);
    const prefix = el.dataset.prefix || "";
    const suffix = el.dataset.suffix || "";
    const isMld = el.dataset.format === "mld";
    const render = (v) => {
      if (isMld) return (v / 1000).toLocaleString("ro-RO", { minimumFractionDigits: 3, maximumFractionDigits: 3 }) + " mld €";
      return prefix + fmt(Math.round(v)) + suffix;
    };
    if (reduceMotion) { el.textContent = render(target); return; }
    const dur = 1400;
    const t0 = performance.now();
    const step = (t) => {
      const p = Math.min(1, (t - t0) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = render(target * eased);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  const countObs = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) { animateCount(en.target); countObs.unobserve(en.target); }
    });
  }, { threshold: 0.6 });
  $$("[data-count]").forEach((el) => countObs.observe(el));

  /* ---------------------------------------------------------
     HERO: cercul de stele animat (canvas)
     --------------------------------------------------------- */
  (function stars() {
    const cv = $("#starsCanvas");
    const ctx = cv.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const S = 420;
    cv.width = S * dpr; cv.height = S * dpr;
    ctx.scale(dpr, dpr);
    let angle = 0, speed = 0.003, burst = 0, factIdx = 0;

    function star(x, y, r, rot, alpha) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const rad = i % 2 === 0 ? r : r * 0.42;
        const a = (Math.PI / 5) * i - Math.PI / 2;
        ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      ctx.closePath();
      ctx.fillStyle = "#ffcc00";
      ctx.shadowColor = "rgba(255, 204, 0, .7)";
      ctx.shadowBlur = 14;
      ctx.fill();
      ctx.restore();
    }

    function frame(t) {
      ctx.clearRect(0, 0, S, S);
      const R = 140 + burst * 40;
      for (let i = 0; i < 12; i++) {
        const a = angle + (Math.PI * 2 * i) / 12;
        const tw = 0.75 + 0.25 * Math.sin(t / 400 + i);
        star(S / 2 + Math.cos(a) * R, S / 2 + Math.sin(a) * R, 22, -angle * 2, tw);
      }
      angle += speed;
      speed += (0.003 - speed) * 0.02;
      burst *= 0.94;
      if (!reduceMotion) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);

    cv.addEventListener("click", () => {
      speed = 0.06; burst = 1;
      toast(STAR_FACTS[factIdx++ % STAR_FACTS.length]);
      if (reduceMotion) requestAnimationFrame(frame);
    });
  })();

  /* ---------------------------------------------------------
     CRONOLOGIE
     --------------------------------------------------------- */
  (function timeline() {
    const yearsEl = $("#tlYears");
    const card = $("#tlCard");
    let idx = 0, timer = null;

    yearsEl.innerHTML = TIMELINE.map((t, i) =>
      `<button class="tl-year${t.ro ? " ro" : ""}" role="tab" data-i="${i}" aria-selected="false">${t.year}</button>`
    ).join("");

    function render() {
      const t = TIMELINE[idx];
      $$(".tl-year", yearsEl).forEach((b, i) => {
        b.classList.toggle("active", i === idx);
        b.setAttribute("aria-selected", String(i === idx));
      });
      const btn = $$(".tl-year", yearsEl)[idx];
      yearsEl.scrollTo({ left: btn.offsetLeft - yearsEl.clientWidth / 2 + btn.clientWidth / 2, behavior: reduceMotion ? "auto" : "smooth" });

      let media;
      if (t.img) {
        media = `<img class="photo" src="${t.img}" alt="${t.title}">`;
      } else {
        media = `<div class="tl-flags">${t.flags.map((c) => {
          const name = byCode[c] ? byCode[c].name : FLAG_NAMES[c];
          return `<figure>${flagImg(c, name)}<figcaption>${name}</figcaption></figure>`;
        }).join("")}</div>`;
      }
      card.innerHTML = `
        <div class="tl-media">${media}</div>
        <div class="tl-body">
          <p class="big-year">${t.year}</p>
          <span class="tag">${t.tag}</span>
          <h3>${t.title}</h3>
          <p>${t.text}</p>
        </div>`;
      card.style.animation = "none"; void card.offsetWidth; card.style.animation = "";
      if (t.ro) confetti(40);
    }

    function go(i) { idx = (i + TIMELINE.length) % TIMELINE.length; render(); }
    yearsEl.addEventListener("click", (e) => {
      const b = e.target.closest(".tl-year");
      if (b) { stop(); go(Number(b.dataset.i)); }
    });
    $("#tlPrev").addEventListener("click", () => { stop(); go(idx - 1); });
    $("#tlNext").addEventListener("click", () => { stop(); go(idx + 1); });

    const playBtn = $("#tlPlay");
    function stop() { clearInterval(timer); timer = null; playBtn.textContent = "▶"; playBtn.setAttribute("aria-label", "Pornește derularea automată"); }
    playBtn.addEventListener("click", () => {
      if (timer) { stop(); return; }
      playBtn.textContent = "❚❚";
      playBtn.setAttribute("aria-label", "Oprește derularea automată");
      go(idx + 1);
      timer = setInterval(() => go(idx + 1), 4500);
    });
    render();
  })();

  /* ---------------------------------------------------------
     STATELE MEMBRE
     --------------------------------------------------------- */
  (function members() {
    const grid = $("#flagsGrid");
    const panel = $("#countryPanel");
    const countEl = $("#countryCount");

    grid.innerHTML = COUNTRIES.map((c) =>
      `<button class="flag-tile${c.code === "ro" ? " is-ro" : ""}" data-code="${c.code}" aria-label="${c.name}">${flagImg(c.code, c.name)}<span>${c.name}</span></button>`
    ).join("");

    function show(code) {
      const c = byCode[code];
      $$(".flag-tile", grid).forEach((t) => t.classList.toggle("selected", t.dataset.code === code));
      panel.innerHTML = `
        ${flagImg(c.code, c.name, "big")}
        <h3>${c.name}</h3>
        <p class="small">Capitala: <b>${c.capital}</b></p>
        <ul class="facts">
          <li><span>Membru UE din</span><b>${c.year === 1957 ? "1957 (fondator)" : c.year}</b></li>
          <li><span>Locuri în Parlamentul European</span><b>${c.seats}</b></li>
          <li><span>Populație (aprox.)</span><b>${c.pop.toLocaleString("ro-RO")} mil.</b></li>
          <li><span>Moneda euro</span>${c.euro ? `<span class="yes">da, din ${c.euro}</span>` : `<span class="no">nu</span>`}</li>
          <li><span>Spațiul Schengen</span>${c.schengen ? `<span class="yes">da</span>` : `<span class="no">nu</span>`}</li>
        </ul>`;
      panel.style.animation = "none"; void panel.offsetWidth; panel.style.animation = "";
    }

    grid.addEventListener("click", (e) => {
      const t = e.target.closest(".flag-tile");
      if (t) show(t.dataset.code);
    });

    const match = (c, f) => {
      if (f === "all") return true;
      if (f === "euro") return !!c.euro;
      if (f === "schengen") return c.schengen;
      if (f.includes("-")) { const [a, b] = f.split("-").map(Number); return c.year >= a && c.year <= b; }
      return c.year === Number(f);
    };
    $("#countryFilters").addEventListener("click", (e) => {
      const b = e.target.closest(".chip");
      if (!b) return;
      $$(".chip", b.parentElement).forEach((x) => x.classList.toggle("active", x === b));
      let n = 0;
      $$(".flag-tile", grid).forEach((t) => {
        const ok = match(byCode[t.dataset.code], b.dataset.filter);
        t.classList.toggle("dim", !ok);
        if (ok) n++;
      });
      countEl.textContent = n;
    });

    show("ro");
  })();

  /* ---------------------------------------------------------
     INSTITUȚII
     --------------------------------------------------------- */
  (function institutions() {
    const tabs = $("#instTabs");
    const panel = $("#instPanel");
    tabs.innerHTML = INSTITUTIONS.map((x, i) =>
      `<button class="inst-tab" role="tab" data-i="${i}" aria-selected="false"><img src="${x.img}" alt="">${x.short}</button>`
    ).join("");

    function show(i) {
      const x = INSTITUTIONS[i];
      $$(".inst-tab", tabs).forEach((b, j) => {
        b.classList.toggle("active", j === i);
        b.setAttribute("aria-selected", String(j === i));
      });
      panel.innerHTML = `
        <div class="inst-img"><img src="${x.img}" alt="${x.name}"><span class="where">📍 ${x.where}</span></div>
        <div class="inst-body">
          <span class="inst-role">${x.role}</span>
          <h3>${x.name}</h3>
          ${x.text.map((p) => `<p>${p}</p>`).join("")}
          <div class="inst-keys">${x.keys.map(([b, s]) => `<div><b>${b}</b><span>${s}</span></div>`).join("")}</div>
        </div>`;
      panel.style.animation = "none"; void panel.offsetWidth; panel.style.animation = "";
    }
    tabs.addEventListener("click", (e) => {
      const b = e.target.closest(".inst-tab");
      if (b) show(Number(b.dataset.i));
    });
    show(0);
  })();

  /* ---------------------------------------------------------
     DRUMUL UNEI LEGI
     --------------------------------------------------------- */
  (function law() {
    const texts = [
      "1. Comisia Europeană propune o lege nouă, în interesul general al UE, după ce cere părerea guvernelor, a parlamentelor naționale, a experților și a publicului.",
      "2. Parlamentul European (cetățenii) și Consiliul UE (statele membre) examinează propunerea. O pot modifica sau o pot respinge în întregime.",
      "3. Dacă Parlamentul și Consiliul se pun de acord, legea este adoptată. Dacă nu, nu există lege nouă. Apoi Comisia verifică dacă țările o aplică corect.",
    ];
    let step = -1;
    const nodes = $$("#lawFlow .law-node");
    const txt = $("#lawText");
    const nextBtn = $("#lawNext");
    function render() {
      nodes.forEach((n) => n.classList.toggle("lit", Number(n.dataset.step) <= step));
      txt.textContent = step < 0 ? "Apasă „Pasul următor” pentru a vedea drumul unei legi." : texts[step];
      nextBtn.textContent = step >= 2 ? "Lege adoptată ✓" : "Pasul următor";
      nextBtn.disabled = step >= 2;
      if (step === 2) toast("Legea a fost adoptată!");
    }
    nextBtn.addEventListener("click", () => { step = Math.min(2, step + 1); render(); });
    $("#lawReset").addEventListener("click", () => { step = -1; render(); });
    render();
  })();

  /* ---------------------------------------------------------
     LOCURI ÎN PARLAMENT (bare)
     --------------------------------------------------------- */
  (function seats() {
    const box = $("#seatBars");
    const max = Math.max(...COUNTRIES.map((c) => c.seats));
    let sortBy = "seats";
    function render() {
      const list = [...COUNTRIES].sort((a, b) => sortBy === "seats" ? b.seats - a.seats : a.name.localeCompare(b.name, "ro"));
      box.innerHTML = list.map((c) => `
        <div class="bar-row${c.code === "ro" ? " is-ro" : ""}" title="${c.name}: ${c.seats} locuri">
          ${flagImg(c.code, c.name)}
          <span class="code">${c.code.toUpperCase()}</span>
          <div class="bar-track"><div class="bar-fill" data-w="${(c.seats / max) * 100}"></div></div>
          <span class="num">${c.seats}</span>
        </div>`).join("");
      requestAnimationFrame(() => $$(".bar-fill", box).forEach((b) => { b.style.width = b.dataset.w + "%"; }));
    }
    $$(".seg-btn").forEach((b) => b.addEventListener("click", () => {
      $$(".seg-btn").forEach((x) => x.classList.toggle("active", x === b));
      sortBy = b.dataset.sort;
      render();
    }));
    render();
  })();

  /* ---------------------------------------------------------
     HEMICICLUL (canvas)
     --------------------------------------------------------- */
  const hemi = $("#hemicycle");
  const hctx = hemi.getContext("2d");
  let seatsPos = [];
  let hoverGroup = null;

  function layoutHemicycle() {
    const W = 560, H = 320;
    const total = GROUPS.reduce((s, g) => s + g.seats, 0);
    const rows = 11;
    const R = 260, r0 = 110;
    const radii = Array.from({ length: rows }, (_, i) => r0 + ((R - r0) * i) / (rows - 1));
    const sumR = radii.reduce((a, b) => a + b, 0);
    const perRow = radii.map((r) => Math.round((total * r) / sumR));
    let diff = total - perRow.reduce((a, b) => a + b, 0);
    perRow[rows - 1] += diff;
    const pts = [];
    radii.forEach((r, i) => {
      const n = perRow[i];
      for (let j = 0; j < n; j++) {
        const th = Math.PI - (j * Math.PI) / (n - 1);
        pts.push({ x: W / 2 + Math.cos(th) * r, y: H - 20 - Math.sin(th) * r, th, r });
      }
    });
    pts.sort((a, b) => b.th - a.th || a.r - b.r);
    let k = 0;
    GROUPS.forEach((g) => { for (let s = 0; s < g.seats; s++) pts[k++].g = g; });
    seatsPos = pts;
  }

  function drawHemicycle() {
    const W = 560, H = 320;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    hemi.width = W * dpr; hemi.height = H * dpr;
    hctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    hctx.clearRect(0, 0, W, H);
    seatsPos.forEach((p) => {
      hctx.beginPath();
      hctx.arc(p.x, p.y, 5.2, 0, Math.PI * 2);
      hctx.fillStyle = p.g.color;
      hctx.globalAlpha = hoverGroup && hoverGroup !== p.g ? 0.15 : 1;
      hctx.fill();
    });
    hctx.globalAlpha = 1;
    const fg = cssVar("--fg") || "#131a3d";
    const muted = cssVar("--muted") || "#535e88";
    hctx.textAlign = "center";
    if (hoverGroup) {
      hctx.fillStyle = hoverGroup.color === "#8a8f99" ? fg : hoverGroup.color;
      hctx.font = "800 46px 'Baloo 2', sans-serif";
      hctx.fillText(hoverGroup.seats, W / 2, H - 60);
      hctx.fillStyle = fg;
      hctx.font = "600 13px Poppins, sans-serif";
      hctx.fillText(hoverGroup.name, W / 2, H - 34);
    } else {
      hctx.fillStyle = fg;
      hctx.font = "800 46px 'Baloo 2', sans-serif";
      hctx.fillText("720", W / 2, H - 60);
      hctx.fillStyle = muted;
      hctx.font = "500 13px Poppins, sans-serif";
      hctx.fillText("locuri · 2024–2029", W / 2, H - 34);
    }
  }

  function hemiPick(ev) {
    const rect = hemi.getBoundingClientRect();
    const sx = 560 / rect.width;
    const x = (ev.clientX - rect.left) * sx;
    const y = (ev.clientY - rect.top) * sx;
    let best = null, bd = 18 * 18;
    seatsPos.forEach((p) => {
      const d = (p.x - x) ** 2 + (p.y - y) ** 2;
      if (d < bd) { bd = d; best = p; }
    });
    setGroup(best ? best.g : null);
  }
  function setGroup(g) {
    if (g === hoverGroup) return;
    hoverGroup = g;
    $$("#groupLegend li").forEach((li) => li.classList.toggle("on", g && li.dataset.id === g.id));
    drawHemicycle();
  }
  hemi.addEventListener("mousemove", hemiPick);
  hemi.addEventListener("click", hemiPick);
  hemi.addEventListener("mouseleave", () => setGroup(null));

  const legend = $("#groupLegend");
  legend.innerHTML = GROUPS.map((g) => `<li data-id="${g.id}" tabindex="0"><i style="background:${g.color}"></i>${g.name}: <b>${g.seats}</b></li>`).join("");
  legend.addEventListener("mouseover", (e) => { const li = e.target.closest("li"); if (li) setGroup(GROUPS.find((g) => g.id === li.dataset.id)); });
  legend.addEventListener("click", (e) => { const li = e.target.closest("li"); if (li) setGroup(GROUPS.find((g) => g.id === li.dataset.id)); });
  legend.addEventListener("focusin", (e) => { const li = e.target.closest("li"); if (li) setGroup(GROUPS.find((g) => g.id === li.dataset.id)); });
  legend.addEventListener("mouseleave", () => setGroup(null));

  layoutHemicycle();
  drawHemicycle();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(drawHemicycle);
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", drawHemicycle);

  /* ---------------------------------------------------------
     SIMULATOR MAJORITATE CALIFICATĂ
     --------------------------------------------------------- */
  (function qmv() {
    const grid = $("#qmvGrid");
    const votes = new Set();
    const sorted = [...COUNTRIES].sort((a, b) => b.pop - a.pop);
    grid.innerHTML = sorted.map((c) =>
      `<button class="qmv-btn" data-code="${c.code}" aria-pressed="false">${flagImg(c.code, c.name)}<span>${c.name}</span><small>${c.pop.toLocaleString("ro-RO")} mil.</small></button>`
    ).join("");

    function render() {
      $$(".qmv-btn", grid).forEach((b) => {
        const on = votes.has(b.dataset.code);
        b.classList.toggle("yes-vote", on);
        b.setAttribute("aria-pressed", String(on));
      });
      const n = votes.size;
      const pop = [...votes].reduce((s, c) => s + byCode[c].pop, 0);
      const popPct = (pop / TOTAL_POP) * 100;
      const okStates = n >= 15;
      const okPop = popPct >= 65;
      $("#qmvStates").textContent = `${n} / 27`;
      $("#qmvPop").textContent = popPct.toLocaleString("ro-RO", { maximumFractionDigits: 1 }) + "%";
      const sb = $("#qmvStatesBar"), pb = $("#qmvPopBar");
      sb.style.width = (n / 27) * 100 + "%";
      pb.style.width = popPct + "%";
      sb.classList.toggle("pass", okStates);
      pb.classList.toggle("pass", okPop);
      const v = $("#qmvVerdict");
      v.classList.remove("pass", "fail");
      if (n === 0) { v.textContent = "Nicio țară nu a votat încă."; return; }
      if (okStates && okPop) { v.textContent = "✓ Legea este ADOPTATĂ: ambele condiții sunt îndeplinite."; v.classList.add("pass"); }
      else {
        const why = [];
        if (!okStates) why.push(`mai trebuie ${15 - n} ${15 - n === 1 ? "stat" : "state"}`);
        if (!okPop) why.push(`populația e sub 65%`);
        v.textContent = "✗ Legea NU trece: " + why.join(" și ") + ".";
        v.classList.add("fail");
      }
    }
    grid.addEventListener("click", (e) => {
      const b = e.target.closest(".qmv-btn");
      if (!b) return;
      const c = b.dataset.code;
      votes.has(c) ? votes.delete(c) : votes.add(c);
      render();
    });
    $("#qmvAll").addEventListener("click", () => { COUNTRIES.forEach((c) => votes.add(c.code)); render(); });
    $("#qmvNone").addEventListener("click", () => { votes.clear(); render(); });
    $("#qmvBig").addEventListener("click", () => { votes.clear(); sorted.slice(0, 6).forEach((c) => votes.add(c.code)); render(); toast("6 state mari: multă populație, dar prea puține state"); });
    $("#qmvSmall").addEventListener("click", () => { votes.clear(); sorted.slice(6).forEach((c) => votes.add(c.code)); render(); toast("21 de state mici: destule state, dar populație prea mică"); });
    render();
  })();

  /* ---------------------------------------------------------
     PREȘEDINȚIA PRIN ROTAȚIE
     --------------------------------------------------------- */
  (function presidency() {
    const now = new Date();
    const curY = now.getFullYear();
    const curS = now.getMonth() < 6 ? 1 : 2;
    $("#presidency").innerHTML = PRESIDENCY.map((p) => {
      const isNow = p.y === curY && p.s === curS;
      const isRo = p.c.includes("ro");
      return `<div class="pres-item${isNow ? " now" : ""}${isRo ? " ro" : ""}">
        <div class="yr">${p.y}</div>
        <div class="who">${p.c.map((c) => flagImg(c, byCode[c].name)).join("")}</div>
        <b>${p.c.map((c) => byCode[c].name).join(", ")}</b>
        <small>${p.label}</small>
        ${isNow ? `<span class="badge-now">ACUM</span>` : ""}
      </div>`;
    }).join("");
  })();

  /* ---------------------------------------------------------
     SIMBOLURI
     --------------------------------------------------------- */
  // Steagul: aprinde cele 12 stele una câte una
  (function flag() {
    const box = $("#flagDemo");
    for (let i = 0; i < 12; i++) {
      const a = (Math.PI * 2 * i) / 12 - Math.PI / 2;
      const s = document.createElement("span");
      s.className = "st";
      s.style.left = 50 + Math.cos(a) * 22.5 + "%";
      s.style.top = 50 + Math.sin(a) * 33.5 + "%";
      box.appendChild(s);
    }
    const count = document.createElement("span");
    count.className = "flag-count";
    count.textContent = "0 / 12";
    box.appendChild(count);
    const btn = $("#flagBtn");
    let busy = false;
    btn.addEventListener("click", () => {
      if (busy) return;
      busy = true;
      const st = $$(".st", box);
      st.forEach((s) => s.classList.remove("on"));
      count.textContent = "0 / 12";
      st.forEach((s, i) => setTimeout(() => {
        s.classList.add("on");
        count.textContent = `${i + 1} / 12`;
        if (i === 11) { busy = false; btn.textContent = "Din nou"; toast("12 stele: perfecțiune și unitate"); }
      }, reduceMotion ? 0 : 160 * i));
    });
  })();

  // Imnul: melodia „Odă bucuriei” (Beethoven, 1823) generată cu Web Audio
  // Imnul: melodia „Odă bucuriei” (Beethoven, 1823) cu armonie, filtrare și reverberație Web Audio
  (function anthem() {
    const btn = $("#anthemBtn");
    const vis = $("#anthemVisual");
    const N = {
      G2: 98.0, C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.0, B3: 246.94,
      C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0,
    };
    const phraseA = [
      [N.E4, 1, .75], [N.E4, 1, .8], [N.F4, 1, .85], [N.G4, 1, .92],
      [N.G4, 1, .9], [N.F4, 1, .84], [N.E4, 1, .78], [N.D4, 1, .74],
      [N.C4, 1, .72], [N.C4, 1, .76], [N.D4, 1, .8], [N.E4, 1, .85],
    ];
    const melody = [
      ...phraseA, [N.E4, 1.5, .86], [N.D4, .5, .74], [N.D4, 2, .72],
      ...phraseA, [N.D4, 1.5, .84], [N.C4, .5, .74], [N.C4, 2, .76],
      [N.D4, 1, .76], [N.D4, 1, .8], [N.E4, 1, .84], [N.C4, 1, .76],
      [N.D4, 1, .8], [N.E4, .5, .82], [N.F4, .5, .86], [N.E4, 1, .84], [N.C4, 1, .76],
      [N.D4, 1, .8], [N.E4, .5, .84], [N.F4, .5, .88], [N.E4, 1, .84],
      [N.D4, 1, .78], [N.C4, 1, .74], [N.D4, 1, .76], [N.G3, 2, .7],
      ...phraseA, [N.D4, 1.5, .86], [N.C4, .5, .76], [N.C4, 2.5, .8],
    ];
    // Acompaniament armonic: [acord, durată în timpi]
    const chords = [
      [[N.C3, N.G3], 4], [[N.G2, N.D3, N.B3], 4], [[N.C3, N.G3], 4], [[N.G2, N.D3, N.B3], 4],
      [[N.C3, N.G3], 4], [[N.G2, N.D3, N.B3], 4], [[N.C3, N.G3], 4], [[N.G2, N.D3], 2], [[N.C3, N.E3, N.G3], 2],
      [[N.G2, N.D3, N.B3], 3], [[N.C3, N.G3], 1], [[N.G2, N.D3], 2], [[N.C3, N.G3], 2],
      [[N.G2, N.D3, N.B3], 4], [[N.C3, N.E3], 2], [[N.G2, N.D3], 2],
      [[N.C3, N.G3], 4], [[N.G2, N.D3, N.B3], 4], [[N.C3, N.G3], 4], [[N.G2, N.D3], 2], [[N.C3, N.E3, N.G3], 2.5],
    ];

    let ctx = null, playing = false, endTimer = null, master = null, reverbBuf = null;
    let activeNodes = [];

    function makeReverb(ac) {
      const len = Math.floor(ac.sampleRate * 1.3);
      const buf = ac.createBuffer(2, len, ac.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const data = buf.getChannelData(ch);
        for (let i = 0; i < len; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6);
        }
      }
      return buf;
    }

    function stop() {
      playing = false;
      clearTimeout(endTimer);
      if (master && ctx) {
        try {
          master.gain.cancelScheduledValues(ctx.currentTime);
          master.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
        } catch (e) {}
      }
      const nodes = activeNodes;
      activeNodes = [];
      setTimeout(() => nodes.forEach((n) => { try { n.stop(); } catch (e) {} }), 90);
      vis.classList.remove("playing");
      btn.textContent = "▶ Ascultă melodia";
    }

    function playMelodyNote(f, start, dur, vel, dest) {
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.Q.value = 0.7;
      filter.frequency.setValueAtTime(1900, start);
      filter.frequency.exponentialRampToValueAtTime(1050, start + dur);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, start);
      env.gain.linearRampToValueAtTime(vel, start + 0.035);
      env.gain.linearRampToValueAtTime(vel * 0.72, start + dur * 0.5);
      env.gain.exponentialRampToValueAtTime(0.0001, start + dur * 1.04);

      filter.connect(env);
      env.connect(dest);

      [
        ["triangle", -3, 0.65],
        ["sine", 3, 0.45],
        ["sawtooth", 0, 0.14],
      ].forEach(([type, detune, gainVal]) => {
        const o = ctx.createOscillator();
        const og = ctx.createGain();
        o.type = type;
        o.frequency.value = f;
        o.detune.value = detune;
        og.gain.value = gainVal;
        o.connect(og);
        og.connect(filter);
        o.start(start);
        o.stop(start + dur * 1.06);
        activeNodes.push(o);

        if (dur >= 0.65) {
          const lfo = ctx.createOscillator();
          const lfoG = ctx.createGain();
          lfo.frequency.value = 5.2;
          lfoG.gain.setValueAtTime(0, start);
          lfoG.gain.linearRampToValueAtTime(2.2, start + 0.25);
          lfo.connect(lfoG);
          lfoG.connect(o.frequency);
          lfo.start(start);
          lfo.stop(start + dur * 1.06);
          activeNodes.push(lfo);
        }
      });
    }

    function playChord(freqs, start, dur, dest) {
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 620;

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, start);
      env.gain.linearRampToValueAtTime(0.22, start + 0.08);
      env.gain.linearRampToValueAtTime(0.16, start + dur * 0.75);
      env.gain.exponentialRampToValueAtTime(0.0001, start + dur * 1.02);

      filter.connect(env);
      env.connect(dest);

      freqs.forEach((f) => {
        const o = ctx.createOscillator();
        o.type = "triangle";
        o.frequency.value = f;
        o.connect(filter);
        o.start(start);
        o.stop(start + dur * 1.05);
        activeNodes.push(o);
      });
    }

    btn.addEventListener("click", () => {
      if (playing) { stop(); return; }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) { toast("Browserul tău nu poate reda sunet."); return; }
      ctx = ctx || new AC();
      if (ctx.state === "suspended") ctx.resume();

      const comp = ctx.createDynamicsCompressor();
      master = ctx.createGain();
      master.gain.value = 0.42;

      const dry = ctx.createGain();
      dry.gain.value = 0.85;
      const wet = ctx.createGain();
      wet.gain.value = 0.24;

      const conv = ctx.createConvolver();
      reverbBuf = reverbBuf || makeReverb(ctx);
      conv.buffer = reverbBuf;

      dry.connect(comp);
      conv.connect(wet);
      wet.connect(comp);
      comp.connect(master);
      master.connect(ctx.destination);

      const mix = ctx.createGain();
      mix.connect(dry);
      mix.connect(conv);

      const beat = 0.48;
      let t = ctx.currentTime + 0.06;
      melody.forEach(([f, d, vel]) => {
        playMelodyNote(f, t, d * beat, vel, mix);
        t += d * beat;
      });

      let ct = ctx.currentTime + 0.06;
      chords.forEach(([freqs, d]) => {
        playChord(freqs, ct, d * beat, mix);
        ct += d * beat;
      });

      playing = true;
      vis.classList.add("playing");
      btn.textContent = "❚❚ Oprește";
      endTimer = setTimeout(stop, (t - ctx.currentTime) * 1000 + 350);
    });
  })();

  // Motto-ul în cele 24 de limbi
  (function motto() {
    const box = $("#motto");
    let i = 0, auto = null;
    function next() {
      i = (i + 1) % MOTTOS.length;
      box.classList.add("swap");
      setTimeout(() => {
        $("#mottoText").textContent = MOTTOS[i][0];
        $("#mottoLang").textContent = MOTTOS[i][1];
        box.classList.remove("swap");
      }, 250);
    }
    $("#mottoBtn").addEventListener("click", () => { clearInterval(auto); next(); auto = setInterval(next, 3000); });
  })();

  // Moneda euro: fața națională aleatorie
  // Moneda euro: fața națională aleatorie
  (function coin() {
    const coinEl = $("#euroCoin");
    const coinBack = $("#coinBack");
    const coinResult = $("#coinResult");
    const btn = $("#coinBtn");
    const euroCountries = COUNTRIES.filter((c) => c.euro);
    let lastCode = null;
    let flipTimer = null;
    let faceTimer = null;

    btn.addEventListener("click", () => {
      let c;
      do {
        c = euroCountries[Math.floor(Math.random() * euroCountries.length)];
      } while (c.code === lastCode && euroCountries.length > 1);
      lastCode = c.code;

      clearTimeout(flipTimer);
      clearTimeout(faceTimer);
      coinEl.classList.remove("flip", "landed");
      void coinEl.offsetWidth;
      coinEl.classList.add("flip");
      coinResult.textContent = "Se rotește…";

      faceTimer = setTimeout(() => {
        coinBack.innerHTML = `${flagImg(c.code, c.name, "coin-flag")}<small>${c.euro}</small>`;
      }, reduceMotion ? 0 : 380);

      flipTimer = setTimeout(() => {
        coinEl.classList.remove("flip");
        coinEl.classList.add("landed");
        coinResult.innerHTML = `<b>${c.name}</b> · euro din ${c.euro}`;
        btn.textContent = "Aruncă din nou";
      }, reduceMotion ? 0 : 950);
    });
  })();

  /* ---------------------------------------------------------
     CURIOZITĂȚI (carduri întoarse)
     --------------------------------------------------------- */
  $$(".flip").forEach((f) => {
    f.setAttribute("aria-pressed", "false");
    f.addEventListener("click", () => {
      const on = f.classList.toggle("on");
      f.setAttribute("aria-pressed", String(on));
    });
  });

  /* ---------------------------------------------------------
     ROMÂNIA ÎN UE
     --------------------------------------------------------- */
  (function roPath() {
    const card = $("#roCard");
    function show(i) {
      $$(".ro-step").forEach((b) => b.classList.toggle("active", Number(b.dataset.i) === i));
      const s = RO_STEPS[i];
      card.innerHTML = `<div class="ro-big">${s.big}</div><div><h3>${s.title}</h3><p>${s.text}</p></div>`;
      card.style.animation = "none"; void card.offsetWidth; card.style.animation = "";
    }
    $("#roPath").addEventListener("click", (e) => {
      const b = e.target.closest(".ro-step");
      if (b) show(Number(b.dataset.i));
    });
    show(0);
  })();

  /* ---------------------------------------------------------
     ACORDEON (Educație)
     --------------------------------------------------------- */
  $$("#eduAccordion .acc-head").forEach((h) => h.addEventListener("click", () => {
    const item = h.parentElement;
    const open = !item.classList.contains("open");
    $$("#eduAccordion .acc-item").forEach((it) => {
      it.classList.remove("open");
      $(".acc-head", it).setAttribute("aria-expanded", "false");
    });
    if (open) { item.classList.add("open"); h.setAttribute("aria-expanded", "true"); }
  }));
  const firstAcc = $("#eduAccordion .acc-item");
  if (firstAcc) { firstAcc.classList.add("open"); $(".acc-head", firstAcc).setAttribute("aria-expanded", "true"); }

  /* ---------------------------------------------------------
     JOCUL BUGETULUI
     --------------------------------------------------------- */
  (function budget() {
    const MAX = 1000000;
    const items = [
      { id: "dig", label: "Digitalizare (laptopuri, table interactive)", color: "#3a8cf3", v: 300000 },
      { id: "lab", label: "Laboratoare de științe", color: "#1f9d55", v: 200000 },
      { id: "era", label: "Mobilități Erasmus+", color: "#ffcc00", v: 150000 },
      { id: "ren", label: "Renovare verde (panouri solare, izolație)", color: "#fbbf55", v: 250000 },
      { id: "bib", label: "Bibliotecă și cărți", color: "#8e5bd6", v: 100000 },
    ];
    const box = $("#budgetSliders");
    box.innerHTML = items.map((it) => `
      <div class="slider-row">
        <label for="b-${it.id}"><i style="background:${it.color}"></i>${it.label}</label>
        <input type="range" id="b-${it.id}" min="0" max="${MAX}" step="10000" value="${it.v}">
        <output id="o-${it.id}">${fmt(it.v)} €</output>
      </div>`).join("");
    const bar = $("#budgetBar");
    const verdict = $("#budgetVerdict");

    function render() {
      const total = items.reduce((s, it) => s + it.v, 0);
      bar.innerHTML = items.map((it) => `<span style="width:${(it.v / MAX) * 100}%;background:${it.color}"></span>`).join("");
      items.forEach((it) => { $("#o-" + it.id).textContent = fmt(it.v) + " €"; });
      const left = MAX - total;
      const top = [...items].sort((a, b) => b.v - a.v)[0];
      verdict.className = "verdict" + (left === 0 ? " pass" : "");
      verdict.textContent = left === 0
        ? `Ai împărțit tot milionul! Cel mai mult ai investit în: ${top.label.split(" (")[0].toLowerCase()}.`
        : `Mai ai ${fmt(left)} € de împărțit.`;
    }
    items.forEach((it) => {
      const input = $("#b-" + it.id);
      input.addEventListener("input", () => {
        const others = items.reduce((s, x) => s + (x === it ? 0 : x.v), 0);
        let v = Number(input.value);
        if (v + others > MAX) { v = MAX - others; input.value = v; }
        it.v = v;
        render();
      });
    });
    render();
  })();

  /* ---------------------------------------------------------
     QUIZ
     --------------------------------------------------------- */
  (function quiz() {
    const box = $("#quizBox");
    const qEl = $("#quizQ"), opts = $("#quizOpts"), exp = $("#quizExplain");
    const nextBtn = $("#quizNext");
    const prog = $("#quizProgress"), scoreEl = $("#quizScore"), bar = $("#quizBar");
    let i = 0, score = 0;

    function render() {
      const q = QUIZ[i];
      prog.textContent = `Întrebarea ${i + 1} din ${QUIZ.length}`;
      scoreEl.textContent = `Scor: ${score}`;
      bar.style.width = (i / QUIZ.length) * 100 + "%";
      qEl.textContent = q.q;
      exp.textContent = "";
      nextBtn.hidden = true;
      opts.innerHTML = q.o.map((o, k) => `<button class="quiz-opt" data-k="${k}">${String.fromCharCode(65 + k)}. ${o}</button>`).join("");
    }

    opts.addEventListener("click", (e) => {
      const b = e.target.closest(".quiz-opt");
      if (!b || b.disabled) return;
      const q = QUIZ[i];
      const k = Number(b.dataset.k);
      $$(".quiz-opt", opts).forEach((x) => { x.disabled = true; });
      $$(".quiz-opt", opts)[q.a].classList.add("right");
      if (k === q.a) { score++; exp.textContent = "Corect! " + q.e; }
      else { b.classList.add("wrong"); exp.textContent = "Nu chiar. " + q.e; }
      scoreEl.textContent = `Scor: ${score}`;
      nextBtn.hidden = false;
      nextBtn.textContent = i === QUIZ.length - 1 ? "Vezi rezultatul" : "Următoarea întrebare";
      nextBtn.focus();
    });

    nextBtn.addEventListener("click", () => {
      i++;
      if (i < QUIZ.length) { render(); return; }
      bar.style.width = "100%";
      const msg = score === 10 ? "Perfect! Ești un adevărat ambasador EPAS." :
        score >= 7 ? "Foarte bine! Știi multe despre UE." :
        score >= 4 ? "Bun început. Mai parcurge o dată site-ul!" : "Mai încearcă: răspunsurile sunt toate pe site.";
      qEl.textContent = "";
      opts.innerHTML = "";
      exp.innerHTML = `<div class="quiz-result"><div class="score-big">${score}/10</div><p>${msg}</p><button class="btn btn-gold" id="quizRestart">Încearcă din nou</button></div>`;
      nextBtn.hidden = true;
      prog.textContent = "Gata!";
      if (score >= 7) confetti(90);
      $("#quizRestart").addEventListener("click", () => { i = 0; score = 0; render(); });
    });

    render();
  })();
})();
