/**
 * JSON-driven portfolio.
 * Flow: fetch data/portfolio.json -> check response -> response.json() -> render sections into the DOM.
 * Every repeated element is generated from an array, so adding items to the JSON
 * needs no changes to index.html or to this file.
 */

const DATA_URL = "data/portfolio.json";
const THEME_KEY = "portfolio-theme";

const state = { projects: [], filter: "All", query: "" };

const $ = (selector) => document.querySelector(selector);

/** Escape text before inserting it into HTML. */
function escapeHTML(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

const isExternal = (url) => /^https?:\/\//.test(url);
const linkAttrs = (url) => (isExternal(url) ? ' target="_blank" rel="noopener noreferrer"' : "");

/* ===================== Data loading ===================== */

async function loadPortfolio() {
  const status = $("#status");
  status.hidden = false;
  status.classList.remove("is-error");
  status.innerHTML = '<span class="spinner" aria-hidden="true"></span><p>Loading portfolio…</p>';

  try {
    const response = await fetch(DATA_URL, { cache: "no-cache" });
    if (!response.ok) {
      throw new Error(`Server responded with ${response.status} ${response.statusText}`);
    }
    const data = await response.json();
    renderPortfolio(data);
    status.hidden = true;
    document.querySelectorAll("main > section[hidden]:not(#status)").forEach((s) => (s.hidden = false));
    setupActiveNav();
  } catch (error) {
    console.warn("Portfolio data could not be loaded:", error);
    status.classList.add("is-error");
    status.innerHTML = `
      <span class="spinner" aria-hidden="true"></span>
      <p>${
        location.protocol === "file:"
          ? "This page was opened directly from a file, so the browser blocked the portfolio data. Open it with VS Code Live Server or from the GitHub Pages link instead."
          : "Sorry, the portfolio content could not be loaded. Please check your connection and try again."
      }</p>
      <button type="button" class="btn btn-primary" id="retry-btn">Try again</button>`;
    $("#retry-btn").addEventListener("click", loadPortfolio);
  }
}

/* ===================== Rendering ===================== */

function renderPortfolio(data) {
  const { personalInfo, about, skills, projects, education, socialLinks, footer } = data;
  document.title = `${personalInfo.fullName} | Portfolio`;
  $("#logo").innerHTML = `${escapeHTML(personalInfo.initials)}<span>.</span>`;
  $("#logo").setAttribute("aria-label", `${personalInfo.fullName} — home`);

  renderHero(personalInfo, projects.length);
  renderAbout(about);
  renderSkills(skills);
  state.projects = projects;
  renderProjects();
  renderEducation(education);
  renderContact(personalInfo, socialLinks);
  renderFooter(personalInfo, footer);
}

function renderHero(info, projectCount) {
  $("#home").innerHTML = `
    <div class="hero-text">
      <p class="label">${escapeHTML(info.title)} · ${escapeHTML(info.location)}</p>
      <h1 class="hero-name">${escapeHTML(info.fullName)}</h1>
      <p class="hero-tagline">${escapeHTML(info.tagline)}</p>
      <div class="hero-actions">
        <a class="btn btn-primary" href="${escapeHTML(info.cta.link)}">${escapeHTML(info.cta.label)}</a>
        ${info.secondaryCta ? `<a class="btn btn-ghost" href="${escapeHTML(info.secondaryCta.link)}">${escapeHTML(info.secondaryCta.label)}</a>` : ""}
      </div>
    </div>
    <article class="hero-card" aria-label="Profile summary">
      <img src="${escapeHTML(info.profileImage)}" alt="${escapeHTML(info.profileAlt)}" width="480" height="480" />
      <dl class="facts">
        <div><dt>Role</dt><dd>${escapeHTML(info.title.split("&")[0].trim())}</dd></div>
        <div><dt>Projects</dt><dd>${projectCount}</dd></div>
        <div><dt>Status</dt><dd><span class="dot" aria-hidden="true"></span>${escapeHTML(info.status)}</dd></div>
      </dl>
    </article>`;
}

const listItems = (items) => items.map((item) => `<li>${escapeHTML(item)}</li>`).join("");

function renderAbout(about) {
  $("#about-content").innerHTML = `
    <p class="lead">${escapeHTML(about.introduction)}</p>
    <div class="about-body">
      <p class="muted">${escapeHTML(about.background)}</p>
      <div class="about-lists">
        ${
          about.interests?.length
            ? `<article>
          <h3 class="label">Interests</h3>
          <ul class="dash-list">${listItems(about.interests)}</ul>
        </article>`
            : ""
        }
        <article>
          <h3 class="label">Goals</h3>
          <ul class="dash-list">${listItems(about.goals)}</ul>
        </article>
      </div>
    </div>`;
}

function renderSkills(skills) {
  $("#skills-content").innerHTML = skills
    .map(
      (group) => `
      <article class="skill-card">
        <h3>${escapeHTML(group.category)}</h3>
        <ul class="skill-list">
          ${group.items
            .map(
              (skill) => `
            <li>
              <div class="skill-top"><span>${escapeHTML(skill.name)}</span><span class="label">${Number(skill.level)}%</span></div>
              <div class="bar" role="progressbar" aria-label="${escapeHTML(skill.name)} proficiency"
                aria-valuenow="${Number(skill.level)}" aria-valuemin="0" aria-valuemax="100">
                <div class="bar-fill" style="width:${Number(skill.level)}%"></div>
              </div>
            </li>`
            )
            .join("")}
        </ul>
      </article>`
    )
    .join("");
}

function renderProjects() {
  const query = state.query.trim().toLowerCase();
  const visible = state.projects.filter((project) => {
    const matchesFilter = state.filter === "All" || project.technologies.includes(state.filter);
    const haystack = [project.title, project.description, ...project.technologies].join(" ").toLowerCase();
    return matchesFilter && (!query || haystack.includes(query));
  });

  $("#project-count").textContent = `Showing ${visible.length} of ${state.projects.length} projects`;
  $("#projects-content").innerHTML = visible.length
    ? visible
        .map(
          (project) => `
      <article class="project-card">
        <img src="${escapeHTML(project.image)}" alt="${escapeHTML(project.imageAlt || project.title)}" loading="lazy" width="640" height="360" />
        <div class="project-body">
          <h3>${escapeHTML(project.title)}</h3>
          <p>${escapeHTML(project.description)}</p>
          <a class="project-link" href="${escapeHTML(project.link)}"${linkAttrs(project.link)}>View project →</a>
        </div>
      </article>`
        )
        .join("")
    : '<p class="empty">No projects match your search or filter.</p>';
}

function renderEducation(education) {
  $("#education-content").innerHTML = education
    .map(
      (record) => `
      <article class="edu-item">
        <p class="label">${escapeHTML(record.years)}</p>
        <div>
          <h3>${escapeHTML(record.institution)}</h3>
          <p class="program">${escapeHTML(record.program)}</p>
          <p class="muted">${escapeHTML(record.description)}</p>
        </div>
      </article>`
    )
    .join("");
}

function renderContact(info, socialLinks) {
  $("#contact-content").innerHTML = `
    <div>
      <p class="lead">Have a question or an internship opportunity? Send me an email.</p>
      <a class="contact-email" href="mailto:${escapeHTML(info.email)}">${escapeHTML(info.email)}</a>
      <div><button type="button" class="btn btn-ghost copy-btn" id="copy-email" data-email="${escapeHTML(info.email)}">Copy email</button></div>
    </div>
    <ul class="social-list" aria-label="Social profiles">
      ${socialLinks
        .map(
          (link) => `
        <li>
          <a href="${escapeHTML(link.url)}"${linkAttrs(link.url)} aria-label="${escapeHTML(link.platform)}: ${escapeHTML(link.username)}">
            <span>${escapeHTML(link.platform)}</span><span class="label">${escapeHTML(link.username)} ↗</span>
          </a>
        </li>`
        )
        .join("")}
    </ul>`;
}

function renderFooter(info, footer) {
  $("#footer-content").innerHTML = `
    <span>© ${new Date().getFullYear()} ${escapeHTML(info.fullName)}. All rights reserved.</span>
    <span>${escapeHTML(footer.note)}</span>`;
}

/* ===================== Interactive features ===================== */

/** Feature 1: mobile navigation menu. */
function setupMenu() {
  const button = $("#menu-btn");
  const nav = $("#nav");
  const setOpen = (open) => {
    nav.classList.toggle("open", open);
    button.setAttribute("aria-expanded", String(open));
    button.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };
  button.addEventListener("click", () => setOpen(!nav.classList.contains("open")));
  nav.addEventListener("click", (e) => e.target.closest("a") && setOpen(false));
  document.addEventListener("keydown", (e) => e.key === "Escape" && setOpen(false));
}

/** Feature 2: dark/light mode, remembered in localStorage. */
function setupTheme() {
  const button = $("#theme-toggle");
  const apply = (theme) => {
    document.documentElement.dataset.theme = theme;
    button.setAttribute("aria-label", theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
  };
  const saved = localStorage.getItem(THEME_KEY);
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  apply(saved || (prefersDark ? "dark" : "light"));
  button.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    apply(next);
    localStorage.setItem(THEME_KEY, next);
  });
}

