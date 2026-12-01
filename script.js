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
const spySections = ["about", "projects", "stack", "certificates"]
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
  { threshold: 0.04 }
);

revealEls.forEach((el) => observer.observe(el));

// 4. Hanging Project Carousel
const hangerCards = Array.from(document.querySelectorAll(".hanger-card"));
const counterEl = document.getElementById("carousel-counter");
const progressBarEl = document.getElementById("hanger-progress-bar");
const hangerControls = document.querySelector(".hanger-controls");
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
    const current = String(activeProject + 1).padStart(2, "0");
    const total = String(hangerCards.length).padStart(2, "0");
    counterEl.textContent = `${current}/${total}`;
  }
  if (progressBarEl) {
    progressBarEl.style.width = `${((activeProject + 1) / hangerCards.length) * 100}%`;
  }
}

if (hangerControls) {
  hangerControls.hidden = hangerCards.length <= 1;
}
setActiveProject(0);

if (hangerCards.length === 1) {
  const singleCard = hangerCards[0];
  singleCard.addEventListener("click", (e) => {
    if (e.target.closest("a, button")) return;
    if (window.getSelection && window.getSelection().toString()) return;
    openProjectModal(singleCard.dataset.projectId);
  });
} else if (hangerCards.length > 1) {
  hangerCards.forEach((card, i) => {
    card.addEventListener("click", (e) => {
      if (e.target.closest("a, button")) return;
      setActiveProject(i);
    });
  });

  if (prevBtn) {
    prevBtn.addEventListener("click", () => setActiveProject(activeProject - 1));
  }
  if (nextBtn) {
    nextBtn.addEventListener("click", () => setActiveProject(activeProject + 1));
  }
}

// 5. Horizontal-Expanding Certificates Accordion
const certRows = document.querySelectorAll(".cert-row");

certRows.forEach((row) => {
  const cards = Array.from(row.querySelectorAll(".cert-card"));
  cards.forEach((card) => {
    const toggleBtn = card.querySelector(".cert-toggle");

    const toggleCard = () => {
      const wasOpen = card.classList.contains("is-open");
      cards.forEach((c) => {
        c.classList.remove("is-open");
        const btn = c.querySelector(".cert-toggle");
        if (btn) btn.textContent = "+";
      });

      if (!wasOpen) {
        card.classList.add("is-open");
        if (toggleBtn) toggleBtn.textContent = "×";
      }
    };

    card.addEventListener("click", (e) => {
      const certLink = e.target.closest(".cert-link");
      if (certLink) {
        e.stopPropagation();
        if (certLink.getAttribute("href") === "#") {
          e.preventDefault();
        }
        return;
      }
      toggleCard();
    });

    card.addEventListener("keydown", (e) => {
      if (e.target.closest("a")) return;
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggleCard();
      }
    });
  });
});

// 5b. Certificate Badge Loading State & Smooth Reveal
document.querySelectorAll(".cert-visual").forEach((visual) => {
  const img = visual.querySelector(".cert-badge-img");
  if (!img) {
    visual.classList.remove("is-loading");
    visual.classList.add("is-loaded");
    return;
  }

  const markLoaded = () => {
    visual.classList.remove("is-loading", "is-error");
    visual.classList.add("is-loaded");
  };

  const markError = () => {
    visual.classList.remove("is-loading", "is-loaded");
    visual.classList.add("is-error");
  };

  if (img.complete) {
    if (img.naturalWidth > 0) {
      requestAnimationFrame(markLoaded);
    } else {
      markError();
    }
  } else {
    visual.classList.add("is-loading");
    img.addEventListener("load", markLoaded, { once: true });
    img.addEventListener("error", markError, { once: true });
  }
});

// 7. Projects Data & Detail Modal (Weekly Progress & Challenges)
const projectModal = document.getElementById("project-modal");
const modalCloseBtn = document.getElementById("modal-close-btn");
const modalNum = document.getElementById("modal-project-num");
const modalBadge = document.getElementById("modal-project-badge");
const modalTitle = document.getElementById("modal-project-title");
const modalSummary = document.getElementById("modal-project-summary");
const modalTags = document.getElementById("modal-project-tags");
const modalLink = document.getElementById("modal-project-link");
const modalTimeline = document.getElementById("modal-timeline");

