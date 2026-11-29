document.addEventListener("DOMContentLoaded", () => {
  "use strict";

  const root = document.documentElement;
  const header = document.getElementById("siteHeader");
  const themeToggle = document.getElementById("themeToggle");
  const menuToggle = document.getElementById("menuToggle");
  const mobileDrawer = document.getElementById("mobileDrawer");
  const backToTop = document.getElementById("backToTop");
  const scrollProgressBar = document.getElementById("scrollProgressBar");
  const currentYear = document.getElementById("currentYear");
  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  if (currentYear) {
    currentYear.textContent = String(new Date().getFullYear());
  }

  /* ========================================================================
     THEME TOGGLE (DARK / LIGHT)
  ======================================================================== */
  function syncThemeUI(theme) {
    const isLight = theme === "light";
    if (themeToggle) {
      const icon = themeToggle.querySelector("i");
      if (icon) {
        icon.classList.toggle("fa-sun", !isLight);
        icon.classList.toggle("fa-moon", isLight);
      }
      themeToggle.setAttribute(
        "aria-label",
        isLight ? "Switch to dark mode" : "Switch to light mode"
      );
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute("content", isLight ? "#F4F7FC" : "#050A14");
    }
  }

  const initialTheme = root.getAttribute("data-theme") === "light" ? "light" : "dark";
  syncThemeUI(initialTheme);

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const nextTheme = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      root.setAttribute("data-theme", nextTheme);
      syncThemeUI(nextTheme);
      try {
        localStorage.setItem("portfolio-theme", nextTheme);
      } catch (e) {
        // Ignore storage restrictions
      }
    });
  }

  /* ========================================================================
     MOBILE NAVIGATION DRAWER
  ======================================================================== */
  function setMobileMenu(open) {
    if (!mobileDrawer || !menuToggle) return;
    mobileDrawer.classList.toggle("open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute(
      "aria-label",
      open ? "Close navigation menu" : "Open navigation menu"
    );
    const icon = menuToggle.querySelector("i");
    if (icon) {
      icon.classList.toggle("fa-bars", !open);
      icon.classList.toggle("fa-xmark", open);
    }
  }

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener("click", () => {
      setMobileMenu(!mobileDrawer.classList.contains("open"));
    });

    mobileDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMobileMenu(false));
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 1120) {
        setMobileMenu(false);
      }
    });
  }

  /* ========================================================================
     SCROLL TELEMETRY BAR, HEADER, BACK-TO-TOP & SCROLL SPY
  ======================================================================== */
  const desktopNavLinks = Array.from(
    document.querySelectorAll(".nav-desktop .nav-link[href^='#']")
  );
  const trackedSections = desktopNavLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  function updateScrollUI() {
    const y = window.scrollY;
    if (header) {
      header.classList.toggle("scrolled", y > 16);
    }
    if (backToTop) {
      backToTop.classList.toggle("visible", y > 420);
    }
    if (scrollProgressBar) {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const pct = Math.min(100, Math.max(0, (y / maxScroll) * 100));
      scrollProgressBar.style.width = `${pct.toFixed(2)}%`;
    }

    if (trackedSections.length > 0) {
      let currentId = "";
      const offset = 140;
      for (const sec of trackedSections) {
        if (y + offset >= sec.offsetTop) {
          currentId = sec.id;
        }
      }
      desktopNavLinks.forEach((link) => {
        const target = link.getAttribute("href")?.slice(1);
        link.classList.toggle("active", target === currentId);
      });
    }
  }

  window.addEventListener("scroll", updateScrollUI, { passive: true });
  updateScrollUI();

  if (backToTop) {
    backToTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ========================================================================
     INTERACTIVE AEROSPACE FOCUS SWITCHER (HERO)
  ======================================================================== */
  const focusTabs = Array.from(document.querySelectorAll(".focus-tab"));
  const focusTitle = document.getElementById("focusTitle");
  const focusDetail = document.getElementById("focusDetail");
  const focusLink = document.getElementById("focusLink");

  if (focusTabs.length > 0 && focusTitle && focusDetail && focusLink) {
    function activateFocusTab(tab) {
      focusTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle("active", active);
        t.setAttribute("aria-selected", String(active));
      });
      focusTitle.textContent = tab.dataset.focusTitle || "";
      focusDetail.textContent = tab.dataset.focusDetail || "";
      focusLink.setAttribute("href", tab.dataset.focusHref || "#projects");
    }

    focusTabs.forEach((tab, idx) => {
      tab.addEventListener("click", () => activateFocusTab(tab));
      tab.addEventListener("keydown", (event) => {
        if (event.key === "ArrowRight") {
          event.preventDefault();
          const next = focusTabs[(idx + 1) % focusTabs.length];
          next.focus();
          activateFocusTab(next);
        } else if (event.key === "ArrowLeft") {
          event.preventDefault();
          const prev = focusTabs[(idx - 1 + focusTabs.length) % focusTabs.length];
          prev.focus();
          activateFocusTab(prev);
        }
      });
    });
  }

  /* ========================================================================
     CURSOR-TRACKING SPECULAR GLOW & SUBTLE 3D TILT
  ======================================================================== */
  const supportsHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  if (supportsHover) {
    document.querySelectorAll(".card").forEach((card) => {
      card.addEventListener("mousemove", (event) => {
        const rect = card.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        card.style.setProperty("--mouse-x", `${x}px`);
        card.style.setProperty("--mouse-y", `${y}px`);
      });
    });

    if (!reducedMotionQuery.matches) {
      document.querySelectorAll(".tilt-surface").forEach((el) => {
        el.addEventListener("mousemove", (event) => {
          const rect = el.getBoundingClientRect();
          const nx = (event.clientX - rect.left) / rect.width - 0.5;
          const ny = (event.clientY - rect.top) / rect.height - 0.5;
          el.style.transform = `perspective(900px) rotateX(${(-ny * 4.5).toFixed(2)}deg) rotateY(${(nx * 5).toFixed(2)}deg) translateY(-3px)`;
        });
        el.addEventListener("mouseleave", () => {
          el.style.transform = "";
        });
      });
    }
  }

  /* ========================================================================
     REUSABLE FILTERING (PROJECTS & CERTIFICATIONS)
  ======================================================================== */
  function setupFilterGroup(buttonSelector, itemSelector, dataAttr, itemAttr) {
    const buttons = Array.from(document.querySelectorAll(buttonSelector));
    const items = Array.from(document.querySelectorAll(itemSelector));
    if (buttons.length === 0 || items.length === 0) return;

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const selected = btn.dataset[dataAttr];
        buttons.forEach((b) => b.classList.toggle("active", b === btn));

        items.forEach((item) => {
          const category = item.dataset[itemAttr];
          const match = selected === "all" || category === selected;
          item.classList.toggle("is-hidden", !match);
          if (match) {
            item.classList.add("is-visible");
          }
        });
      });
    });
  }

  setupFilterGroup("[data-project-filter]", ".project-card", "projectFilter", "category");
  setupFilterGroup("[data-cert-filter]", ".cert-card", "certFilter", "certCategory");

  /* ========================================================================
     360° INTERACTIVE STORY EXPLORER
  ======================================================================== */
  const storyPills = Array.from(document.querySelectorAll("[data-story-index]"));
  const storyPanels = Array.from(document.querySelectorAll("[data-story-panel]"));
  const storyPrev = document.getElementById("storyPrev");
  const storyNext = document.getElementById("storyNext");
  const storyCounter = document.getElementById("storyCounter");

  if (storyPills.length > 0 && storyPanels.length > 0) {
    let activeStory = 0;

    function setStoryAngle(index) {
      const total = storyPanels.length;
      activeStory = ((index % total) + total) % total;

      storyPills.forEach((pill) => {
        const idx = Number.parseInt(pill.dataset.storyIndex || "0", 10);
        const active = idx === activeStory;
        pill.classList.toggle("active", active);
        pill.setAttribute("aria-selected", String(active));
      });

      storyPanels.forEach((panel) => {
        const idx = Number.parseInt(panel.dataset.storyPanel || "0", 10);
        panel.classList.toggle("active", idx === activeStory);
      });

      if (storyCounter) {
        const cur = String(activeStory + 1).padStart(2, "0");
        const max = String(total).padStart(2, "0");
        storyCounter.textContent = `ANGLE ${cur} OF ${max}`;
      }
    }

    storyPills.forEach((pill, i) => {
      pill.addEventListener("click", () => {
        const idx = Number.parseInt(pill.dataset.storyIndex || "0", 10);
        setStoryAngle(idx);
      });
      pill.addEventListener("keydown", (event) => {
        if (event.key === "ArrowRight") {
          event.preventDefault();
          const next = storyPills[(i + 1) % storyPills.length];
          next.focus();
          setStoryAngle(i + 1);
        } else if (event.key === "ArrowLeft") {
          event.preventDefault();
          const prev = storyPills[(i - 1 + storyPills.length) % storyPills.length];
          prev.focus();
          setStoryAngle(i - 1);
        }
      });
    });

    storyPrev?.addEventListener("click", () => setStoryAngle(activeStory - 1));
    storyNext?.addEventListener("click", () => setStoryAngle(activeStory + 1));
  }

  /* ========================================================================
     INTERACTIVE INTERNATIONAL TRAJECTORY SELECTOR
  ======================================================================== */
  const journeyNodes = Array.from(document.querySelectorAll(".journey-node"));
  const journeyTargets = Array.from(document.querySelectorAll("#experience .timeline-item"));

  if (journeyNodes.length > 0) {
    journeyNodes.forEach((node) => {
      node.addEventListener("click", () => {
        const targetId = node.dataset.journeyTarget;
        journeyNodes.forEach((n) => n.classList.toggle("active", n === node));
        journeyTargets.forEach((item) => {
          item.classList.toggle("is-highlighted", item.id === targetId);
        });
        const targetEl = targetId ? document.getElementById(targetId) : null;
        targetEl?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });
    });
  }

  /* ========================================================================
     INTERACTIVE SOFTWARE TOOL INSPECTOR
  ======================================================================== */
  const toolTiles = Array.from(document.querySelectorAll(".logo-tile.is-clickable"));
  const skillUsageTitle = document.getElementById("skillUsageTitle");
  const skillUsageText = document.getElementById("skillUsageText");
  const skillUsageLink = document.getElementById("skillUsageLink");

  if (toolTiles.length > 0 && skillUsageTitle && skillUsageText && skillUsageLink) {
    toolTiles.forEach((tile) => {
      tile.addEventListener("click", () => {
        toolTiles.forEach((t) => t.classList.toggle("active", t === tile));
        skillUsageTitle.textContent = tile.dataset.toolName || "";
        skillUsageText.textContent = tile.dataset.toolUsage || "";
        skillUsageLink.setAttribute("href", tile.dataset.toolHref || "#projects");
      });
    });
  }

  /* ========================================================================
     PROJECT QUICK-BRIEFING INTERACTIVE MODAL
  ======================================================================== */
  const projectModal = document.getElementById("projectModal");
  const projectModalTitle = document.getElementById("projectModalTitle");
  const projectModalPeriod = document.getElementById("projectModalPeriod");
  const projectModalObjective = document.getElementById("projectModalObjective");
  const projectModalContribution = document.getElementById("projectModalContribution");
  const projectModalTools = document.getElementById("projectModalTools");
  const projectModalMediaGrid = document.getElementById("projectModalMediaGrid");
  const projectModalFullLink = document.getElementById("projectModalFullLink");
  const projectModalClose = document.getElementById("projectModalClose");
  const previewTabBtns = Array.from(document.querySelectorAll("[data-preview-tab]"));
  const previewPanels = Array.from(document.querySelectorAll("[data-preview-panel]"));
  let lastProjectTrigger = null;

  function setPreviewTab(name) {
    previewTabBtns.forEach((btn) => {
      const active = btn.dataset.previewTab === name;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", String(active));
    });
    previewPanels.forEach((panel) => {
      panel.classList.toggle("active", panel.dataset.previewPanel === name);
    });
  }

  function closeProjectModal() {
    if (!projectModal) return;
    projectModal.classList.remove("open");
    projectModal.setAttribute("aria-hidden", "true");
    if (lastProjectTrigger) {
      lastProjectTrigger.focus();
      lastProjectTrigger = null;
    }
  }

  if (projectModal && projectModalTitle) {
    previewTabBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        setPreviewTab(btn.dataset.previewTab || "overview");
      });
    });

    document.querySelectorAll(".project-preview-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        lastProjectTrigger = btn;
        projectModalTitle.textContent = btn.dataset.previewTitle || "Project Briefing";
        if (projectModalPeriod) projectModalPeriod.textContent = btn.dataset.previewPeriod || "";
        if (projectModalObjective) projectModalObjective.textContent = btn.dataset.previewObjective || "";
        if (projectModalContribution) projectModalContribution.textContent = btn.dataset.previewContribution || "";
        if (projectModalTools) projectModalTools.textContent = btn.dataset.previewTools || "";
        if (projectModalFullLink) projectModalFullLink.setAttribute("href", btn.dataset.previewHref || "#projects");

        if (projectModalMediaGrid) {
          projectModalMediaGrid.textContent = "";
          const slots = (btn.dataset.previewMedia || "").split("|").map((s) => s.trim()).filter(Boolean);
          slots.forEach((slotText) => {
            const box = document.createElement("div");
            box.className = "media-slot";
            const icon = document.createElement("i");
            icon.className = "fas fa-image";
            icon.setAttribute("aria-hidden", "true");
            const title = document.createElement("span");
            title.className = "media-slot-title";
            title.textContent = slotText;
            const hint = document.createElement("span");
            hint.className = "media-slot-hint";
            hint.textContent = "[PLACEHOLDER: Image ready to upload in full case study]";
            box.append(icon, title, hint);
            projectModalMediaGrid.appendChild(box);
          });
        }

        setPreviewTab("overview");
        projectModal.classList.add("open");
        projectModal.setAttribute("aria-hidden", "false");
        projectModalClose?.focus();
      });
    });

    projectModalClose?.addEventListener("click", closeProjectModal);
    projectModal.addEventListener("click", (event) => {
      if (event.target === projectModal) {
        closeProjectModal();
      }
    });

    document.querySelectorAll(".project-card .project-schematic").forEach((schematic) => {
      schematic.style.cursor = "pointer";
      schematic.addEventListener("click", () => {
        const previewBtn = schematic.closest(".project-card")?.querySelector(".project-preview-btn");
        previewBtn?.click();
      });
    });
  }

  /* ========================================================================
     CERTIFICATE LIGHTBOX MODAL
  ======================================================================== */
  const certModal = document.getElementById("certModal");
  const certModalImg = document.getElementById("certModalImg");
  const certModalTitle = document.getElementById("certModalTitle");
  const certModalCaption = document.getElementById("certModalCaption");
  const certModalClose = document.getElementById("certModalClose");
  let lastModalTrigger = null;

  function closeCertModal() {
    if (!certModal) return;
    certModal.classList.remove("open");
    certModal.setAttribute("aria-hidden", "true");
    if (certModalImg) certModalImg.removeAttribute("src");
    if (lastModalTrigger) {
      lastModalTrigger.focus();
      lastModalTrigger = null;
    }
  }

  if (certModal && certModalImg && certModalTitle && certModalCaption) {
    document.querySelectorAll("[data-modal-img]").forEach((trigger) => {
      trigger.addEventListener("click", () => {
        lastModalTrigger = trigger;
        certModalImg.src = trigger.dataset.modalImg || "";
        certModalImg.alt = trigger.dataset.modalTitle || "Certificate preview";
        certModalTitle.textContent = trigger.dataset.modalTitle || "Credential";
        certModalCaption.textContent = trigger.dataset.modalCaption || "";
        certModal.classList.add("open");
        certModal.setAttribute("aria-hidden", "false");
        certModalClose?.focus();
      });
    });

    certModalClose?.addEventListener("click", closeCertModal);

    certModal.addEventListener("click", (event) => {
      if (event.target === certModal) {
        closeCertModal();
      }
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (certModal?.classList.contains("open")) {
        closeCertModal();
      }
      if (projectModal?.classList.contains("open")) {
        closeProjectModal();
      }
      if (mobileDrawer?.classList.contains("open")) {
        setMobileMenu(false);
        menuToggle?.focus();
      }
    }
  });

  /* ========================================================================
     COPY TO CLIPBOARD
  ======================================================================== */
  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const value = btn.dataset.copy;
      if (!value) return;
      const originalText = btn.textContent;
      try {
        await navigator.clipboard.writeText(value);
        btn.textContent = "Copied";
      } catch (e) {
        btn.textContent = value;
      }
      window.setTimeout(() => {
        btn.textContent = originalText;
      }, 1800);
    });
  });

  /* ========================================================================
     STAGGERED SCROLL REVEAL
  ======================================================================== */
  const revealItems = Array.from(document.querySelectorAll(".reveal"));

  if (reducedMotionQuery.matches || !("IntersectionObserver" in window)) {
    revealItems.forEach((el) => el.classList.add("is-visible"));
  } else {
    revealItems.forEach((el, index) => {
      el.style.transitionDelay = `${(index % 4) * 55}ms`;
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -36px 0px" }
    );

    revealItems.forEach((el) => observer.observe(el));
  }

  /* ========================================================================
     INTERACTIVE DEEP-SPACE STARFIELD & STAR-TRACKER CONSTELLATIONS
  ======================================================================== */
  const canvas = document.getElementById("starfieldCanvas");
  const ctx = canvas?.getContext("2d");

  if (canvas && ctx) {
    let stars = [];
    let width = 0;
    let height = 0;
    let animId = null;
    let pointerX = -9999;
    let pointerY = -9999;
    let parallaxX = 0;
    let parallaxY = 0;

    function buildStars() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const density = width < 768 ? 11500 : 7500;
      const count = Math.min(185, Math.max(45, Math.floor((width * height) / density)));

      stars = Array.from({ length: count }, () => {
        const depth = Math.random() * 0.85 + 0.15;
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          depth,
          radius: depth * 1.45 + 0.35,
          alpha: Math.random() * 0.65 + 0.25,
          twinkleSpeed: Math.random() * 0.015 + 0.004,
          twinkleDir: Math.random() > 0.5 ? 1 : -1,
          driftY: depth * 0.22 + 0.05,
          hue: Math.random() > 0.35 ? "142, 200, 255" : "226, 238, 255"
        };
      });
    }

    function drawStarfield() {
      ctx.clearRect(0, 0, width, height);
      const isLight = root.getAttribute("data-theme") === "light";
      const scrollOffset = (window.scrollY || 0) * 0.06;
      const motionAllowed = !reducedMotionQuery.matches;

      const projected = [];

      for (const s of stars) {
        if (motionAllowed) {
          s.y += s.driftY;
          if (s.y > height + 8) {
            s.y = -8;
            s.x = Math.random() * width;
          }
          s.alpha += s.twinkleSpeed * s.twinkleDir;
          if (s.alpha >= 0.92) {
            s.alpha = 0.92;
            s.twinkleDir = -1;
          } else if (s.alpha <= 0.18) {
            s.alpha = 0.18;
            s.twinkleDir = 1;
          }
        }

        const px = ((s.x + parallaxX * s.depth * 18) % width + width) % width;
        const py = ((s.y - scrollOffset * s.depth + parallaxY * s.depth * 14) % height + height) % height;

        const opacity = isLight ? s.alpha * 0.28 : s.alpha;
        ctx.beginPath();
        ctx.fillStyle = isLight
          ? `rgba(29, 95, 214, ${opacity})`
          : `rgba(${s.hue}, ${opacity})`;
        ctx.arc(px, py, s.radius, 0, Math.PI * 2);
        ctx.fill();

        if (s.radius > 1.15) {
          projected.push({ x: px, y: py });
        }
      }

      // Subtle star-tracker constellation links near pointer
      if (pointerX > 0 && pointerY > 0 && supportsHover) {
        const radiusSq = 170 * 170;
        const near = projected.filter((p) => {
          const dx = p.x - pointerX;
          const dy = p.y - pointerY;
          return dx * dx + dy * dy < radiusSq;
        });

        for (let i = 0; i < near.length; i += 1) {
          const p1 = near[i];
          const dCursor = Math.hypot(p1.x - pointerX, p1.y - pointerY);
          const lineAlpha = Math.max(0, (1 - dCursor / 170) * (isLight ? 0.18 : 0.34));
          ctx.beginPath();
          ctx.strokeStyle = isLight
            ? `rgba(29, 95, 214, ${lineAlpha})`
            : `rgba(78, 168, 255, ${lineAlpha})`;
          ctx.lineWidth = 0.8;
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(pointerX, pointerY);
          ctx.stroke();

          for (let j = i + 1; j < near.length; j += 1) {
            const p2 = near[j];
            const dist = Math.hypot(p1.x - p2.x, p1.y - p2.y);
            if (dist < 110) {
              ctx.beginPath();
              ctx.strokeStyle = isLight
                ? `rgba(29, 95, 214, ${lineAlpha * 0.7})`
                : `rgba(142, 200, 255, ${lineAlpha * 0.7})`;
              ctx.lineWidth = 0.6;
              ctx.moveTo(p1.x, p1.y);
              ctx.lineTo(p2.x, p2.y);
              ctx.stroke();
            }
          }
        }
      }

      if (motionAllowed) {
        animId = window.requestAnimationFrame(drawStarfield);
      }
    }

    function startStars() {
      if (animId) window.cancelAnimationFrame(animId);
      if (reducedMotionQuery.matches) {
        drawStarfield();
      } else {
        animId = window.requestAnimationFrame(drawStarfield);
      }
    }

    window.addEventListener("mousemove", (event) => {
      pointerX = event.clientX;
      pointerY = event.clientY;
      parallaxX = event.clientX / Math.max(1, width) - 0.5;
      parallaxY = event.clientY / Math.max(1, height) - 0.5;
    }, { passive: true });

    window.addEventListener("mouseleave", () => {
      pointerX = -9999;
      pointerY = -9999;
    });

    window.addEventListener("resize", () => {
      buildStars();
      startStars();
    });

    document.addEventListener("visibilitychange", () => {
      if (document.hidden && animId) {
        window.cancelAnimationFrame(animId);
        animId = null;
      } else if (!document.hidden) {
        startStars();
      }
    });

    buildStars();
    startStars();
  }
});
