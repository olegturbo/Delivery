// Builds the header, the hero and the delivery calculator.
// All texts and prices come from headerText.json and deliveryInfo.json.

const headerRoot = document.getElementById("header-root");
const main = document.getElementById("main");

const navLinks = [
  { href: "#calculare", text: "Calculator" },
  { href: "#despre", text: "Despre" },
  { href: "#garantie", text: "Garanții" },
  { href: "#recenzii", text: "Recenzii" },
];

const loadJson = async (url) => {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url}: ${response.status}`);
  return response.json();
};

const formatMdl = (value) =>
  new Intl.NumberFormat("ro-MD", { maximumFractionDigits: 0 }).format(value);

// ============ HEADER ============
const renderHeader = (info) => {
  const links = navLinks
    .map(({ href, text }) => `<a class="navigation" href="${href}">${text}</a>`)
    .join("");

  headerRoot.innerHTML = `
    <header class="header">
      <div class="header__inner-right">
        <a href="#" class="right-caption logo-link">
          <img src="img/logo.svg" alt="" width="50" height="74">
          <span class="description-logo">FromBoard Delivery</span>
        </a>
        <button type="button" class="menu-toggle" aria-label="Meniu" aria-expanded="false" aria-controls="main-nav">
          <span></span>
        </button>
        <nav class="navbar" id="main-nav" aria-label="Meniul principal">${links}</nav>
      </div>

      <div class="header__container-left">
        <div class="header__inner-left">
          <p class="info-marfa">
            ${info.message}<br>
            Prețul începe de la ${info.minPrice} lei pe comandă<br>
            1 $ = ${info.currencyRates.USD} MDL | 1 € = ${info.currencyRates.EUR} MDL
          </p>
          <span class="delimiter" aria-hidden="true"></span>
          <p class="phone">
            <a class="strong" href="tel:${info.phoneHref}">${info.phone}</a>
            ${info.phoneInfo}
          </p>
        </div>
        <a href="#contact" class="btn btn-request">Lasă o cerere</a>
      </div>
    </header>`;

  const toggle = headerRoot.querySelector(".menu-toggle");
  const nav = headerRoot.querySelector(".navbar");
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(open));
  });
  nav.addEventListener("click", (e) => {
    if (e.target.matches("a")) {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    }
  });

  // "Lasă o cerere" scrolls to the question form and puts the cursor in it
  headerRoot.querySelector(".btn-request").addEventListener("click", () => {
    setTimeout(() => document.querySelector('#question-form [name="name"]').focus(), 400);
  });
};

// ============ HERO + CALCULATOR ============
const renderHero = (texts) => {
  const hero = document.createElement("div");
  hero.className = "main__inner-one";
  hero.innerHTML = `
    <section class="main__inner-left">
      <h1 class="title">${texts.title}</h1>
      <p class="subtext">${texts.subtext}</p>
      <img class="hero-img" src="img/hero.jpg" alt="Curier care ambalează un colet" width="756" height="352">
    </section>

    <section id="calculare" class="main__inner-right">
      <div class="calculator-card">
        <h2 class="title-calculator">Calculatorul livrării</h2>
        <p class="subtext-calculator">Calculează cât va costa expedierea achiziției tale din străinătate</p>

        <form class="form" id="calculator-form" novalidate>
          <input class="input input-wide" type="text" name="name" placeholder="Nume" aria-label="Nume" autocomplete="name">
          <div class="form-container">
            <input class="input" type="email" name="email" placeholder="Email" aria-label="Email" autocomplete="email">
            <select class="input" name="region" aria-label="De unde cumperi" required>
              <option value="">De unde cumperi?</option>
            </select>
            <input class="input" type="tel" name="phone" placeholder="Telefon" aria-label="Telefon" autocomplete="tel">
            <input class="input" type="text" name="city" placeholder="Orașul de livrare în MD" aria-label="Orașul de livrare">
            <input class="input" type="number" name="weight" placeholder="Greutate, kg" aria-label="Greutate, kg" min="0.1" step="0.1" required>
            <input class="input" type="number" name="volume" placeholder="Volumul coletului, litri" aria-label="Volumul coletului, litri" min="0" step="1">
          </div>
          <button type="submit" class="btn btn-calculator">Calculează costul</button>
        </form>
        <p class="calculator-result" id="calculator-result" role="status"></p>
      </div>
    </section>`;

  main.prepend(hero);
};

const setupCalculator = (pricing, rates) => {
  const form = document.getElementById("calculator-form");
  const result = document.getElementById("calculator-result");
  const select = form.elements.region;

  pricing.regions.forEach((region) => {
    select.add(new Option(`${region.name} — ${region.pricePerKg} lei/kg`, region.id));
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    result.className = "calculator-result";

    const region = pricing.regions.find((r) => r.id === select.value);
    const weight = parseFloat(form.elements.weight.value);
    const volume = parseFloat(form.elements.volume.value) || 0;

    if (!region) {
      result.classList.add("is-error");
      result.textContent = "Alegeți de unde cumpărați.";
      return;
    }
    if (!(weight > 0)) {
      result.classList.add("is-error");
      result.textContent = "Introduceți greutatea corectă.";
      return;
    }

    // Couriers charge by the bigger of the real and the volumetric weight
    const volumetricWeight = volume / pricing.volumetricDivider;
    const chargedWeight = Math.max(weight, volumetricWeight);
    const total = pricing.basePrice + chargedWeight * region.pricePerKg;
    const name = form.elements.name.value.trim();

    result.classList.add("is-success");
    result.innerHTML = `${name ? `${name}, costul` : "Costul"} estimativ: <strong>${formatMdl(total)} MDL</strong>
      (≈ ${(total / rates.USD).toFixed(0)} $)<br>
      <small>Greutate taxată: ${chargedWeight.toFixed(1)} kg · ${region.name}</small>`;
  });
};

const initContent = async () => {
  try {
    const [texts, info] = await Promise.all([
      loadJson("./headerText.json"),
      loadJson("./deliveryInfo.json"),
    ]);
    renderHeader(info);
    renderHero(texts);
    setupCalculator(info.pricing, info.currencyRates);
  } catch (err) {
    console.error("Nu am putut încărca datele:", err);
    headerRoot.innerHTML =
      '<p class="load-error">Nu am putut încărca datele site-ului. Reîncărcați pagina.</p>';
  }
};

initContent();