const DEFAULT_PROJECTS = [
  {
    id: "project-01",
    num: "01",
    badge: "HKDN · TEAM LEAD · W4/18",
    title: "Hệ thống Quản lý Cơ sở PCCC (G1.8)",
    summary:
      "Đồ án Học kỳ Doanh nghiệp (UTH × Gtel OTS · Nhóm G1.8 gồm 5 thành viên, mình giữ vai trò Team Leader). Hiện đang ở tuần 4/18: đã hoàn tất phân tích nghiệp vụ (URD), chốt Scope Baseline, đặc tả 27 Use Cases và thiết kế User Flow 13 màn hình cho bài toán quản lý cơ sở PCCC trước khi bước vào giai đoạn lập trình.",
    tags: "Team Lead, BA / URD, Wireframe, React · TS, Spring Boot · PostGIS",
    link: "https://github.com/huytran2005",
    weeks: [
      {
        week: "WEEK 01",
        date: "2026-11-08",
        work: "Tiếp nhận định hướng Học kỳ Doanh nghiệp (UTH × Gtel OTS), xác nhận nhóm G1.8 gồm 5 thành viên, đảm nhận vai trò Team Leader và thiết lập quy trình báo cáo tiến độ với Mentor và Giảng viên đầu mối.",
        challenges:
          "Nắm bắt nhanh quy trình nghiệp vụ PCCC (Nghị định 136/2020, 50/2024, Thông tư 149/2020) và chuẩn hóa quy tắc quản lý minh chứng, bảo mật tài liệu theo yêu cầu chương trình.",
        image: "",
        files: [
          {
            name: "Quy trình phối hợp & theo dõi HKDN",
            url: "files/g1-8/Quy_trinh_HKDN.pdf",
            type: "PDF",
          },
          {
            name: "Hướng dẫn thực hiện HKDN (UTH)",
            url: "files/g1-8/Huong_dan_thuc_hien_HKDN.pdf",
            type: "PDF",
          },
        ],
      },
      {
        week: "WEEK 02",
        date: "2026-11-15",
        work: "Hoàn thiện tài liệu URD (User Requirements), Feature Specification (19 nhóm tính năng FT-01..FT-19), chốt Scope Matrix Baseline và đề xuất kiến trúc React/TypeScript + Spring Boot 3 + PostgreSQL/PostGIS + Docker.",
        challenges:
          "Kiểm soát Scope Creep trong khung thời gian HKDN 18 tuần — thống nhất với Mentor cắt bỏ các module AI/CV nặng, cảm biến IoT phần cứng và cổng Kho bạc để tập trung 100% vào dữ liệu số và GIS ổn định.",
        image: "",
        files: [
          {
            name: "01 · User Requirements (URD)",
            url: "files/g1-8/01_User_Requirements_Business_Understanding.docm",
            type: "DOCM",
          },
          {
            name: "02 · Features, Scope & Tech Solution",
            url: "files/g1-8/02_Features_Scope_EdgeCases_TechSolution.docm",
            type: "DOCM",
          },
          {
            name: "Scope Matrix Baseline (G1.8)",
            url: "files/g1-8/Scope_Matrix_G1.8.docm",
            type: "DOCM",
          },
        ],
      },
      {
        week: "WEEK 03",
        date: "2026-11-22",
        work: "Chuẩn hóa Actor Catalog (5 Actors: Authenticated User, Admin, Leader, Inspector, System Scheduler) và đặc tả 27 Use Cases phủ trọn 7 phân hệ từ quản trị RBAC, lập lịch kiểm tra đến theo dõi vi phạm và phúc tra 15 ngày.",
        challenges:
          "Xử lý các tình huống biên thực tế (Edge Cases) như mất sóng tầng hầm bằng cơ chế Offline-First lưu nháp cục bộ, nén ảnh minh chứng < 1MB phía Client và tự động dời hạn khắc phục nếu trùng ngày nghỉ lễ.",
        image: "",
        files: [
          {
            name: "Actor Catalog & 27 Use Cases (G1.8)",
            url: "files/g1-8/Usecase-HKDN.docm",
            type: "DOCM",
          },
        ],
      },
      {
        week: "WEEK 04",
        date: "2026-11-29",
        work: "Thiết kế User Flow tổng quan và bộ 13 Low-Fi Wireframe (S-01 đến S-13) phân công cho 5 thành viên: từ Auth RBAC, Dashboard Lãnh đạo, Hồ sơ cơ sở NĐ 136/50, Bản đồ GIS đến Mobile Offline-First và xuất PDF Mẫu PC10.",
        challenges:
          "Đồng bộ luồng điều hướng giữa Web Admin Portal và Mobile Inspector View; xử lý bài toán nhiều hộ kinh doanh chung một tòa nhà/tọa độ bằng thiết kế Cụm cơ sở (Sub-facilities) và Marker Clustering trên bản đồ.",
        image: "",
        files: [
          {
            name: "User Flow & Low-Fi Wireframe (13 màn hình)",
            url: "files/g1-8/Wireframe_UserFlow_G1.8.html",
            type: "HTML",
          },
        ],
      },
    ],
  },
];

