// 0. Page Load Curtain & Scrollspy
const curtainEl = document.getElementById("page-curtain");

window.addEventListener("DOMContentLoaded", () => {
  if (!curtainEl) return;
  requestAnimationFrame(() => {
    setTimeout(() => {
      curtainEl.classList.add("is-hidden");
    }, 180);
  });
});

// Scrollspy for sticky header nav
const navLinks = Array.from(document.querySelectorAll(".nav-link"));
const spySections = ["about", "capabilities", "projects", "stack", "faq"]
  .map((id) => document.getElementById(id))
  .filter(Boolean);

function updateActiveNav() {
  const scrollPos = window.scrollY + 140;
  let currentId = "about";

  for (const sec of spySections) {
    if (sec.offsetTop <= scrollPos) {
      currentId = sec.id;
    }
  }

  navLinks.forEach((link) => {
    link.classList.toggle("is-active", link.getAttribute("href") === `#${currentId}`);
  });
}

window.addEventListener("scroll", updateActiveNav, { passive: true });
window.addEventListener("DOMContentLoaded", updateActiveNav);

// 1. Live Local Clock (Vietnam GMT+7)
const liveTimeEl = document.getElementById("live-time");

function updateClock() {
  if (!liveTimeEl) return;
  const now = new Date();
  liveTimeEl.textContent = now.toLocaleTimeString("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
    hour12: false,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

updateClock();
setInterval(updateClock, 1000);

// 2. Copy Email (Hero + Footer)
function bindCopyButton(btn, labelEl, defaultText) {
  if (!btn || !labelEl) return;
  btn.addEventListener("click", async () => {
    const email = btn.dataset.email;
    try {
      await navigator.clipboard.writeText(email);
      labelEl.textContent = "Đã copy!";
      setTimeout(() => {
        labelEl.textContent = defaultText;
      }, 1800);
    } catch {
      labelEl.textContent = email;
    }
  });
}

bindCopyButton(
  document.getElementById("copy-email-btn"),
  document.getElementById("copy-email-text"),
  "Copy Email"
);

const footerCopyBtn = document.querySelector(".footer-copy-btn");
if (footerCopyBtn) {
  bindCopyButton(
    footerCopyBtn,
    footerCopyBtn.querySelector(".copy-tag"),
    "Copy"
  );
}

// 3. Scroll Reveal & Metric Count-Up
const revealEls = document.querySelectorAll(".reveal");
const metricEls = document.querySelectorAll(".metric-value");

function animateCount(el) {
  const target = parseInt(el.dataset.count, 10);
  const suffix = el.dataset.suffix || "";
  const duration = 900;
  const start = performance.now();

  function step(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.round(eased * target);
    el.textContent = `${current}${suffix}`;
    if (progress < 1) {
      requestAnimationFrame(step);
    }
  }

  requestAnimationFrame(step);
}

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");

      if (entry.target.classList.contains("section-metrics")) {
        metricEls.forEach((el) => {
          if (!el.dataset.animated) {
            el.dataset.animated = "true";
            animateCount(el);
          }
        });
      }
      observer.unobserve(entry.target);
    });
  },
  { threshold: 0.12 }
);

revealEls.forEach((el) => observer.observe(el));

// 4. Hanging Project Carousel
const hangerCards = Array.from(document.querySelectorAll(".hanger-card"));
const counterEl = document.getElementById("carousel-counter");
const progressBarEl = document.getElementById("hanger-progress-bar");
const prevBtn = document.getElementById("prev-project");
const nextBtn = document.getElementById("next-project");

let activeProject = 0;

function setActiveProject(index) {
  if (hangerCards.length === 0) return;
  activeProject = (index + hangerCards.length) % hangerCards.length;

  hangerCards.forEach((card, i) => {
    card.classList.toggle("is-active", i === activeProject);
  });

  if (counterEl) {
    counterEl.textContent = `0${activeProject + 1}/0${hangerCards.length}`;
  }
  if (progressBarEl) {
    progressBarEl.style.width = `${((activeProject + 1) / hangerCards.length) * 100}%`;
  }
}

hangerCards.forEach((card, i) => {
  card.addEventListener("click", (e) => {
    if (e.target.closest("a")) return;
    setActiveProject(i);
  });
});

if (prevBtn) {
  prevBtn.addEventListener("click", () => setActiveProject(activeProject - 1));
}
if (nextBtn) {
  nextBtn.addEventListener("click", () => setActiveProject(activeProject + 1));
}

// 5. Horizontal-Expanding FAQ Accordion
const faqRows = document.querySelectorAll(".faq-row");

faqRows.forEach((row) => {
  const cards = Array.from(row.querySelectorAll(".faq-card"));
  cards.forEach((card) => {
    const toggleBtn = card.querySelector(".faq-toggle");

    const toggleCard = () => {
      const wasOpen = card.classList.contains("is-open");
      cards.forEach((c) => {
        c.classList.remove("is-open");
        const btn = c.querySelector(".faq-toggle");
        if (btn) btn.textContent = "+";
      });

      if (!wasOpen) {
        card.classList.add("is-open");
        if (toggleBtn) toggleBtn.textContent = "×";
      }
    };

    card.addEventListener("click", toggleCard);
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggleCard();
      }
    });
  });
});

// 6. Footer Year
const yearEl = document.getElementById("year");
if (yearEl) {
  yearEl.textContent = new Date().getFullYear();
}
