// ===== GRID CANVAS BG =====
(function () {
  const canvas = document.getElementById("gridCanvas");
  const ctx = canvas.getContext("2d");
  let W, H;

  function resize() {
    W = canvas.width = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }
  window.addEventListener("resize", resize);
  resize();

  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(0,201,167,0.07)";
    ctx.lineWidth = 1;
    const step = 60;
    for (let x = 0; x < W; x += step) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 0; y < H; y += step) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
  }
  draw();
  window.addEventListener("resize", draw);
})();

// ===== MOBILE NAV =====
const burger = document.getElementById("burger");
const mobileMenu = document.getElementById("mobileMenu");
burger.addEventListener("click", () => mobileMenu.classList.toggle("open"));
document.querySelectorAll(".mobile-link").forEach(l =>
  l.addEventListener("click", () => mobileMenu.classList.remove("open"))
);

// ===== SCROLL: highlight nav =====
window.addEventListener("scroll", () => {
  const nav = document.getElementById("nav");
  nav.style.boxShadow = window.scrollY > 50 ? "0 4px 30px rgba(0,0,0,0.5)" : "none";
});

// ===== REVEAL ON SCROLL =====
const revealEls = document.querySelectorAll(".section, .about-card, .project-card");
revealEls.forEach(el => el.classList.add("reveal"));
const revealObs = new IntersectionObserver(
  entries => entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("visible"); revealObs.unobserve(e.target); } }),
  { threshold: 0.1 }
);
revealEls.forEach(el => revealObs.observe(el));

// ===== COUNT-UP ANIMATION =====
function animateCount(el) {
  const target = parseInt(el.dataset.target);
  let current = 0;
  const step = Math.ceil(target / 40);
  const timer = setInterval(() => {
    current = Math.min(current + step, target);
    el.textContent = current;
    if (current >= target) clearInterval(timer);
  }, 35);
}
const statsObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      document.querySelectorAll(".stat-num").forEach(animateCount);
      statsObs.disconnect();
    }
  });
}, { threshold: 0.3 });
const statSection = document.querySelector(".about-card");
if (statSection) statsObs.observe(statSection);

// ===== LOAD SKILLS =====
async function loadSkills() {
  const grid = document.getElementById("skillsGrid");
  try {
    const res = await fetch("/api/skills");
    const json = await res.json();
    if (!json.success) throw new Error(json.error);

    const categories = json.data;
    grid.innerHTML = "";

    const container = document.createElement("div");
    container.style.cssText = "display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:2rem;";

    Object.entries(categories).forEach(([cat, skills]) => {
      const col = document.createElement("div");
      col.innerHTML = `<div class="skill-category-title">${cat}</div><div class="skill-items"></div>`;
      const itemsEl = col.querySelector(".skill-items");
      skills.forEach(skill => {
        const item = document.createElement("div");
        item.className = "skill-item";
        item.innerHTML = `
          <div class="skill-row">
            <span class="skill-name">${skill.name}</span>
            <span class="skill-pct">${skill.level}%</span>
          </div>
          <div class="skill-bar"><div class="skill-fill" data-level="${skill.level}"></div></div>`;
        itemsEl.appendChild(item);
      });
      container.appendChild(col);
    });
    grid.appendChild(container);

    // Animate bars on scroll
    const bars = grid.querySelectorAll(".skill-fill");
    const barObs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          bars.forEach(b => { b.style.width = b.dataset.level + "%"; });
          barObs.disconnect();
        }
      });
    }, { threshold: 0.2 });
    barObs.observe(grid);

  } catch (err) {
    grid.innerHTML = `<p style="color:#f87171" class="mono">Error loading skills: ${err.message}</p>`;
  }
}

// ===== LOAD PROJECTS =====
let allProjects = [];

async function loadProjects(filterCategory = "all") {
  const grid = document.getElementById("projectsGrid");
  try {
    if (!allProjects.length) {
      const res = await fetch("/api/projects");
      const json = await res.json();
      if (!json.success) throw new Error(json.error);
      allProjects = json.data;
    }

    const toShow = filterCategory === "all"
      ? allProjects
      : allProjects.filter(p => p.category === filterCategory);

    if (!toShow.length) {
      grid.innerHTML = `<p class="projects-loading">No projects in this category yet.</p>`;
      return;
    }

    grid.innerHTML = toShow.map(p => `
      <div class="project-card ${p.featured ? "featured" : ""}" data-cat="${p.category}">
        <div class="project-top">
          <span class="project-category">${p.category}</span>
          ${p.featured ? '<span class="featured-badge">★ Featured</span>' : ""}
        </div>
        <h3 class="project-title">${p.title}</h3>
        <p class="project-desc">${p.description}</p>
        <div class="project-stack">
          ${p.tech_stack.split(",").map(t => `<span class="stack-tag">${t.trim()}</span>`).join("")}
        </div>
        <div class="project-links">
          ${p.github_url ? `<a href="${p.github_url}" target="_blank" class="project-link">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.1 3.3 9.42 7.9 10.95.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.54-3.88-1.54-.53-1.33-1.29-1.69-1.29-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.19a11.1 11.1 0 0 1 2.9-.39c.98 0 1.97.13 2.9.39 2.2-1.5 3.17-1.19 3.17-1.19.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.09 0 4.42-2.7 5.39-5.27 5.68.41.36.78 1.06.78 2.13v3.17c0 .31.21.67.8.56C20.2 21.42 23.5 17.1 23.5 12 23.5 5.65 18.35.5 12 .5z"/></svg>
            GitHub
          </a>` : ""}
          ${p.live_url ? `<a href="${p.live_url}" target="_blank" class="project-link">↗ Live Demo</a>` : ""}
        </div>
      </div>
    `).join("");

  } catch (err) {
    grid.innerHTML = `<p style="color:#f87171" class="mono">Error: ${err.message}</p>`;
  }
}

// Filter buttons
document.querySelectorAll(".filter-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    loadProjects(btn.dataset.filter);
  });
});

// ===== CONTACT FORM =====
document.getElementById("contactForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const btn = document.getElementById("submitBtn");
  const status = document.getElementById("formStatus");
  const form = e.target;

  btn.textContent = "Sending...";
  btn.disabled = true;
  status.textContent = "";
  status.className = "form-status";

  try {
    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.name.value,
        email: form.email.value,
        message: form.message.value,
      }),
    });
    const json = await res.json();
    if (json.success) {
      status.textContent = "✓ " + json.message;
      status.className = "form-status success";
      form.reset();
    } else {
      throw new Error(json.error);
    }
  } catch (err) {
    status.textContent = "✗ " + err.message;
    status.className = "form-status error";
  } finally {
    btn.textContent = "Send Message";
    btn.disabled = false;
  }
});

// ===== INIT =====
loadSkills();
loadProjects();
