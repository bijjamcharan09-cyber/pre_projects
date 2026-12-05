/**
 * Bijjam Charan Kumar Reddy - Portfolio Script
 * Vanilla JavaScript (No frameworks, No dependencies)
 * Handles configurable GUI projects, navigation, theme toggle, typewriter effect,
 * project search/filter, demo code & details dialogs, scroll animations, and contact form validation.
 */

// ============================================================================
// Configurable GUI Projects Metadata (Single Source of Truth)
// Set `demoUrl` to each project's live deployment URL (e.g. "https://...")
// to enable direct external Live Demo navigation in a new tab.
// ============================================================================
const GUI_PROJECTS = [
  {
    id: "paisa-lens",
    title: "PaisaLens",
    category: "Personal Finance & Financial Analytics",
    description:
      "A personal financial management application designed to help users track transactions, understand spending patterns, manage budgets, and gain meaningful financial insights through data-driven analytics.",
    architectureSummary:
      "Built as a local-first Progressive Web App using React, TypeScript, Vite, Tailwind CSS, Redux Toolkit, Dexie.js (IndexedDB), and Recharts, paired with a Python/Flask backend.",
    highlights: [
      "Financial transaction management",
      "Budget and spending analysis",
      "Financial analytics and reporting",
      "User-friendly dashboard",
      "Data-driven financial insights"
    ],
    techStack: [
      "React",
      "TypeScript",
      "Vite",
      "Tailwind CSS",
      "Redux Toolkit",
      "Dexie.js (IndexedDB)",
      "Recharts",
      "Flask",
      "PWA"
    ],
    repoUrl: "https://github.com/bijjamcharan09-cyber/paisa-lens",
    demoUrl: "https://paisa-lens-three.vercel.app",
    demoConfigHint:
      "Set GUI_PROJECTS[0].demoUrl in js/script.js to your deployed PaisaLens URL to open the live application in a new tab."
  },
  {
    id: "expense-tracker",
    title: "Expense Tracker",
    category: "Full-Stack Web Application",
    description:
      "A full-stack expense management application that enables users to track income and expenses, manage budgets, monitor recurring transactions and subscriptions, and analyze financial activity through interactive reports.",
    architectureSummary:
      "Engineered with Python and Flask featuring session authentication, role-based access control, SQLite & Turso (libSQL) storage, Matplotlib charts, OpenPyXL Excel import/export, and automated pytest coverage.",
    highlights: [
      "Secure user authentication",
      "Personal transaction management",
      "Budget management",
      "Recurring transactions and subscriptions",
      "Financial reporting and analytics",
      "Excel import and export"
    ],
    techStack: [
      "Python",
      "Flask",
      "SQLite",
      "Turso (libSQL)",
      "HTML5 / CSS3",
      "JavaScript",
      "Matplotlib",
      "OpenPyXL",
      "pytest"
    ],
    repoUrl: "https://github.com/bijjamcharan09-cyber/expense_tracker",
    demoUrl: "https://expensetracker-production-93d99c53.up.railway.app",
    demoConfigHint:
      "Set GUI_PROJECTS[1].demoUrl in js/script.js to your deployed Expense Tracker URL to open the live application in a new tab."
  },
  {
    id: "student-management-system",
    title: "Student Management System",
    category: "Academic Management & RBAC",
    description:
      "A role-based academic management system designed to organize student information, manage attendance, maintain academic records, and provide controlled access to academic data based on user roles.",
    architectureSummary:
      "Designed with a modular 3-tier Python/Flask and MySQL (PyMySQL) backend enforcing RBAC across Admin, Faculty, Student, and Multi-Organisation scopes with ReportLab PDF exports and pytest test suites.",
    highlights: [
      "Role-Based Access Control (RBAC)",
      "Student information management",
      "Attendance tracking",
      "Academic record management",
      "Role-specific dashboards and permissions",
      "Organization-level access control where supported"
    ],
    techStack: [
      "Python",
      "Flask",
      "MySQL",
      "PyMySQL",
      "HTML5 / CSS3",
      "JavaScript",
      "ReportLab",
      "pytest"
    ],
    repoUrl: "https://github.com/bijjamcharan09-cyber/student_web",
    demoUrl: "https://student-management-system-sms-m0fe.onrender.com",
    demoConfigHint:
      "Set GUI_PROJECTS[2].demoUrl in js/script.js to your deployed Student Management System URL to open the live application in a new tab."
  }
];

