/* Interactive learning shell for all note pages */
(function () {
  "use strict";

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.from((root || document).querySelectorAll(sel)); }

  function loadProgress() {
    try {
      return JSON.parse(localStorage.getItem(COURSE.storageKey) || "{}");
    } catch {
      return {};
    }
  }
  function saveProgress(data) {
    localStorage.setItem(COURSE.storageKey, JSON.stringify(data));
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem(COURSE.themeKey, theme);
    const btn = $("#themeToggle");
    if (btn) btn.textContent = theme === "dark" ? "Light" : "Dark";
  }

  function initTheme() {
    const saved = localStorage.getItem(COURSE.themeKey);
    const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    applyTheme(saved || (prefersDark ? "dark" : "light"));
  }

  function assetPrefix() {
    // Works from root pages and nested paths
    const scripts = $$("script[src*='notes.js']");
    if (scripts.length) {
      const src = scripts[scripts.length - 1].getAttribute("src") || "";
      return src.replace(/notes\.js.*$/, "");
    }
    return "assets/js/";
  }

  function cssHref() {
    return assetPrefix().replace(/js\/?$/, "css/") + "notes.css";
  }

  function ensureStylesheet() {
    if ($("link[data-notes-css]")) return;
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = cssHref();
    link.setAttribute("data-notes-css", "1");
    document.head.appendChild(link);
  }

  function wrapBodyContent() {
    if ($(".notes-layout")) return; // already a modern page
    document.body.classList.add("notes-app");

    const children = Array.from(document.body.childNodes);
    const main = document.createElement("main");
    main.className = "notes-main";
    main.id = "notesMain";
    children.forEach((n) => main.appendChild(n));

    const topbar = document.createElement("header");
    topbar.className = "notes-topbar";
    topbar.innerHTML = `
      <button type="button" class="notes-btn sidebar-toggle" id="sidebarToggle" aria-label="Toggle navigation">Menu</button>
      <a class="brand" href="index.html">${COURSE.title}</a>
      <div class="spacer"></div>
      <div class="progress-wrap" title="Course progress">
        <div class="progress-bar" aria-hidden="true"><span id="progressFill"></span></div>
        <span class="progress-label" id="progressLabel">0%</span>
      </div>
      <button type="button" class="notes-btn" id="themeToggle">Dark</button>
      <a class="notes-btn" href="question-bank.html">Question Bank</a>
      <a class="notes-btn" href="index.html">Index</a>
    `;

    const layout = document.createElement("div");
    layout.className = "notes-layout";

    const sidebar = document.createElement("aside");
    sidebar.className = "notes-sidebar";
    sidebar.id = "notesSidebar";

    const toc = document.createElement("aside");
    toc.className = "notes-toc";
    toc.id = "notesToc";

    layout.appendChild(sidebar);
    layout.appendChild(main);
    layout.appendChild(toc);

    document.body.appendChild(topbar);
    document.body.appendChild(layout);
  }

  function renderSidebar() {
    const sidebar = $("#notesSidebar");
    if (!sidebar) return;
    const progress = loadProgress();
    const currentFile = COURSE.pageFile();

    let html = `<h2>Curriculum</h2>`;
    COURSE.modules.forEach((mod) => {
      html += `<div class="nav-module"><div class="nav-module-title">${mod.name}</div>`;
      const seen = new Set();
      mod.topics.forEach((t) => {
        const file = t.file.split("#")[0];
        if (seen.has(file)) return;
        seen.add(file);
        const done = !!progress[t.id] || !!progress[file];
        const active = file === currentFile;
        html += `<a class="nav-link${active ? " active" : ""}${done ? " done" : ""}" href="${t.file}">
          <span class="nav-check" aria-hidden="true"></span>
          <span>${t.title}</span>
        </a>`;
      });
      html += `</div>`;
    });
    sidebar.innerHTML = html;
  }

  function headingLevel(el) {
    return Number(el.tagName.substring(1));
  }

  function ensureIds(headings) {
    const used = new Set($$("[id]").map((e) => e.id));
    headings.forEach((h) => {
      if (h.id) return;
      let base = (h.textContent || "section")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "")
        .slice(0, 60) || "section";
      let id = base;
      let i = 2;
      while (used.has(id)) {
        id = `${base}-${i++}`;
      }
      h.id = id;
      used.add(id);
    });
  }

  function renderToc() {
    const toc = $("#notesToc");
    const main = $("#notesMain") || $(".notes-main");
    if (!toc || !main) return;
    const headings = $$("h2, h3, h4", main).filter((h) => !h.closest(".quiz, .page-actions"));
    ensureIds(headings);
    let html = `<h2>On this page</h2>`;
    headings.forEach((h) => {
      const depth = headingLevel(h);
      html += `<a class="toc-link depth-${depth}" href="#${h.id}" data-toc-for="${h.id}">${h.textContent}</a>`;
    });
    toc.innerHTML = html;

    const links = $$(".toc-link", toc);
    const map = new Map(links.map((a) => [a.getAttribute("data-toc-for"), a]));
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          links.forEach((l) => l.classList.remove("active"));
          const a = map.get(entry.target.id);
          if (a) a.classList.add("active");
        });
      },
      { rootMargin: "-20% 0px -65% 0px", threshold: 0 }
    );
    headings.forEach((h) => observer.observe(h));
  }

  function updateProgressUI() {
    const progress = loadProgress();
    const unique = COURSE.neighbors().unique;
    const doneCount = unique.filter((t) => progress[t.id] || progress[t.file.split("#")[0]]).length;
    const pct = unique.length ? Math.round((doneCount / unique.length) * 100) : 0;
    const fill = $("#progressFill");
    const label = $("#progressLabel");
    if (fill) fill.style.width = pct + "%";
    if (label) label.textContent = pct + "%";
  }

  function renderPageActions() {
    const main = $("#notesMain") || $(".notes-main");
    if (!main || $(".page-actions", main)) return;
    const topic = COURSE.currentTopic();
    const file = COURSE.pageFile();
    const progress = loadProgress();
    const done = !!(topic && (progress[topic.id] || progress[file]));

    const bar = document.createElement("div");
    bar.className = "page-actions";
    const tags = (topic && topic.tags) || [];
    const badges = tags
      .map((t) => `<span class="badge ${t}">${t}</span>`)
      .join(" ");
    bar.innerHTML = `
      <div>${badges || '<span class="badge">notes</span>'}
        <strong style="margin-left:8px">${topic ? topic.title : document.title}</strong>
      </div>
      <div class="spacer"></div>
      <button type="button" class="notes-btn primary" id="markComplete">${done ? "Completed ✓" : "Mark complete"}</button>
    `;
    main.insertBefore(bar, main.firstChild);

    $("#markComplete").addEventListener("click", () => {
      const p = loadProgress();
      if (topic) p[topic.id] = true;
      p[file] = true;
      saveProgress(p);
      $("#markComplete").textContent = "Completed ✓";
      renderSidebar();
      updateProgressUI();
    });
  }

  function renderPager() {
    const main = $("#notesMain") || $(".notes-main");
    if (!main || $(".pager", main)) return;
    const { prev, next } = COURSE.neighbors();
    const nav = document.createElement("nav");
    nav.className = "pager";
    nav.setAttribute("aria-label", "Topic pagination");
    nav.innerHTML = `
      ${prev ? `<a class="prev" href="${prev.file.split("#")[0]}"><div class="label">Previous</div><div class="title">${prev.title}</div></a>` : `<span></span>`}
      ${next ? `<a class="next" href="${next.file.split("#")[0]}"><div class="label">Next</div><div class="title">${next.title}</div></a>` : `<span></span>`}
    `;
    main.appendChild(nav);
  }

  function enhanceCodeBlocks() {
    const blocks = $$("pre");
    blocks.forEach((pre) => {
      if (pre.querySelector(".copy-btn")) return;
      pre.style.position = pre.style.position || "relative";
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "copy-btn";
      btn.textContent = "Copy";
      btn.addEventListener("click", async () => {
        const text = pre.innerText.replace(/\n?Copy$/, "").trim();
        try {
          await navigator.clipboard.writeText(text);
          btn.textContent = "Copied";
          setTimeout(() => (btn.textContent = "Copy"), 1200);
        } catch {
          btn.textContent = "Failed";
          setTimeout(() => (btn.textContent = "Copy"), 1200);
        }
      });
      pre.appendChild(btn);
    });
  }

  function initQuizzes() {
    $$(".quiz").forEach((quiz) => {
      if (quiz.dataset.ready) return;
      quiz.dataset.ready = "1";
      const correct = String(quiz.dataset.answer || "").trim();
      const explanation = quiz.dataset.explanation || "";
      const type = quiz.dataset.type || "mcq";

      const submit = document.createElement("button");
      submit.type = "button";
      submit.className = "notes-btn primary";
      submit.textContent = "Check answer";

      const retry = document.createElement("button");
      retry.type = "button";
      retry.className = "notes-btn";
      retry.textContent = "Retry";
      retry.hidden = true;

      const hintBtn = document.createElement("button");
      hintBtn.type = "button";
      hintBtn.className = "notes-btn";
      hintBtn.textContent = "Hint";
      if (!quiz.dataset.hint) hintBtn.hidden = true;

      const actions = document.createElement("div");
      actions.className = "actions";
      actions.append(submit, retry, hintBtn);

      const feedback = document.createElement("div");
      feedback.className = "feedback";

      quiz.appendChild(actions);
      quiz.appendChild(feedback);

      hintBtn.addEventListener("click", () => {
        feedback.style.display = "block";
        feedback.className = "feedback";
        feedback.textContent = "Hint: " + quiz.dataset.hint;
      });

      submit.addEventListener("click", () => {
        let selected = "";
        if (type === "tf" || type === "mcq") {
          const checked = $("input[type=radio]:checked", quiz);
          if (!checked) {
            feedback.style.display = "block";
            feedback.className = "feedback bad";
            feedback.textContent = "Select an option first.";
            return;
          }
          selected = checked.value;
        } else if (type === "text") {
          const input = $("input[type=text], textarea", quiz);
          selected = (input && input.value || "").trim();
        }

        const ok = selected.toLowerCase() === correct.toLowerCase();
        quiz.classList.add("answered");
        $$("label.option", quiz).forEach((lab) => {
          const input = $("input", lab);
          if (!input) return;
          if (input.value.toLowerCase() === correct.toLowerCase()) lab.classList.add("correct");
          else if (input.checked) lab.classList.add("wrong");
          input.disabled = true;
        });
        feedback.className = "feedback " + (ok ? "ok" : "bad");
        feedback.textContent = (ok ? "Correct. " : "Not quite. ") + explanation;
        feedback.style.display = "block";
        submit.hidden = true;
        retry.hidden = false;
        hintBtn.hidden = true;
      });

      retry.addEventListener("click", () => {
        quiz.classList.remove("answered");
        $$("label.option", quiz).forEach((lab) => {
          lab.classList.remove("correct", "wrong");
          const input = $("input", lab);
          if (input) {
            input.disabled = false;
            input.checked = false;
          }
        });
        const text = $("input[type=text], textarea", quiz);
        if (text) text.value = "";
        feedback.style.display = "none";
        feedback.textContent = "";
        submit.hidden = false;
        retry.hidden = true;
        if (quiz.dataset.hint) hintBtn.hidden = false;
      });
    });
  }

  function initTracers() {
    $$(".tracer").forEach((tracer) => {
      if (tracer.dataset.ready) return;
      tracer.dataset.ready = "1";
      const steps = $$(".tracer-step", tracer);
      if (!steps.length) return;
      let i = 0;
      const meta = document.createElement("div");
      meta.className = "tracer-meta";
      const controls = document.createElement("div");
      controls.className = "tracer-controls";
      controls.innerHTML = `
        <button type="button" class="notes-btn" data-act="prev">Prev</button>
        <button type="button" class="notes-btn primary" data-act="next">Next</button>
        <button type="button" class="notes-btn" data-act="reset">Reset</button>
      `;
      controls.prepend(meta);
      tracer.insertBefore(controls, tracer.firstChild);

      function show(n) {
        i = Math.max(0, Math.min(steps.length - 1, n));
        steps.forEach((s, idx) => s.classList.toggle("active", idx === i));
        meta.textContent = `Step ${i + 1} / ${steps.length}`;
      }
      controls.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-act]");
        if (!btn) return;
        const act = btn.getAttribute("data-act");
        if (act === "prev") show(i - 1);
        if (act === "next") show(i + 1);
        if (act === "reset") show(0);
      });
      show(0);
    });
  }

  function bindChrome() {
    const themeBtn = $("#themeToggle");
    if (themeBtn) {
      themeBtn.addEventListener("click", () => {
        const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
        applyTheme(next);
      });
    }
    const sideBtn = $("#sidebarToggle");
    if (sideBtn) {
      sideBtn.addEventListener("click", () => {
        document.body.classList.toggle("sidebar-open");
      });
    }
  }

  function bootNotePage() {
    ensureStylesheet();
    initTheme();
    wrapBodyContent();
    renderSidebar();
    renderPageActions();
    renderToc();
    renderPager();
    enhanceCodeBlocks();
    initQuizzes();
    initTracers();
    updateProgressUI();
    bindChrome();
  }

  function bootDashboard() {
    ensureStylesheet();
    initTheme();
    document.body.classList.add("notes-app");
    const progress = loadProgress();
    const unique = COURSE.neighbors().unique;
    const doneCount = unique.filter((t) => progress[t.id] || progress[t.file.split("#")[0]]).length;
    const pct = unique.length ? Math.round((doneCount / unique.length) * 100) : 0;

    const root = $("#dashboard");
    if (!root) return;

    $("#themeToggle") &&
      $("#themeToggle").addEventListener("click", () => {
        const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
        applyTheme(next);
      });

    const stats = $("#dashStats");
    if (stats) {
      stats.innerHTML = `
        <div class="stat"><div class="n">${unique.length}</div><div class="l">Topics</div></div>
        <div class="stat"><div class="n">${doneCount}</div><div class="l">Completed</div></div>
        <div class="stat"><div class="n">${pct}%</div><div class="l">Progress</div></div>
        <div class="stat"><div class="n">${COURSE.modules.length}</div><div class="l">Phases</div></div>
      `;
    }

    const list = $("#moduleList");
    if (list) {
      list.innerHTML = COURSE.modules
        .map((mod) => {
          const seen = new Set();
          const topics = mod.topics.filter((t) => {
            const f = t.file.split("#")[0];
            if (seen.has(f)) return false;
            seen.add(f);
            return true;
          });
          return `<section class="module-card" data-module="${mod.id}">
            <header>
              <h2>${mod.name}</h2>
              <span class="badge ${mod.source}">${mod.source}</span>
            </header>
            <ul class="topic-list">
              ${topics
                .map((t) => {
                  const file = t.file.split("#")[0];
                  const done = progress[t.id] || progress[file];
                  return `<li data-title="${t.title.toLowerCase()}">
                    <a href="${t.file}">
                      <span>${done ? "✓ " : ""}${t.title}</span>
                      <span class="meta">${(t.tags || []).join(" · ")}</span>
                    </a>
                  </li>`;
                })
                .join("")}
            </ul>
          </section>`;
        })
        .join("");
    }

    const search = $("#courseSearch");
    if (search) {
      search.addEventListener("input", () => {
        const q = search.value.trim().toLowerCase();
        $$("#moduleList li").forEach((li) => {
          const title = li.getAttribute("data-title") || "";
          li.style.display = !q || title.includes(q) ? "" : "none";
        });
      });
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    if (!window.COURSE) {
      console.error("curriculum.js must load before notes.js");
      return;
    }
    if (document.body.dataset.page === "dashboard") bootDashboard();
    else bootNotePage();
  });
})();