let projectsMap = new Map();

function seedProjectsMap(list, replaceExisting = false) {
  if (!Array.isArray(list)) return;
  if (replaceExisting) {
    projectsMap.clear();
  }
  list.forEach((proj) => {
    if (proj && proj.id) projectsMap.set(proj.id, proj);
  });
}

seedProjectsMap(DEFAULT_PROJECTS);

const PREVIEWABLE_FILE_TYPES = new Set([
  "PDF",
  "HTML",
  "HTM",
  "PNG",
  "JPG",
  "JPEG",
  "WEBP",
  "SVG",
  "TXT",
]);

/** Build the attached files list for a weekly progress entry, or null if none exist. */
function createWeekFilesSection(files) {
  const validFiles = Array.isArray(files) ? files.filter((f) => f && f.url) : [];
  if (validFiles.length === 0) return null;

  const filesWrap = document.createElement("div");
  filesWrap.className = "week-files";

  const filesLabel = document.createElement("div");
  filesLabel.className = "week-field-label";
  filesLabel.textContent = "Tài liệu / File đính kèm";

  const filesList = document.createElement("div");
  filesList.className = "week-file-list";

  validFiles.forEach((f) => {
    const safeUrl = String(f.url).trim();
    if (!safeUrl || /^javascript:/i.test(safeUrl)) return;

    const ext = String(f.type || safeUrl.split(".").pop().split("?")[0] || "FILE").toUpperCase();
    const isExternal = /^https?:\/\//i.test(safeUrl);
    const isDownload = !isExternal && !PREVIEWABLE_FILE_TYPES.has(ext);

    const item = document.createElement("a");
    item.className = "week-file-chip";
    item.href = safeUrl;
    item.target = "_blank";
    item.rel = "noopener noreferrer";
    if (isDownload) {
      item.setAttribute("download", "");
    }

    const badge = document.createElement("span");
    badge.className = "week-file-type";
    badge.textContent = ext;

    const name = document.createElement("span");
    name.className = "week-file-name";
    name.textContent = f.name || safeUrl.split("/").pop();

    const arrow = document.createElement("span");
    arrow.className = "week-file-arrow";
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = isDownload ? "↓" : "↗";

    item.append(badge, name, arrow);
    filesList.appendChild(item);
  });

  if (filesList.children.length === 0) return null;
  filesWrap.append(filesLabel, filesList);
  return filesWrap;
}

function getProjectFromDom(projectId) {
  const card = Array.from(document.querySelectorAll(".hanger-card")).find(
    (el) => el.dataset.projectId === projectId
  );
  if (!card) return null;
  return {
    id: projectId,
    num: card.querySelector(".hanger-num")?.textContent?.trim() || "01",
    badge: card.querySelector(".hanger-badge")?.textContent?.trim() || "PROJECT",
    title: card.querySelector("h3")?.textContent?.trim() || "Project",
    summary: card.querySelector("p")?.textContent?.trim() || "",
    tags: Array.from(card.querySelectorAll(".hanger-tags span"))
      .map((s) => s.textContent.trim())
      .join(", "),
    link: "https://github.com/huytran2005",
    weeks: [],
  };
}

