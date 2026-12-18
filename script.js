// ============ DOCUMENTS POPUP (gallery) ============
const popup = document.getElementById("popup");
const popupImg = document.getElementById("popup-img");
const popupCaption = document.getElementById("popup-caption");
const documents = [...document.querySelectorAll(".popup-img")];
let currentDoc = 0;

const showDocument = (index) => {
  currentDoc = (index + documents.length) % documents.length;
  const img = documents[currentDoc];
  popupImg.src = img.src;
  popupImg.alt = img.alt;
  popupCaption.textContent = `${img.nextElementSibling.textContent.trim()} (${currentDoc + 1} / ${documents.length})`;
};

const openPopup = (index) => {
  showDocument(index);
  popup.hidden = false;
  document.body.classList.add("no-scroll");
  popup.querySelector(".popup-close").focus();
};

const closePopup = () => {
  popup.hidden = true;
  document.body.classList.remove("no-scroll");
};

documents.forEach((img, index) => {
  img.tabIndex = 0;
  img.addEventListener("click", () => openPopup(index));
  img.addEventListener("keydown", (e) => {
    if (e.key === "Enter") openPopup(index);
  });
});

document.getElementById("open-documents").addEventListener("click", () => openPopup(0));
popup.querySelector(".popup-close").addEventListener("click", closePopup);
popup.querySelector(".popup-prev").addEventListener("click", () => showDocument(currentDoc - 1));
popup.querySelector(".popup-next").addEventListener("click", () => showDocument(currentDoc + 1));
popup.addEventListener("click", (e) => {
  if (e.target === popup) closePopup();
});

document.addEventListener("keydown", (e) => {
  if (popup.hidden) return;
  if (e.key === "Escape") closePopup();
  if (e.key === "ArrowLeft") showDocument(currentDoc - 1);
  if (e.key === "ArrowRight") showDocument(currentDoc + 1);
});

// ============ REVIEWS SLIDER ============
const track = document.getElementById("reviews");
const dotsContainer = document.getElementById("slider-dots");
const prevBtn = document.querySelector(".arrow-left");
const nextBtn = document.querySelector(".arrow-right");
let slideIndex = 0;

// 2 reviews side by side on wide screens, 1 on phones
const visibleSlides = () => (window.matchMedia("(max-width: 768px)").matches ? 1 : 2);
const lastIndex = () => Math.max(0, track.children.length - visibleSlides());

const updateSlider = () => {
  slideIndex = Math.min(slideIndex, lastIndex());
  const slide = track.children[0];
  if (!slide) return;
  const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
  track.style.transform = `translateX(-${slideIndex * (slide.offsetWidth + gap)}px)`;

  prevBtn.disabled = slideIndex === 0;
  nextBtn.disabled = slideIndex === lastIndex();
  [...dotsContainer.children].forEach((dot, i) => {
    dot.classList.toggle("active", i === slideIndex);
    dot.hidden = i > lastIndex();
  });
};

const goTo = (index) => {
  slideIndex = Math.max(0, Math.min(index, lastIndex()));
  updateSlider();
};

const renderReviews = (reviews) => {
  track.innerHTML = reviews
    .map(
      ({ name, text }) => `
      <article class="review-one">
        <p class="description-review">${text}</p>
        <div class="position-name">
          <span class="name-review">${name}</span>
          <img class="position-figure" src="img/icon-quotes.svg" alt="" width="40" height="32">
        </div>
      </article>`
    )
    .join("");

  dotsContainer.innerHTML = reviews
    .map((_, i) => `<button type="button" class="slider-dot" aria-label="Recenzia ${i + 1}"></button>`)
    .join("");
  [...dotsContainer.children].forEach((dot, i) => dot.addEventListener("click", () => goTo(i)));

  updateSlider();
};

prevBtn.addEventListener("click", () => goTo(slideIndex - 1));
nextBtn.addEventListener("click", () => goTo(slideIndex + 1));
window.addEventListener("resize", updateSlider);

fetch("./reviews.json")
  .then((res) => {
    if (!res.ok) throw new Error(res.status);
    return res.json();
  })
  .then(renderReviews)
  .catch((err) => console.error("Nu am putut încărca recenziile:", err));

// ============ QUESTION FORM ============
const questionForm = document.getElementById("question-form");
const questionStatus = document.getElementById("question-status");

questionForm.addEventListener("submit", (e) => {
  e.preventDefault();
  questionStatus.className = "form-status";

  if (!questionForm.checkValidity()) {
    questionForm.reportValidity();
    return;
  }

  const name = questionForm.elements.name.value.trim();
  // Demo site: there is no server yet. Connect Formspree or a Telegram bot to really send it.
  questionStatus.classList.add("is-success");
  questionStatus.textContent = `Mulțumim, ${name}! Am primit întrebarea și vă contactăm în curând.`;
  questionForm.reset();
});
