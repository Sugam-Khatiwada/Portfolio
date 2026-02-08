(() => {
  const GITHUB_USERNAME = "Sugam-Khatiwada";
  const CONTACT_EMAIL = "sugamkhatiwada3@gmail.com";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const state = {
    theme: "dark",
    menuOpen: false,
    activeSectionId: "home",
    projects: [],
  };

  function clamp(n, min, max) {
    return Math.max(min, Math.min(max, n));
  }

  function formatCompact(n) {
    const num = Number(n || 0);
    if (num < 1000) return String(num);
    if (num < 1000000) return `${Math.round(num / 100) / 10}k`;
    return `${Math.round(num / 100000) / 10}m`;
  }

  function setTheme(theme) {
    state.theme = theme === "light" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", state.theme);

    const themeToggle = $("#themeToggle");
    if (themeToggle) {
      const isLight = state.theme === "light";
      themeToggle.setAttribute("aria-pressed", String(isLight));
      themeToggle.setAttribute("title", isLight ? "Switch to dark" : "Switch to light");
    }

    try {
      localStorage.setItem("theme", state.theme);
    } catch {
      // ignore
    }
  }

  function initTheme() {
    let preferred = "dark";
    try {
      const stored = localStorage.getItem("theme");
      if (stored === "light" || stored === "dark") preferred = stored;
    } catch {
      // ignore
    }

    if (preferred === "dark") {
      const prefersLight = window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches;
      preferred = prefersLight ? "light" : "dark";
    }

    setTheme(preferred);

    const btn = $("#themeToggle");
    btn?.addEventListener("click", () => {
      setTheme(state.theme === "dark" ? "light" : "dark");
    });
  }

  function setMenu(open) {
    state.menuOpen = Boolean(open);
    const menu = $("#mobileNav");
    const toggle = $("#menuToggle");
    if (!menu || !toggle) return;

    document.body.setAttribute("data-menu-open", state.menuOpen ? "true" : "false");
    menu.setAttribute("data-open", state.menuOpen ? "true" : "false");
    menu.setAttribute("aria-hidden", state.menuOpen ? "false" : "true");
    toggle.setAttribute("aria-expanded", String(state.menuOpen));

    const icon = toggle.querySelector(".icon");
    if (icon) {
      icon.setAttribute("data-icon", state.menuOpen ? "close" : "menu");
    }

    if (!state.menuOpen) {
      toggle.focus();
    }
  }

  function initMobileMenu() {
    const toggle = $("#menuToggle");
    if (!toggle) return;

    toggle.addEventListener("click", () => {
      setMenu(!state.menuOpen);
    });

    $$("#mobileNav a").forEach((a) => {
      a.addEventListener("click", () => setMenu(false));
    });

    document.addEventListener("click", (e) => {
      if (!state.menuOpen) return;
      const menu = $("#mobileNav");
      const toggle = $("#menuToggle");
      if (!menu || !toggle) return;

      const target = e.target;
      if (!(target instanceof Node)) return;

      const clickedInside = menu.contains(target) || toggle.contains(target);
      if (!clickedInside) setMenu(false);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && state.menuOpen) setMenu(false);
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth >= 920 && state.menuOpen) setMenu(false);
    });
  }

  function initHeaderElevate() {
    const header = $(".header");
    if (!header) return;

    const onScroll = () => {
      header.setAttribute("data-elevated", String(window.scrollY > 8));
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  function initSmoothScroll() {
    const links = $$('a[href^="#"]');

    links.forEach((a) => {
      a.addEventListener("click", (e) => {
        const href = a.getAttribute("href") || "";
        if (!href.startsWith("#") || href.length < 2) return;

        const target = $(href);
        if (!target) return;

        e.preventDefault();
        target.scrollIntoView({ behavior: "smooth", block: "start" });
        history.pushState(null, "", href);
      });
    });
  }

  function initActiveSection() {
    const ids = ["home", "about", "projects", "github", "skills", "experience", "contact"];
    const sections = ids.map((id) => $("#" + id)).filter(Boolean);

    const setActive = (id) => {
      state.activeSectionId = id;
      $$(".navLinks a, #mobileNav a").forEach((a) => {
        const href = a.getAttribute("href") || "";
        const isActive = href === "#" + id;
        a.setAttribute("aria-current", isActive ? "true" : "false");
      });
    };

    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => (b.intersectionRatio || 0) - (a.intersectionRatio || 0));

        const top = visible[0];
        if (top?.target?.id) setActive(top.target.id);
      },
      { root: null, threshold: [0.18, 0.3, 0.45, 0.6] }
    );

    sections.forEach((s) => obs.observe(s));
    setActive(state.activeSectionId);
  }

  function initReveal() {
    const els = $$('[data-reveal]');
    if (els.length === 0) return;

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.classList.add("is-visible");
          obs.unobserve(e.target);
        });
      },
      { threshold: 0.12 }
    );

    els.forEach((el) => obs.observe(el));
  }

  function initSkills() {
    const skills = $$(".skill");
    if (skills.length === 0) return;

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;

          const skill = e.target;
          const pct = clamp(Number(skill.getAttribute("data-skill") || 0), 0, 100);
          const fill = $(".fill", skill);
          const out = $(".pct", skill);

          if (fill) fill.style.width = pct + "%";
          if (out) out.textContent = pct + "%";

          obs.unobserve(skill);
        });
      },
      { threshold: 0.35 }
    );

    skills.forEach((s) => obs.observe(s));
  }

  function buildProjects() {
    const siteShot = (url) => `https://s.wordpress.com/mshots/v1/${encodeURIComponent(url)}?w=900`;

    return [
      {
        id: "baddies-weather-station",
        title: "Baddies Weather Station",
        subtitle: "Live weather web app",
        badge: "Featured",
        tags: ["Web App", "UI"],
        desc:
          "A weather-focused web experience with a clean interface and fast interactions.",
        media: {
          type: "image",
          src: siteShot("https://baddiesweatherstation.vercel.app/"),
          alt: "Baddies Weather Station preview",
          label: "Weather",
        },
        links: {
          live: "https://baddiesweatherstation.vercel.app/",
          code: "",
        },
        highlights: ["Live deployment", "Responsive layout", "Fast UX"],
      },
      {
        id: "bookhub-library",
        title: "BookHub Library",
        subtitle: "Book/library web experience",
        badge: "Featured",
        tags: ["Web App", "Frontend"],
        desc:
          "A library-style project focused on browsing and presenting content with a clean layout.",
        media: {
          type: "image",
          src: siteShot("https://bookhublibrary.vercel.app/"),
          alt: "BookHub Library preview",
          label: "Library",
        },
        links: {
          live: "https://bookhublibrary.vercel.app/",
          code: "",
        },
        highlights: ["Live deployment", "Clean UI", "Mobile-friendly"],
      },
      {
        id: "personal-site",
        title: "Personal Website",
        subtitle: "Portfolio and presence",
        badge: "Featured",
        tags: ["Portfolio", "Brand"],
        desc:
          "My personal site — projects, info, and a simple way to connect.",
        media: {
          type: "image",
          src: "https://i.ibb.co/yN9kLXh/ddjk36s-36e736ed-a3f5-4ead-bc5a-2055ad79d8a7.gif",
          alt: "Personal website banner",
          label: "Website",
        },
        links: {
          live: "https://sugamkhatiwada.com.np/",
          code: "",
        },
        highlights: ["Live deployment", "Responsive", "Simple navigation"],
      },
    ];
  }

  function renderProjects() {
    state.projects = buildProjects();
    const grid = $("#projectsGrid");
    if (!grid) return;

    grid.innerHTML = state.projects
      .map((p) => {
        const tags = p.tags.map((t) => `<span class="pill">${escapeHtml(t)}</span>`).join("");
        const isLive = Boolean(p.links?.live);
        const label = escapeHtml(p.media?.label || p.title);

        const media =
          p.media?.type === "image" && p.media?.src
            ? `<img src="${escapeAttr(p.media.src)}" alt="${escapeAttr(p.media.alt || p.title)}" loading="lazy" data-project-shot="true" data-fallback="${escapeAttr(label)}" />`
            : `<div class="mediaPlaceholder" aria-hidden="true"><div class="mediaPlaceholderInner">${label}</div></div>`;

        const liveBtn = isLive
          ? `<a class="btn small primary projectLive" href="${escapeAttr(p.links.live)}" target="_blank" rel="noreferrer" aria-label="Open live site: ${escapeAttr(p.title)}">Live</a>`
          : "";

        return `
          <article class="projectCard" data-live="${isLive ? "true" : "false"}" data-project-id="${escapeAttr(p.id)}" role="button" tabindex="0" aria-label="Open project: ${escapeAttr(p.title)}" data-reveal>
            <div class="projectMedia">${media}</div>
            <div>
              <div class="projectTop">
                <h3>${escapeHtml(p.title)}</h3>
                <div class="projectActions">
                  <span class="badge">${escapeHtml(p.badge)}</span>
                  ${liveBtn}
                </div>
              </div>
              <p class="muted">${escapeHtml(p.subtitle)}</p>
              <div class="pillRow">${tags}</div>
            </div>
          </article>
        `;
      })
      .join("");

    $$('img[data-project-shot="true"]', grid).forEach((img) => {
      img.addEventListener(
        "error",
        () => {
          const label = img.getAttribute("data-fallback") || "Preview";
          const holder = document.createElement("div");
          holder.className = "mediaPlaceholder";
          const inner = document.createElement("div");
          inner.className = "mediaPlaceholderInner";
          inner.textContent = label;
          holder.appendChild(inner);

          const parent = img.parentElement;
          if (parent) {
            parent.innerHTML = "";
            parent.appendChild(holder);
          }
        },
        { once: true }
      );
    });

    const open = (id) => {
      const project = state.projects.find((x) => x.id === id);
      if (project) openProjectModal(project);
    };

    $$(".projectCard", grid).forEach((card) => {
      card.addEventListener("click", () => open(card.getAttribute("data-project-id")));
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open(card.getAttribute("data-project-id"));
        }
      });
    });

    $$(".projectLive", grid).forEach((a) => {
      a.addEventListener("click", (e) => e.stopPropagation());
      a.addEventListener("keydown", (e) => e.stopPropagation());
    });

    // These cards are injected after initial observers are set up
    initReveal();
  }

  function openProjectModal(project) {
    const dialog = $("#projectModal");
    if (!dialog) return;

    const media = $("#modalMedia");
    const title = $("#modalTitle");
    const desc = $("#modalDesc");
    const tech = $("#modalTech");
    const highlights = $("#modalHighlights");
    const live = $("#modalLive");
    const code = $("#modalCode");

    if (title) title.textContent = project.title;
    if (desc) desc.textContent = project.desc;
    if (tech) tech.textContent = project.tags.join(" • ");

    if (highlights) {
      highlights.innerHTML = project.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join("");
    }

    if (live) {
      live.href = project.links.live;
      live.style.display = project.links.live ? "inline-flex" : "none";
    }

    if (code) {
      code.href = project.links.code;
      code.style.display = project.links.code ? "inline-flex" : "none";
    }

    if (media) {
      media.innerHTML = "";
      if (project.media?.type === "image" && project.media?.src) {
        const img = document.createElement("img");
        img.src = project.media.src;
        img.alt = project.media.alt || project.title;
        img.loading = "lazy";
        img.addEventListener(
          "error",
          () => {
            media.innerHTML = "";
            const holder = document.createElement("div");
            holder.className = "mediaPlaceholder";
            const inner = document.createElement("div");
            inner.className = "mediaPlaceholderInner";
            inner.textContent = project.media?.label || project.title;
            holder.appendChild(inner);
            media.appendChild(holder);
          },
          { once: true }
        );
        media.appendChild(img);
      } else {
        const holder = document.createElement("div");
        holder.className = "mediaPlaceholder";
        const inner = document.createElement("div");
        inner.className = "mediaPlaceholderInner";
        inner.textContent = project.media?.label || project.title;
        holder.appendChild(inner);
        media.appendChild(holder);
      }
    }

    const closeBtn = $("#modalClose");
    closeBtn?.addEventListener("click", () => dialog.close(), { once: true });

    dialog.addEventListener(
      "click",
      (e) => {
        const rect = dialog.getBoundingClientRect();
        const inDialog =
          e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom;
        if (!inDialog) dialog.close();
      },
      { once: true }
    );

    if (typeof dialog.showModal === "function") {
      dialog.showModal();
    } else {
      // Basic fallback
      dialog.setAttribute("open", "");
    }

    closeBtn?.focus();
  }

  function escapeHtml(s) {
    return String(s || "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
  }

  function escapeAttr(s) {
    return escapeHtml(s);
  }

  function setText(id, value) {
    const el = $(id);
    if (el) el.textContent = value;
  }

  function setTextMany(ids, value) {
    ids.forEach((id) => setText(id, value));
  }

  function setAvatarMany(ids, url) {
    ids.forEach((id) => {
      const img = $(id);
      if (img && url) img.src = url;
    });
  }

  function renderRepoSkeletons(count = 6) {
    const grid = $("#ghReposGrid");
    if (!grid) return;

    grid.innerHTML = Array.from({ length: count })
      .map(
        () => `
        <article class="repoCard skeleton" aria-hidden="true">
          <div style="height: 16px; width: 70%; border-radius: 10px; border: 1px solid var(--border); background: var(--bg);"></div>
          <div style="height: 12px; width: 95%; border-radius: 10px; border: 1px solid var(--border); background: var(--bg);"></div>
          <div class="repoMeta">
            <span class="metaPill" style="opacity:0.6">Stars</span>
            <span class="metaPill" style="opacity:0.6">Forks</span>
            <span class="metaPill" style="opacity:0.6">Lang</span>
          </div>
        </article>
      `
      )
      .join("");
  }

  function renderRepoError(message) {
    const grid = $("#ghReposGrid");
    if (!grid) return;

    grid.innerHTML = `
      <article class="repoCard" role="status">
        <div class="repoTop">
          <div>
            <div class="repoName">GitHub data unavailable</div>
            <div class="repoDesc">${escapeHtml(message)}</div>
          </div>
          <span class="badge">Offline</span>
        </div>
        <div class="repoMeta">
          <a class="btn small" href="https://github.com/${encodeURIComponent(GITHUB_USERNAME)}" target="_blank" rel="noreferrer">
            <span class="btnIcon" data-icon="github" aria-hidden="true"></span>
            Open GitHub
          </a>
        </div>
      </article>
    `;
  }

  function renderRepos(repos) {
    const grid = $("#ghReposGrid");
    if (!grid) return;

    grid.innerHTML = repos
      .map((r) => {
        const rawLang = r.language ? String(r.language) : "";
        const lang = rawLang ? escapeHtml(rawLang) : "—";

        const rawDesc = r.description ? String(r.description).trim() : "";
        const fallbackDesc = rawLang ? `${rawLang} project repository.` : "Public repository.";
        const safeDesc = rawDesc || fallbackDesc;
        const desc = escapeHtml(safeDesc);

        return `
          <article class="repoCard" data-reveal>
            <div class="repoTop">
              <div>
                <a class="repoName" href="${escapeAttr(r.html_url)}" target="_blank" rel="noreferrer">${escapeHtml(r.name)}</a>
                <div class="repoDesc" title="${escapeAttr(safeDesc)}">${desc}</div>
              </div>
              <span class="badge">${r.private ? "Private" : "Public"}</span>
            </div>
            <div class="repoMeta">
              <span class="metaPill">★ ${escapeHtml(formatCompact(r.stargazers_count))}</span>
              <span class="metaPill">⑂ ${escapeHtml(formatCompact(r.forks_count))}</span>
              <span class="metaPill">${lang}</span>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function seededRandom(seed) {
    let s = seed >>> 0;
    return () => {
      s ^= s << 13;
      s ^= s >>> 17;
      s ^= s << 5;
      return (s >>> 0) / 4294967296;
    };
  }

  function buildContribProxy(starsRecent, reposRecent) {
    const wrap = $("#contrib");
    if (!wrap) return;

    wrap.innerHTML = "";

    const base =
      (Number(starsRecent || 0) + 7 * Number(reposRecent || 0) + GITHUB_USERNAME.length * 31) ^ 0xA5A5A5A5;
    const rand = seededRandom(base);

    const cells = 7 * 20;
    const blankCount = 4;
    const indices = Array.from({ length: cells }, (_, i) => i);

    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      const tmp = indices[i];
      indices[i] = indices[j];
      indices[j] = tmp;
    }

    const blank = new Set(indices.slice(0, blankCount));

    for (let i = 0; i < cells; i++) {
      const level = blank.has(i) ? 0 : rand() < 0.5 ? 2 : 3;
      const cell = document.createElement("div");
      cell.className = "contribCell";
      cell.setAttribute("data-level", String(level));
      cell.title = "Activity (visual proxy)";
      wrap.appendChild(cell);
    }
  }

  async function fetchGitHub() {
    const profileUrl = `https://api.github.com/users/${encodeURIComponent(GITHUB_USERNAME)}`;
    const reposUrl = `https://api.github.com/users/${encodeURIComponent(GITHUB_USERNAME)}/repos?per_page=60&sort=updated`;

    renderRepoSkeletons(6);

    try {
      const [profileRes, reposRes] = await Promise.all([fetch(profileUrl), fetch(reposUrl)]);

      if (!profileRes.ok) throw new Error(`Profile request failed (${profileRes.status})`);
      if (!reposRes.ok) throw new Error(`Repos request failed (${reposRes.status})`);

      const profile = await profileRes.json();
      const repos = await reposRes.json();

      setAvatarMany(["#ghAvatar", "#ghAvatar2"], profile.avatar_url);

      setTextMany(["#ghName", "#ghName2"], profile.name || "GitHub Profile");
      setTextMany(["#ghHandle", "#ghHandle2"], "@" + (profile.login || GITHUB_USERNAME));
      setTextMany(["#ghFollowers", "#ghFollowers2"], formatCompact(profile.followers || 0));
      setTextMany(["#ghRepos", "#ghRepos2"], formatCompact(profile.public_repos || 0));

      const publicRepos = Array.isArray(repos) ? repos.filter((r) => !r.private) : [];
      const sorted = publicRepos
        .slice()
        .sort((a, b) => (b.stargazers_count || 0) - (a.stargazers_count || 0) || (b.forks_count || 0) - (a.forks_count || 0))
        .slice(0, 6);

      const starsRecent = sorted.reduce((sum, r) => sum + (Number(r.stargazers_count) || 0), 0);
      setTextMany(["#ghStars", "#ghStars2"], formatCompact(starsRecent));

      renderRepos(sorted);
      buildContribProxy(starsRecent, profile.public_repos || 0);

      // Reveal newly injected cards
      initReveal();
    } catch (e) {
      setTextMany(["#ghName", "#ghName2"], "GitHub Profile");
      setTextMany(["#ghHandle", "#ghHandle2"], "@" + GITHUB_USERNAME);
      setTextMany(["#ghFollowers", "#ghFollowers2"], "—");
      setTextMany(["#ghRepos", "#ghRepos2"], "—");
      setTextMany(["#ghStars", "#ghStars2"], "—");
      buildContribProxy(0, 0);

      const msg = e instanceof Error ? e.message : "Network error";
      renderRepoError(msg + ". GitHub API can also rate-limit unauthenticated requests.");
    }
  }

  function initContactForm() {
    const form = $("#contactForm");
    if (!form) return;

    const status = $("#contactStatus");

    const setErr = (id, message) => {
      const el = $(id);
      if (el) el.textContent = message;
    };

    const setInvalid = (input, isInvalid) => {
      input.setAttribute("aria-invalid", isInvalid ? "true" : "false");
    };

    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      const name = $("#name");
      const email = $("#email");
      const message = $("#message");

      if (!name || !email || !message) return;

      const nameVal = name.value.trim();
      const emailVal = email.value.trim();
      const msgVal = message.value.trim();

      setErr("#nameError", "");
      setErr("#emailError", "");
      setErr("#messageError", "");
      if (status) status.textContent = "";

      let ok = true;

      if (nameVal.length < 2) {
        ok = false;
        setErr("#nameError", "Please enter your name.");
        setInvalid(name, true);
      } else {
        setInvalid(name, false);
      }

      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal);
      if (!emailOk) {
        ok = false;
        setErr("#emailError", "Please enter a valid email.");
        setInvalid(email, true);
      } else {
        setInvalid(email, false);
      }

      if (msgVal.length < 10) {
        ok = false;
        setErr("#messageError", "Please write at least 10 characters.");
        setInvalid(message, true);
      } else {
        setInvalid(message, false);
      }

      if (!ok) {
        if (status) status.textContent = "Fix the highlighted fields and try again.";
        return;
      }

      const payload = `Name: ${nameVal}\nEmail: ${emailVal}\n\n${msgVal}`;

      const subject = encodeURIComponent(`Portfolio contact from ${nameVal}`);
      const body = encodeURIComponent(payload);

      let copied = false;
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(payload);
          copied = true;
        }
      } catch {
        copied = false;
      }

      const mailto = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;

      // GitHub Pages friendly: open the email app (anchor click tends to be more reliable than navigation assignment)
      try {
        const a = document.createElement("a");
        a.href = mailto;
        a.style.display = "none";
        document.body.appendChild(a);
        a.click();
        a.remove();
      } catch {
        try {
          window.location.assign(mailto);
        } catch {
          // ignore
        }
      }

      if (status) {
        status.textContent = copied
          ? "Opening email… Message copied (backup)."
          : "Opening email… If it doesn’t open, use the Email link.";
      }

      // Clear automatically after submit
      window.setTimeout(() => {
        form.reset();
      }, 900);
    });
  }

  function initParticles() {
    const canvas = $("#particles");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    let w = 0;
    let h = 0;
    let dpr = 1;

    const dots = [];
    const DOTS = 54;

    function resize() {
      dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
      w = Math.floor(window.innerWidth);
      h = Math.floor(window.innerHeight);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      dots.length = 0;
      const rand = seededRandom((w * 31 + h * 17) ^ 0xC0FFEE);
      for (let i = 0; i < DOTS; i++) {
        dots.push({
          x: rand() * w,
          y: rand() * h,
          r: 1 + rand() * 2,
          vx: -0.25 + rand() * 0.5,
          vy: -0.25 + rand() * 0.5,
          a: 0.2 + rand() * 0.35,
          c: rand() < 0.7 ? "accent" : "highlight",
        });
      }
    }

    function getCssVar(name) {
      return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    }

    function step() {
      ctx.clearRect(0, 0, w, h);

      const accent = getCssVar("--accent") || "#FF4D9D";
      const highlight = getCssVar("--highlight") || "#FFC857";
      const border = getCssVar("--border") || "#141826";

      // faint connecting lines
      for (let i = 0; i < dots.length; i++) {
        const a = dots[i];
        for (let j = i + 1; j < dots.length; j++) {
          const b = dots[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist > 140) continue;
          const alpha = (1 - dist / 140) * 0.12;
          ctx.globalAlpha = alpha;
          ctx.strokeStyle = border;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      for (const d of dots) {
        d.x += d.vx;
        d.y += d.vy;
        if (d.x < -20) d.x = w + 20;
        if (d.x > w + 20) d.x = -20;
        if (d.y < -20) d.y = h + 20;
        if (d.y > h + 20) d.y = -20;

        ctx.globalAlpha = d.a;
        ctx.fillStyle = d.c === "accent" ? accent : highlight;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      requestAnimationFrame(step);
    }

    resize();
    window.addEventListener("resize", resize);
    step();
  }

  function initExternalLinks() {
    const live = $("#modalLive");
    const code = $("#modalCode");
    [live, code].forEach((a) => {
      if (!a) return;
      a.setAttribute("target", "_blank");
      a.setAttribute("rel", "noreferrer");
    });
  }

  function init() {
    const year = $("#year");
    if (year) year.textContent = String(new Date().getFullYear());

    initTheme();
    initMobileMenu();
    initHeaderElevate();
    initSmoothScroll();
    initActiveSection();
    initReveal();
    initSkills();
    initParticles();
    renderProjects();
    initContactForm();
    initExternalLinks();
    fetchGitHub();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