document.addEventListener("DOMContentLoaded", () => {
  "use strict";

  // ==========================================================================
  // 1. Theme Management (Dark / Light)
  // ==========================================================================
  const THEME_STORAGE_KEY = "bckr_portfolio_theme";
  const themeToggleBtn = document.getElementById("themeToggleBtn");
  const htmlRoot = document.documentElement;

  // Determine initial theme: localStorage -> prefers-color-scheme -> dark default
  function getPreferredTheme() {
    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
    if (savedTheme === "light" || savedTheme === "dark") {
      return savedTheme;
    }
    if (window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches) {
      return "light";
    }
    return "dark";
  }

  function applyTheme(theme) {
    htmlRoot.setAttribute("data-theme", theme);
    localStorage.setItem(THEME_STORAGE_KEY, theme);
    if (themeToggleBtn) {
      const isDark = theme === "dark";
      themeToggleBtn.setAttribute("aria-label", isDark ? "Switch to light theme" : "Switch to dark theme");
      themeToggleBtn.setAttribute("title", isDark ? "Switch to light theme" : "Switch to dark theme");
    }
  }

  // Initialize theme
  applyTheme(getPreferredTheme());

  // Listen for toggle clicks
  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", () => {
      const currentTheme = htmlRoot.getAttribute("data-theme") || "dark";
      const nextTheme = currentTheme === "dark" ? "light" : "dark";
      applyTheme(nextTheme);
    });
  }

  // Listen for OS color scheme changes if user hasn't explicitly set preference
  if (window.matchMedia) {
    window.matchMedia("(prefers-color-scheme: light)").addEventListener("change", (e) => {
      if (!localStorage.getItem(THEME_STORAGE_KEY)) {
        applyTheme(e.matches ? "light" : "dark");
      }
    });
  }

  // ==========================================================================
  // 2. Responsive Navigation & Smooth Scrolling
  // ==========================================================================
  const mobileNavToggle = document.getElementById("mobileNavToggle");
  const mainNavMenu = document.getElementById("mainNavMenu");
  const navLinks = document.querySelectorAll(".nav-link");

  function closeMobileMenu() {
    if (mainNavMenu && mobileNavToggle) {
      mainNavMenu.classList.remove("open");
      mobileNavToggle.setAttribute("aria-expanded", "false");
    }
  }

  function toggleMobileMenu() {
    if (mainNavMenu && mobileNavToggle) {
      const isOpen = mainNavMenu.classList.contains("open");
      if (isOpen) {
        closeMobileMenu();
      } else {
        mainNavMenu.classList.add("open");
        mobileNavToggle.setAttribute("aria-expanded", "true");
      }
    }
  }

  if (mobileNavToggle) {
    mobileNavToggle.addEventListener("click", toggleMobileMenu);
  }

  // Close mobile menu on link click and smooth scroll
  navLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
      closeMobileMenu();
      const targetId = link.getAttribute("href");
      if (targetId && targetId.startsWith("#")) {
        const targetElement = document.querySelector(targetId);
        if (targetElement) {
          e.preventDefault();
          targetElement.scrollIntoView({ behavior: "smooth" });
          history.pushState(null, "", targetId);
        }
      }
    });
  });

  // Close mobile menu when clicking outside
  document.addEventListener("click", (e) => {
    if (
      mainNavMenu &&
      mobileNavToggle &&
      mainNavMenu.classList.contains("open") &&
      !mainNavMenu.contains(e.target) &&
      !mobileNavToggle.contains(e.target)
    ) {
      closeMobileMenu();
    }
  });

  // Active section highlighting on scroll
  const sections = document.querySelectorAll("section[id]");
  const observerOptions = {
    root: null,
    rootMargin: "-25% 0px -65% 0px",
    threshold: 0
  };

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const currentId = entry.target.getAttribute("id");
        navLinks.forEach((link) => {
          if (link.getAttribute("href") === `#${currentId}`) {
            link.classList.add("active");
          } else {
            link.classList.remove("active");
          }
        });
      }
    });
  }, observerOptions);

  sections.forEach((section) => sectionObserver.observe(section));

  // ==========================================================================
  // 3. Typing Animation (Hero Role Cycler)
  // ==========================================================================
  const roleTextElement = document.getElementById("heroRoleText");
  const roles = [
    "Second-Year Student",
    "Intermediate Python",
    "Building Small Projects"
  ];

  let currentRoleIndex = 0;
  let charIndex = 0;
  let isDeleting = false;
  let typingSpeed = 100;

  function typeRoleEffect() {
    if (!roleTextElement) return;

    const currentRole = roles[currentRoleIndex];

    if (isDeleting) {
      roleTextElement.textContent = currentRole.substring(0, charIndex - 1);
      charIndex--;
      typingSpeed = 50;
    } else {
      roleTextElement.textContent = currentRole.substring(0, charIndex + 1);
      charIndex++;
      typingSpeed = 100;
    }

    if (!isDeleting && charIndex === currentRole.length) {
      // Pause at full word
      typingSpeed = 2200;
      isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      currentRoleIndex = (currentRoleIndex + 1) % roles.length;
      typingSpeed = 400; // brief pause before next word
    }

    setTimeout(typeRoleEffect, typingSpeed);
  }

  typeRoleEffect();

  // ==========================================================================
  // 4. GUI Projects Rendering, Details Dialog & Project Search/Filtering
  // ==========================================================================
  const projectsGrid = document.getElementById("projectsGrid");
  const detailsDialog = document.getElementById("projectDetailsDialog");
  const detailsCloseBtn = document.getElementById("detailsCloseBtn");
  const detailsDialogBadges = document.getElementById("detailsDialogBadges");
  const detailsDialogTitle = document.getElementById("detailsDialogTitle");
  const detailsDialogDesc = document.getElementById("detailsDialogDesc");
  const detailsDialogArch = document.getElementById("detailsDialogArch");
  const detailsDemoBanner = document.getElementById("detailsDemoBanner");
  const detailsDemoHint = document.getElementById("detailsDemoHint");
  const detailsHighlightsList = document.getElementById("detailsHighlightsList");
  const detailsTechList = document.getElementById("detailsTechList");
  const detailsDialogFooter = document.getElementById("detailsDialogFooter");

  function normalizeExternalUrl(rawUrl) {
    if (typeof rawUrl !== "string") return "";
    const trimmed = rawUrl.trim();
    if (!trimmed) return "";
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === "https:" || parsed.protocol === "http:") {
        return parsed.href;
      }
    } catch (_) {
      return "";
    }
    return "";
  }

  function createSvgIcon(iconName, className = "btn-icon") {
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("class", className);
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");

    if (iconName === "check") {
      const poly = document.createElementNS(svgNS, "polyline");
      poly.setAttribute("points", "20 6 9 17 4 12");
      svg.appendChild(poly);
    } else if (iconName === "external") {
      const path = document.createElementNS(svgNS, "path");
      path.setAttribute("d", "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6");
      const poly = document.createElementNS(svgNS, "polyline");
      poly.setAttribute("points", "15 3 21 3 21 9");
      const line = document.createElementNS(svgNS, "line");
      line.setAttribute("x1", "10");
      line.setAttribute("y1", "14");
      line.setAttribute("x2", "21");
      line.setAttribute("y2", "3");
      svg.append(path, poly, line);
    } else if (iconName === "github") {
      const path = document.createElementNS(svgNS, "path");
      path.setAttribute(
        "d",
        "M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"
      );
      svg.appendChild(path);
    } else if (iconName === "details") {
      const circle = document.createElementNS(svgNS, "circle");
      circle.setAttribute("cx", "12");
      circle.setAttribute("cy", "12");
      circle.setAttribute("r", "10");
      const line1 = document.createElementNS(svgNS, "line");
      line1.setAttribute("x1", "12");
      line1.setAttribute("y1", "16");
      line1.setAttribute("x2", "12");
      line1.setAttribute("y2", "12");
      const line2 = document.createElementNS(svgNS, "line");
      line2.setAttribute("x1", "12");
      line2.setAttribute("y1", "8");
      line2.setAttribute("x2", "12.01");
      line2.setAttribute("y2", "8");
      svg.append(circle, line1, line2);
    }

    return svg;
  }

  function createLiveDemoControl(project, demoHref, labelText = "Live Demo") {
    if (demoHref) {
      const demoLink = document.createElement("a");
      demoLink.href = demoHref;
      demoLink.target = "_blank";
      demoLink.rel = "noopener noreferrer";
      demoLink.className = "btn btn-primary btn-sm btn-live-demo";
      demoLink.setAttribute("aria-label", `${labelText} — ${project.title} (opens in new tab)`);
      demoLink.title = `Open ${project.title} live demo`;
      demoLink.appendChild(createSvgIcon("external"));
      const span = document.createElement("span");
      span.textContent = labelText;
      demoLink.appendChild(span);
      return demoLink;
    }

    const demoBtn = document.createElement("button");
    demoBtn.type = "button";
    demoBtn.className = "btn btn-primary btn-sm btn-live-demo btn-live-demo--unconfigured";
    demoBtn.setAttribute("data-project-details", project.id);
    demoBtn.setAttribute("data-focus-demo", "true");
    demoBtn.setAttribute("aria-label", `${labelText} — ${project.title} (demo URL needs configuration)`);
    demoBtn.title = "Demo URL not configured yet — click to view configuration details";
    demoBtn.appendChild(createSvgIcon("external"));
    const span = document.createElement("span");
    span.textContent = labelText;
    const tag = document.createElement("span");
    tag.className = "demo-config-pill";
    tag.textContent = "Configure";
    demoBtn.append(span, tag);
    return demoBtn;
  }

  function createRepoLink(project, repoHref, labelText = "GitHub") {
    const repoLink = document.createElement("a");
    repoLink.href = repoHref;
    repoLink.target = "_blank";
    repoLink.rel = "noopener noreferrer";
    repoLink.className = "btn btn-secondary btn-sm";
    repoLink.setAttribute("aria-label", `${labelText} repository for ${project.title} (opens in new tab)`);
    repoLink.title = `View ${project.title} repository on GitHub`;
    repoLink.appendChild(createSvgIcon("github"));
    const span = document.createElement("span");
    span.textContent = labelText;
    repoLink.appendChild(span);
    return repoLink;
  }

  function createGuiProjectCard(project) {
    const demoHref = normalizeExternalUrl(project.demoUrl);
    const repoHref = normalizeExternalUrl(project.repoUrl);

    const article = document.createElement("article");
    article.className = "glass-card project-card project-card--gui";
    article.setAttribute("data-type", "gui");
    article.setAttribute("data-project-id", project.id);
    article.setAttribute("data-title", project.title);
    article.setAttribute("data-desc", project.description);
    article.setAttribute(
      "data-search-meta",
      [project.category, ...project.highlights, ...project.techStack].join(" ")
    );

    const badgesWrap = document.createElement("div");
    badgesWrap.className = "project-badges";

    const guiBadge = document.createElement("span");
    guiBadge.className = "p-badge badge-gui";
    guiBadge.textContent = "GUI";

    const catBadge = document.createElement("span");
    catBadge.className = "p-badge badge-category";
    catBadge.textContent = project.category;

    badgesWrap.append(guiBadge, catBadge);

    const titleEl = document.createElement("h3");
    titleEl.className = "project-title";
    titleEl.textContent = project.title;

    const descEl = document.createElement("p");
    descEl.className = "project-desc";
    descEl.textContent = project.description;

    const highlightsHeading = document.createElement("h4");
    highlightsHeading.className = "project-features-title";
    highlightsHeading.textContent = "Key Highlights";

    const highlightsList = document.createElement("ul");
    highlightsList.className = "project-features";
    project.highlights.forEach((highlight) => {
      const li = document.createElement("li");
      li.className = "feature-bullet";
      li.appendChild(createSvgIcon("check", "feature-icon"));
      const textSpan = document.createElement("span");
      textSpan.textContent = highlight;
      li.appendChild(textSpan);
      highlightsList.appendChild(li);
    });

    const techSection = document.createElement("div");
    techSection.className = "project-tech-section";

    const techHeading = document.createElement("h4");
    techHeading.className = "project-features-title";
    techHeading.textContent = "Tech Stack";

    const techList = document.createElement("ul");
    techList.className = "project-tech-list";
    techList.setAttribute("aria-label", `${project.title} technology stack`);
    project.techStack.forEach((tech) => {
      const li = document.createElement("li");
      li.className = "tech-badge";
      li.textContent = tech;
      techList.appendChild(li);
    });
    techSection.append(techHeading, techList);

    article.append(badgesWrap, titleEl, descEl, highlightsHeading, highlightsList, techSection);

    if (!demoHref) {
      const statusRow = document.createElement("div");
      statusRow.className = "demo-status-row";
      const dot = document.createElement("span");
      dot.className = "demo-status-dot";
      dot.setAttribute("aria-hidden", "true");
      const text = document.createElement("span");
      text.textContent = "Live Demo URL pending configuration in ";
      const code = document.createElement("code");
      code.textContent = "js/script.js";
      text.appendChild(code);
      statusRow.append(dot, text);
      article.appendChild(statusRow);
    }

    const actions = document.createElement("div");
    actions.className = "project-actions project-actions--gui";
    actions.appendChild(createLiveDemoControl(project, demoHref, "Live Demo"));

    if (repoHref) {
      actions.appendChild(createRepoLink(project, repoHref, "GitHub"));
    }

    const detailsBtn = document.createElement("button");
    detailsBtn.type = "button";
    detailsBtn.className = "btn btn-outline btn-sm btn-project-details";
    detailsBtn.setAttribute("data-project-details", project.id);
    detailsBtn.setAttribute("aria-label", `Project Details for ${project.title}`);
    detailsBtn.appendChild(createSvgIcon("details"));
    const detailsSpan = document.createElement("span");
    detailsSpan.textContent = "Project Details";
    detailsBtn.appendChild(detailsSpan);
    actions.appendChild(detailsBtn);

    article.appendChild(actions);
    return article;
  }

  function renderGuiProjects() {
    if (!projectsGrid) return;

    projectsGrid.querySelectorAll(".project-card--gui").forEach((existing) => existing.remove());

    const fragment = document.createDocumentFragment();
    GUI_PROJECTS.forEach((project) => {
      fragment.appendChild(createGuiProjectCard(project));
    });

    const firstCliCard = projectsGrid.querySelector('.project-card[data-type="cli"]');
    const noResultsEl = document.getElementById("noResultsState");
    const insertAnchor = firstCliCard || noResultsEl || null;
    projectsGrid.insertBefore(fragment, insertAnchor);
  }

  function openProjectDetailsDialog(projectId) {
    if (!detailsDialog) return;
    const project = GUI_PROJECTS.find((item) => item.id === projectId);
    if (!project) return;

    const demoHref = normalizeExternalUrl(project.demoUrl);
    const repoHref = normalizeExternalUrl(project.repoUrl);

    if (detailsDialogBadges) {
      detailsDialogBadges.innerHTML = "";
      const guiBadge = document.createElement("span");
      guiBadge.className = "p-badge badge-gui";
      guiBadge.textContent = "GUI";

      const catBadge = document.createElement("span");
      catBadge.className = "p-badge badge-category";
      catBadge.textContent = project.category;

      detailsDialogBadges.append(guiBadge, catBadge);
    }

    if (detailsDialogTitle) {
      detailsDialogTitle.textContent = project.title;
    }

    if (detailsDialogDesc) {
      detailsDialogDesc.textContent = project.description;
    }

    if (detailsDialogArch) {
      detailsDialogArch.textContent = project.architectureSummary || "";
      detailsDialogArch.hidden = !project.architectureSummary;
    }

    if (detailsDemoBanner && detailsDemoHint) {
      if (demoHref) {
        detailsDemoBanner.hidden = true;
        detailsDemoHint.textContent = "";
      } else {
        detailsDemoBanner.hidden = false;
        detailsDemoHint.textContent =
          project.demoConfigHint ||
          "Configure this project's demoUrl property in GUI_PROJECTS inside js/script.js to enable launching the live deployment.";
      }
    }

    if (detailsHighlightsList) {
      detailsHighlightsList.innerHTML = "";
      project.highlights.forEach((highlight) => {
        const li = document.createElement("li");
        li.appendChild(createSvgIcon("check", "feature-icon"));
        const span = document.createElement("span");
        span.textContent = highlight;
        li.appendChild(span);
        detailsHighlightsList.appendChild(li);
      });
    }

    if (detailsTechList) {
      detailsTechList.innerHTML = "";
      project.techStack.forEach((tech) => {
        const li = document.createElement("li");
        li.className = "tech-badge";
        li.textContent = tech;
        detailsTechList.appendChild(li);
      });
    }

    if (detailsDialogFooter) {
      detailsDialogFooter.innerHTML = "";

      if (demoHref) {
        const liveLink = createLiveDemoControl(project, demoHref, "Open Live Demo");
        liveLink.classList.remove("btn-live-demo");
        detailsDialogFooter.appendChild(liveLink);
      } else {
        const pendingNote = document.createElement("span");
        pendingNote.className = "details-demo-pending-label";
        pendingNote.textContent = "Live Demo: Awaiting URL configuration";
        detailsDialogFooter.appendChild(pendingNote);
      }

      if (repoHref) {
        detailsDialogFooter.appendChild(createRepoLink(project, repoHref, "GitHub Repository"));
      }

      const closeFooterBtn = document.createElement("button");
      closeFooterBtn.type = "button";
      closeFooterBtn.className = "btn btn-outline btn-sm";
      closeFooterBtn.textContent = "Close";
      closeFooterBtn.addEventListener("click", () => detailsDialog.close());
      detailsDialogFooter.appendChild(closeFooterBtn);
    }

    if (typeof detailsDialog.showModal === "function") {
      detailsDialog.showModal();
    } else {
      detailsDialog.setAttribute("open", "");
    }
  }

  if (projectsGrid) {
    projectsGrid.addEventListener("click", (e) => {
      const trigger = e.target.closest("[data-project-details]");
      if (!trigger) return;
      const projectId = trigger.getAttribute("data-project-details");
      openProjectDetailsDialog(projectId);
    });
  }

  if (detailsCloseBtn && detailsDialog) {
    detailsCloseBtn.addEventListener("click", () => detailsDialog.close());
  }

  if (detailsDialog) {
    detailsDialog.addEventListener("click", (e) => {
      if (e.target === detailsDialog) {
        detailsDialog.close();
      }
    });
  }

  renderGuiProjects();

  // Expose configurable metadata helper so runtime/config checks can inspect or refresh GUI cards
  window.PortfolioProjects = {
    guiProjects: GUI_PROJECTS,
    refresh: () => {
      renderGuiProjects();
      updateProjectVisibility();
    }
  };

  const projectSearchInput = document.getElementById("projectSearchInput");
  const searchClearBtn = document.getElementById("searchClearBtn");
  const filterBtns = document.querySelectorAll(".filter-btn");
  const noResultsState = document.getElementById("noResultsState");
  const resetFiltersBtn = document.getElementById("resetFiltersBtn");

  let activeFilter = "all";
  let searchQuery = "";

  function updateProjectVisibility() {
    let visibleCount = 0;
    const query = searchQuery.trim().toLowerCase();
    const projectCards = document.querySelectorAll(".project-card");

    projectCards.forEach((card) => {
      const projectType = (card.getAttribute("data-type") || "").toLowerCase();
      const title = (card.getAttribute("data-title") || "").toLowerCase();
      const description = (card.getAttribute("data-desc") || "").toLowerCase();
      const searchMeta = (card.getAttribute("data-search-meta") || "").toLowerCase();

      // Check category match
      const matchesFilter = activeFilter === "all" || projectType === activeFilter;

      // Check search match
      const matchesSearch =
        query === "" ||
        title.includes(query) ||
        description.includes(query) ||
        searchMeta.includes(query);

      if (matchesFilter && matchesSearch) {
        card.classList.remove("hidden");
        visibleCount++;
      } else {
        card.classList.add("hidden");
      }
    });

    // Toggle empty state
    if (noResultsState) {
      if (visibleCount === 0) {
        noResultsState.classList.add("visible");
      } else {
        noResultsState.classList.remove("visible");
      }
    }
  }

  // Filter button click handler
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeFilter = btn.getAttribute("data-filter") || "all";
      updateProjectVisibility();
    });
  });

  // Search input handler
  if (projectSearchInput) {
    projectSearchInput.addEventListener("input", (e) => {
      searchQuery = e.target.value;
      if (searchClearBtn) {
        if (searchQuery.length > 0) {
          searchClearBtn.classList.add("visible");
        } else {
          searchClearBtn.classList.remove("visible");
        }
      }
      updateProjectVisibility();
    });
  }

  // Clear search button
  if (searchClearBtn) {
    searchClearBtn.addEventListener("click", () => {
      if (projectSearchInput) {
        projectSearchInput.value = "";
        searchQuery = "";
        searchClearBtn.classList.remove("visible");
        projectSearchInput.focus();
        updateProjectVisibility();
      }
    });
  }

  // Reset filters button in empty state
  if (resetFiltersBtn) {
    resetFiltersBtn.addEventListener("click", () => {
      if (projectSearchInput) {
        projectSearchInput.value = "";
        searchQuery = "";
      }
      if (searchClearBtn) {
        searchClearBtn.classList.remove("visible");
      }
      filterBtns.forEach((b) => {
        if (b.getAttribute("data-filter") === "all") {
          b.classList.add("active");
        } else {
          b.classList.remove("active");
        }
      });
      activeFilter = "all";
      updateProjectVisibility();
    });
  }

  // ==========================================================================
  // 5. Demo Code Preview Modal
  // ==========================================================================
  // Representative sample demonstration code for each project
  const sampleProjectsCode = {
    "todo-list": `# =====================================================================
# Project: To-Do List Application (Command-Line Interface)
# Type: CLI | Level: Beginner | Language: Python 3
# Note: Sample Demonstration Code
# =====================================================================

import json
import os
import sys

DATA_FILE = "todo_tasks.json"

def load_tasks():
    """Load existing tasks from JSON file storage."""
    if os.path.exists(DATA_FILE):
        try:
            with open(DATA_FILE, "r", encoding="utf-8") as f:
                return json.load(f)
        except (json.JSONDecodeError, IOError):
            return []
    return []

def save_tasks(tasks):
    """Save tasks to JSON file."""
    with open(DATA_FILE, "w", encoding="utf-8") as f:
        json.dump(tasks, f, indent=2)

def list_tasks(tasks):
    """Display all tasks with priority and completion status."""
    if not tasks:
        print("\\n[!] Your to-do list is empty! Start by adding a task.")
        return

    print("\\n" + "=" * 54)
    print(f"{'ID':<4} {'Status':<10} {'Priority':<10} {'Task Description'}")
    print("-" * 54)

    for task in tasks:
        status_symbol = "[X] Done" if task.get("completed", False) else "[ ] Pending"
        priority = f"[{task.get('priority', 'Med')}]"
        print(f"{task['id']:<4} {status_symbol:<10} {priority:<10} {task['title']}")
    print("=" * 54)

def add_task(tasks):
    """Prompt user for a task and assign priority."""
    title = input("\\nEnter task description: ").strip()
    if not title:
        print("[!] Task description cannot be empty.")
        return

    print("Select Priority: 1. Low  2. Medium  3. High (Default: 2)")
    choice = input("Choice [1-3]: ").strip()
    priority_map = {"1": "Low", "2": "Medium", "3": "High"}
    priority = priority_map.get(choice, "Medium")

    new_id = (max([t["id"] for t in tasks], default=0)) + 1
    new_task = {
        "id": new_id,
        "title": title,
        "priority": priority,
        "completed": False
    }

    tasks.append(new_task)
    save_tasks(tasks)
    print(f"[✓] Task #{new_id} added successfully.")

def mark_completed(tasks):
    """Mark an existing task as completed."""
    list_tasks(tasks)
    if not tasks:
        return

    try:
        task_id = int(input("\\nEnter Task ID to mark completed: ").strip())
        for task in tasks:
            if task["id"] == task_id:
                task["completed"] = True
                save_tasks(tasks)
                print(f"[✓] Task #{task_id} marked as completed!")
                return
        print(f"[!] Task ID {task_id} not found.")
    except ValueError:
        print("[!] Please enter a valid numerical ID.")

def delete_task(tasks):
    """Delete a task by ID."""
    list_tasks(tasks)
    if not tasks:
        return

    try:
        task_id = int(input("\\nEnter Task ID to delete: ").strip())
        for i, task in enumerate(tasks):
            if task["id"] == task_id:
                deleted = tasks.pop(i)
                save_tasks(tasks)
                print(f"[✓] Deleted task: '{deleted['title']}'")
                return
        print(f"[!] Task ID {task_id} not found.")
    except ValueError:
        print("[!] Please enter a valid numerical ID.")

def main_menu():
    """Main CLI interaction loop."""
    tasks = load_tasks()

    while True:
        print("\\n=== Python CLI To-Do List ===")
        print("1. View Tasks")
        print("2. Add New Task")
        print("3. Mark Task as Completed")
        print("4. Delete Task")
        print("5. Exit")

        choice = input("\\nChoose an option [1-5]: ").strip()

        if choice == "1":
            list_tasks(tasks)
        elif choice == "2":
            add_task(tasks)
        elif choice == "3":
            mark_completed(tasks)
        elif choice == "4":
            delete_task(tasks)
        elif choice == "5":
            print("\\nThank you for using the CLI To-Do List. Happy coding!")
            break
        else:
            print("[!] Invalid option. Please select 1 through 5.")

if __name__ == "__main__":
    try:
        main_menu()
    except KeyboardInterrupt:
        print("\\n\\nSession closed by user.")
        sys.exit(0)`,

    "password-generator": `# =====================================================================
# Project: Password Generator (Command-Line Tool)
# Type: CLI | Level: Beginner | Language: Python 3 (secrets module)
# Note: Sample Demonstration Code
# =====================================================================

import secrets
import string
import sys

def check_password_strength(password):
    """Evaluate password strength based on length and character variance."""
    length = len(password)
    has_upper = any(c.isupper() for c in password)
    has_lower = any(c.islower() for c in password)
    has_digit = any(c.isdigit() for c in password)
    has_special = any(c in string.punctuation for c in password)

    score = 0
    if length >= 12: score += 2
    elif length >= 8: score += 1

    if has_upper: score += 1
    if has_lower: score += 1
    if has_digit: score += 1
    if has_special: score += 1

    if score >= 5: return "Strong (Excellent entropy)"
    if score >= 4: return "Moderate (Acceptable)"
    return "Weak (Consider increasing length and variety)"

def copy_to_clipboard(text):
    """Attempt cross-platform clipboard copy without extra external packages."""
    try:
        # Fallback using tkinter built-in clipboard helper
        import tkinter as tk
        root = tk.Tk()
        root.withdraw()
        root.clipboard_clear()
        root.clipboard_append(text)
        root.update()
        root.destroy()
        return True
    except Exception:
        return False

def generate_custom_password(length=14, use_upper=True, use_lower=True, use_digits=True, use_symbols=True):
    """Generate a cryptographically secure random password."""
    pool = ""
    guaranteed = []

    if use_upper:
        pool += string.ascii_uppercase
        guaranteed.append(secrets.choice(string.ascii_uppercase))
    if use_lower:
        pool += string.ascii_lowercase
        guaranteed.append(secrets.choice(string.ascii_lowercase))
    if use_digits:
        pool += string.digits
        guaranteed.append(secrets.choice(string.digits))
    if use_symbols:
        symbols = "!@#$%^&*()-_=+[]{}|;:,.<>?"
        pool += symbols
        guaranteed.append(secrets.choice(symbols))

    if not pool:
        print("[!] Error: At least one character type must be selected.")
        return None

    if length < len(guaranteed):
        length = len(guaranteed)

    # Fill remaining characters securely
    remaining_length = length - len(guaranteed)
    password_list = guaranteed + [secrets.choice(pool) for _ in range(remaining_length)]

    # Cryptographically shuffle character order
    system_rng = secrets.SystemRandom()
    system_rng.shuffle(password_list)

    return "".join(password_list)

def main():
    print("=" * 48)
    print("    Python Secure CLI Password Generator")
    print("=" * 48)

    # Password Length
    while True:
        try:
            raw_len = input("\\nEnter desired password length [8-64, default 14]: ").strip()
            length = 14 if raw_len == "" else int(raw_len)
            if 8 <= length <= 64:
                break
            print("[!] Length must be between 8 and 64 characters.")
        except ValueError:
            print("[!] Please enter a valid number.")

    # Character Sets Selection
    print("\\nSelect Character Options (y/n, press enter for Yes):")
    inc_upper = input("Include Uppercase letters (A-Z)? [Y/n]: ").strip().lower() != "n"
    inc_lower = input("Include Lowercase letters (a-z)? [Y/n]: ").strip().lower() != "n"
    inc_digits = input("Include Digits (0-9)? [Y/n]: ").strip().lower() != "n"
    inc_symbols = input("Include Symbols (!@#$)? [Y/n]: ").strip().lower() != "n"

    pwd = generate_custom_password(length, inc_upper, inc_lower, inc_digits, inc_symbols)
    if not pwd:
        return

    strength = check_password_strength(pwd)

    print("\\n" + "-" * 48)
    print(f"Generated Password: {pwd}")
    print(f"Strength Rating   : {strength}")
    print("-" * 48)

    # Optional Clipboard Copy
    copy_choice = input("\\nCopy password to clipboard? [Y/n]: ").strip().lower()
    if copy_choice != "n":
        if copy_to_clipboard(pwd):
            print("[✓] Password copied to clipboard successfully!")
        else:
            print("[i] Clipboard copy not supported in current terminal environment.")

if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\\n\\nCancelled by user.")
        sys.exit(0)`
  };

  const projectTitles = {
    "todo-list": "To-Do List — Python CLI Tool",
    "password-generator": "Password Generator — Python CLI Tool"
  };

  const codeModalBackdrop = document.getElementById("codeModalBackdrop");
  const modalProjectTitle = document.getElementById("modalProjectTitle");
  const modalCodeContent = document.getElementById("modalCodeContent");
  const modalCloseBtn = document.getElementById("modalCloseBtn");
  const modalCopyBtn = document.getElementById("modalCopyBtn");
  const viewCodeBtns = document.querySelectorAll(".btn-view-code");

  let lastActiveElement = null;
  let currentModalProjectId = null;

  function openCodeModal(projectId, triggerBtn) {
    if (!codeModalBackdrop || !sampleProjectsCode[projectId]) return;

    lastActiveElement = triggerBtn || document.activeElement;
    currentModalProjectId = projectId;

    if (modalProjectTitle) {
      modalProjectTitle.textContent = projectTitles[projectId] || "Sample Demonstration Code";
    }

    if (modalCodeContent) {
      modalCodeContent.textContent = sampleProjectsCode[projectId];
    }

    codeModalBackdrop.classList.add("open");
    codeModalBackdrop.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden"; // Prevent background scroll

    // Set focus to close button for accessibility
    if (modalCloseBtn) {
      modalCloseBtn.focus();
    }
  }

  function closeCodeModal() {
    if (!codeModalBackdrop) return;

    codeModalBackdrop.classList.remove("open");
    codeModalBackdrop.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";

    if (modalCopyBtn) {
      modalCopyBtn.innerHTML = `
        <svg class="btn-icon" viewBox="0 0 24 24"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
        <span>Copy Code</span>
      `;
    }

    // Restore focus to last active element
    if (lastActiveElement && typeof lastActiveElement.focus === "function") {
      lastActiveElement.focus();
    }
  }

  // Bind View Code buttons
  viewCodeBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const projectId = btn.getAttribute("data-project");
      openCodeModal(projectId, btn);
    });
  });

  // Close button click
  if (modalCloseBtn) {
    modalCloseBtn.addEventListener("click", closeCodeModal);
  }

  // Close on backdrop click (outside modal content)
  if (codeModalBackdrop) {
    codeModalBackdrop.addEventListener("click", (e) => {
      if (e.target === codeModalBackdrop) {
        closeCodeModal();
      }
    });
  }

  // Keyboard navigation: Escape key to close modal & Tab loop
  document.addEventListener("keydown", (e) => {
    if (!codeModalBackdrop || !codeModalBackdrop.classList.contains("open")) return;

    if (e.key === "Escape") {
      closeCodeModal();
      return;
    }

    // Trap focus inside modal
    if (e.key === "Tab") {
      const focusableElements = codeModalBackdrop.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
      if (focusableElements.length === 0) return;

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];

      if (e.shiftKey) {
        if (document.activeElement === firstElement) {
          lastElement.focus();
          e.preventDefault();
        }
      } else {
        if (document.activeElement === lastElement) {
          firstElement.focus();
          e.preventDefault();
        }
      }
    }
  });

  // Copy Code Button handler with fallback
  if (modalCopyBtn) {
    modalCopyBtn.addEventListener("click", () => {
      if (!currentModalProjectId || !sampleProjectsCode[currentModalProjectId]) return;

      const codeToCopy = sampleProjectsCode[currentModalProjectId];

      function indicateSuccess() {
        modalCopyBtn.innerHTML = `
          <svg class="btn-icon" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"></polyline></svg>
          <span>Copied!</span>
        `;
        setTimeout(() => {
          modalCopyBtn.innerHTML = `
            <svg class="btn-icon" viewBox="0 0 24 24"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
            <span>Copy Code</span>
          `;
        }, 2200);
      }

      function fallbackCopyText(text) {
        const textarea = document.createElement("textarea");
        textarea.value = text;
        textarea.style.position = "fixed";
        textarea.style.top = "-9999px";
        textarea.style.left = "-9999px";
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        try {
          const successful = document.execCommand("copy");
          if (successful) {
            indicateSuccess();
          } else {
            alert("Unable to copy code automatically. Please select the text and use Ctrl+C / Cmd+C.");
          }
        } catch (err) {
          alert("Unable to copy code automatically. Please select the text and use Ctrl+C / Cmd+C.");
        }
        document.body.removeChild(textarea);
      }

      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(codeToCopy)
          .then(indicateSuccess)
          .catch(() => fallbackCopyText(codeToCopy));
      } else {
        fallbackCopyText(codeToCopy);
      }
    });
  }

  // ==========================================================================
  // 6. Stats Section Viewport Animation
  // ==========================================================================
  const statCards = document.querySelectorAll(".stat-card");
  if (statCards.length > 0) {
    const statsObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry, idx) => {
        if (entry.isIntersecting) {
          // Stagger card reveal animations
          setTimeout(() => {
            entry.target.classList.add("animate-in");
          }, idx * 120);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.2 });

    statCards.forEach((card) => statsObserver.observe(card));
  }

  // ==========================================================================
  // 7. Contact Form Client-Side Validation & Honest Feedback
  // ==========================================================================
  const contactForm = document.getElementById("portfolioContactForm");
  const formFeedbackNotice = document.getElementById("formFeedbackNotice");
  const emailClientBtn = document.getElementById("emailClientBtn");

  if (contactForm) {
    const nameInput = document.getElementById("formName");
    const emailInput = document.getElementById("formEmail");
    const subjectInput = document.getElementById("formSubject");
    const messageInput = document.getElementById("formMessage");

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    function validateField(input, condition, errorMsgId, message) {
      const errorMsgEl = document.getElementById(errorMsgId);
      if (!condition) {
        input.classList.add("input-error");
        if (errorMsgEl) {
          errorMsgEl.textContent = message;
          errorMsgEl.classList.add("visible");
        }
        return false;
      } else {
        input.classList.remove("input-error");
        if (errorMsgEl) {
          errorMsgEl.textContent = "";
          errorMsgEl.classList.remove("visible");
        }
        return true;
      }
    }

    // Live validation on blur
    if (nameInput) {
      nameInput.addEventListener("blur", () => {
        validateField(nameInput, nameInput.value.trim().length >= 2, "nameError", "Please enter at least 2 characters.");
      });
    }

    if (emailInput) {
      emailInput.addEventListener("blur", () => {
        validateField(emailInput, emailRegex.test(emailInput.value.trim()), "emailError", "Please enter a valid email address.");
      });
    }

    if (subjectInput) {
      subjectInput.addEventListener("blur", () => {
        validateField(subjectInput, subjectInput.value.trim().length >= 3, "subjectError", "Please enter a subject (at least 3 characters).");
      });
    }

    if (messageInput) {
      messageInput.addEventListener("blur", () => {
        validateField(messageInput, messageInput.value.trim().length >= 10, "messageError", "Message must be at least 10 characters long.");
      });
    }

    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const isNameValid = validateField(nameInput, nameInput.value.trim().length >= 2, "nameError", "Please enter your name (at least 2 characters).");
      const isEmailValid = validateField(emailInput, emailRegex.test(emailInput.value.trim()), "emailError", "Please enter a valid email address.");
      const isSubValid = validateField(subjectInput, subjectInput.value.trim().length >= 3, "subjectError", "Please enter a subject (at least 3 characters).");
      const isMsgValid = validateField(messageInput, messageInput.value.trim().length >= 10, "messageError", "Message must be at least 10 characters long.");

      if (isNameValid && isEmailValid && isSubValid && isMsgValid) {
        // Construct genuine mailto link with encoded form parameters
        const recipient = "bijjamcharan09@gmail.com";
        const subject = encodeURIComponent(`[Portfolio Contact] ${subjectInput.value.trim()} - from ${nameInput.value.trim()}`);
        const body = encodeURIComponent(
          `Hi Charan,\n\n${messageInput.value.trim()}\n\nBest regards,\n${nameInput.value.trim()}\nEmail: ${emailInput.value.trim()}`
        );
        const mailtoUrl = `mailto:${recipient}?subject=${subject}&body=${body}`;

        // Configure direct open button
        if (emailClientBtn) {
          emailClientBtn.setAttribute("href", mailtoUrl);
        }

        // Show honest notice
        if (formFeedbackNotice) {
          formFeedbackNotice.classList.add("visible");
          formFeedbackNotice.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
      }
    });
  }

  // ==========================================================================
  // 8. Back to Top Button
  // ==========================================================================
  const backToTopBtn = document.getElementById("backToTopBtn");
  if (backToTopBtn) {
    window.addEventListener("scroll", () => {
      if (window.scrollY > 350) {
        backToTopBtn.classList.add("visible");
      } else {
        backToTopBtn.classList.remove("visible");
      }
    });

    backToTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
});