/** Feature 3: live project search. */
function setupProjectControls() {
  $("#project-search").addEventListener("input", (e) => {
    state.query = e.target.value;
    renderProjects();
  });
}

/** Feature 5: back-to-top button. */
function setupBackToTop() {
  const button = $("#back-to-top");
  const toggle = () => button.classList.toggle("visible", window.scrollY > 500);
  window.addEventListener("scroll", toggle, { passive: true });
  button.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  toggle();
}

/** Feature 6: highlight the nav link of the section currently on screen. */
function setupActiveNav() {
  const links = [...document.querySelectorAll(".nav-list a")];
  const sections = links.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((a) => {
          const active = a.getAttribute("href") === `#${entry.target.id}`;
          a.classList.toggle("active", active);
          active ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current");
        });
      });
    },
    { rootMargin: "-40% 0px -55% 0px" }
  );
  sections.forEach((s) => observer.observe(s));
}

/** Feature 7: copy email address to clipboard. */
function setupCopyEmail() {
  document.addEventListener("click", async (e) => {
    const button = e.target.closest("#copy-email");
    if (!button) return;
    try {
      await navigator.clipboard.writeText(button.dataset.email);
      showToast("Email copied to clipboard");
    } catch {
      showToast("Copy not available — please select the email manually");
    }
  });
}

function showToast(message) {
  const toast = document.createElement("p");
  toast.className = "toast";
  toast.setAttribute("role", "status");
  toast.textContent = message;
  document.body.append(toast);
  setTimeout(() => toast.remove(), 2200);
}

setupTheme();
setupMenu();
setupProjectControls();
setupBackToTop();
setupCopyEmail();
loadPortfolio();