function openProjectModal(projectId) {
  const project = projectsMap.get(projectId) || getProjectFromDom(projectId);
  if (!project || !projectModal) return;

  modalNum.textContent = project.num || "01";
  modalBadge.textContent = project.badge || "PROJECT";
  modalTitle.textContent = project.title || "Project";
  modalSummary.textContent = project.summary || "";

  if (modalLink) {
    modalLink.href = project.link || "https://github.com/huytran2005";
  }

  modalTags.replaceChildren();
  (project.tags || "")
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean)
    .forEach((tag) => {
      const span = document.createElement("span");
      span.textContent = tag;
      modalTags.appendChild(span);
    });

  modalTimeline.replaceChildren();
  const weeks = Array.isArray(project.weeks) ? project.weeks : [];

  if (weeks.length === 0) {
    const empty = document.createElement("div");
    empty.className = "week-block";
    empty.textContent = "Chưa có nhật ký tuần nào cho dự án này.";
    modalTimeline.appendChild(empty);
  } else {
    weeks.forEach((w) => {
      const block = document.createElement("div");
      block.className = "week-block";

      const meta = document.createElement("div");
      meta.className = "week-meta";

      const pill = document.createElement("span");
      pill.className = "week-pill";
      pill.textContent = w.week || "WEEK";

      const dateEl = document.createElement("span");
      dateEl.className = "week-date";
      dateEl.textContent = w.date || "";

      meta.append(pill, dateEl);

      const content = document.createElement("div");
      content.className = "week-content";

      const workWrap = document.createElement("div");
      const workLabel = document.createElement("div");
      workLabel.className = "week-field-label";
      workLabel.textContent = "Công việc đã làm";
      const workText = document.createElement("p");
      workText.textContent = w.work || "";
      workWrap.append(workLabel, workText);
      content.appendChild(workWrap);

      if (w.challenges) {
        const chalBox = document.createElement("div");
        chalBox.className = "week-challenge-box";
        const chalLabel = document.createElement("div");
        chalLabel.className = "week-field-label";
        chalLabel.textContent = "Khó khăn & Cách xử lý";
        const chalText = document.createElement("p");
        chalText.textContent = w.challenges;
        chalBox.append(chalLabel, chalText);
        content.appendChild(chalBox);
      }

      if (w.image) {
        const img = document.createElement("img");
        img.className = "week-thumb";
        img.src = w.image;
        img.alt = `${project.title} - ${w.week}`;
        content.appendChild(img);
      }

      const filesSection = createWeekFilesSection(w.files);
      if (filesSection) {
        content.appendChild(filesSection);
      }

      block.append(meta, content);
      modalTimeline.appendChild(block);
    });
  }

  projectModal.hidden = false;
  document.body.style.overflow = "hidden";
}

function closeProjectModal() {
  if (!projectModal) return;
  projectModal.hidden = true;
  document.body.style.overflow = "";
}

if (modalCloseBtn) {
  modalCloseBtn.addEventListener("click", closeProjectModal);
}

if (projectModal) {
  projectModal.addEventListener("click", (e) => {
    if (e.target === projectModal) closeProjectModal();
  });
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && projectModal && !projectModal.hidden) {
    closeProjectModal();
  }
});

async function loadProjectsData() {
  try {
    const res = await fetch("data/projects.json", { cache: "no-store" });
    if (!res.ok) return;
    const data = await res.json();
    const list = Array.isArray(data.projects) ? data.projects : [];
    if (list.length > 0) {
      seedProjectsMap(list, true);
    }
  } catch {
    // Keep pre-seeded fallback projects when opened via file:// or offline
  }
}

document.querySelectorAll(".project-detail-btn").forEach((btn) => {
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    openProjectModal(btn.dataset.projectId);
  });
});

loadProjectsData();

// 6. Footer Year
const yearEl = document.getElementById("year");
if (yearEl) {
  yearEl.textContent = new Date().getFullYear();
}
