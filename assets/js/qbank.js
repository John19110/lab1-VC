/* C/C++ Fundamentals — Interactive Question Bank */
(function () {
  "use strict";

  const DATA_BASE = "question-bank/data/";
  const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

  const state = {
    manifest: null,
    questions: [],
    byId: new Map(),
    mode: null, // practice | exam | random | review
    queue: [],
    index: 0,
    answers: {}, // id -> { selected, correct, revealed }
    examSubmitted: false,
    timerId: null,
    timerEndsAt: null,
    sessionIds: new Set(),
    revealOnAnswer: true
  };

  function $(sel, root) {
    return (root || document).querySelector(sel);
  }
  function $$(sel, root) {
    return Array.from((root || document).querySelectorAll(sel));
  }

  function storageKey() {
    return (state.manifest && state.manifest.storageKey) || "cpp-fundamentals-qbank-v1";
  }

  function loadStore() {
    try {
      return JSON.parse(localStorage.getItem(storageKey()) || "{}");
    } catch {
      return {};
    }
  }

  function saveStore(data) {
    localStorage.setItem(storageKey(), JSON.stringify(data));
  }

  function getProgress() {
    const s = loadStore();
    if (!s.attempts) s.attempts = {};
    if (!s.history) s.history = [];
    return s;
  }

  function recordAttempt(question, selected, correct) {
    const s = getProgress();
    const prev = s.attempts[question.id] || { correct: 0, incorrect: 0, lastSelected: null, lastCorrect: null };
    if (correct) prev.correct += 1;
    else prev.incorrect += 1;
    prev.lastSelected = selected;
    prev.lastCorrect = correct;
    prev.lastAt = Date.now();
    prev.topic = question.topic;
    prev.topicId = question.topicId || null;
    prev.difficulty = question.difficulty;
    prev.subject = question.subject;
    s.attempts[question.id] = prev;
    s.history.push({ id: question.id, correct, at: Date.now() });
    if (s.history.length > 2000) s.history = s.history.slice(-1500);
    saveStore(s);
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem(
      (window.COURSE && COURSE.themeKey) || "cpp-fundamentals-theme",
      theme
    );
    const btn = $("#themeToggle");
    if (btn) btn.textContent = theme === "dark" ? "Light" : "Dark";
  }

  function initTheme() {
    const key = (window.COURSE && COURSE.themeKey) || "cpp-fundamentals-theme";
    const saved = localStorage.getItem(key);
    const prefersDark =
      window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    applyTheme(saved || (prefersDark ? "dark" : "light"));
    const btn = $("#themeToggle");
    if (btn) {
      btn.addEventListener("click", () => {
        const next =
          document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
        applyTheme(next);
      });
    }
  }

  function showView(name) {
    $$(".qbank-view").forEach((el) => {
      el.hidden = el.dataset.view !== name;
    });
  }

  function setLoading(on) {
    const el = $("#loadingOverlay");
    if (el) el.hidden = !on;
  }

  async function fetchJson(path) {
    const res = await fetch(path);
    if (!res.ok) throw new Error("Failed to load " + path);
    return res.json();
  }

  async function loadBank() {
    setLoading(true);
    try {
      const manifest = await fetchJson(DATA_BASE + "manifest.json");
      state.manifest = manifest;
      const packs = await Promise.all(
        manifest.topics.map((t) =>
          fetchJson(DATA_BASE + t.file).then((pack) => ({ meta: t, pack }))
        )
      );
      const all = [];
      packs.forEach(({ meta, pack }) => {
        (pack.questions || []).forEach((q) => {
          const item = {
            ...q,
            topicId: meta.id,
            topic: q.topic || pack.topic || meta.topic,
            sourceFile: q.sourceFile || pack.sourceFile || meta.sourceFile,
            phase: meta.phase
          };
          all.push(item);
          state.byId.set(item.id, item);
        });
      });
      state.questions = all;
      return all;
    } finally {
      setLoading(false);
    }
  }

  function topicMeta() {
    return (state.manifest && state.manifest.topics) || [];
  }

  function subjectMatch(q, subject) {
    if (!subject || subject === "all") return true;
    const s = String(q.subject || "Both");
    if (subject === "Both") return s === "Both" || s.toLowerCase() === "both";
    if (subject === "C") return s === "C" || s === "Both" || /both/i.test(s);
    if (subject === "C++") return s === "C++" || s === "Both" || /both/i.test(s);
    return s === subject;
  }

  function filterQuestions(opts) {
    const {
      subject = "all",
      topicId = "all",
      difficulties = ["easy", "medium", "hard"],
      type = "all"
    } = opts || {};
    const diffSet = new Set(difficulties);
    return state.questions.filter((q) => {
      if (!subjectMatch(q, subject)) return false;
      if (topicId !== "all" && q.topicId !== topicId) return false;
      if (!diffSet.has(String(q.difficulty || "").toLowerCase())) return false;
      if (type !== "all" && q.type !== type) return false;
      return true;
    });
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function topicAccuracyMap() {
    const s = getProgress();
    const map = {};
    Object.entries(s.attempts).forEach(([id, att]) => {
      const q = state.byId.get(id);
      const topic = (q && q.topic) || att.topic || "Unknown";
      const tid = (q && q.topicId) || att.topicId || topic;
      if (!map[tid]) map[tid] = { topic, topicId: tid, correct: 0, incorrect: 0 };
      map[tid].correct += att.correct || 0;
      map[tid].incorrect += att.incorrect || 0;
    });
    return map;
  }

  function weakTopicIds(limit) {
    const map = topicAccuracyMap();
    return Object.values(map)
      .map((t) => {
        const total = t.correct + t.incorrect;
        const acc = total ? t.correct / total : 1;
        return { ...t, total, acc };
      })
      .filter((t) => t.total >= 2 && t.acc < 0.7)
      .sort((a, b) => a.acc - b.acc)
      .slice(0, limit || 5)
      .map((t) => t.topicId);
  }

  function buildRandomQueue(pool, count) {
    const weak = new Set(weakTopicIds(6));
    const weakQs = shuffle(pool.filter((q) => weak.has(q.topicId)));
    const rest = shuffle(pool.filter((q) => !weak.has(q.topicId)));
    const mixed = weakQs.concat(rest);
    const seen = new Set(state.sessionIds);
    const out = [];
    for (const q of mixed) {
      if (seen.has(q.id)) continue;
      out.push(q);
      if (out.length >= count) break;
    }
    if (out.length < count) {
      for (const q of shuffle(pool)) {
        if (out.find((x) => x.id === q.id)) continue;
        out.push(q);
        if (out.length >= count) break;
      }
    }
    return out;
  }

  function fillTopicSelects() {
    const opts = topicMeta()
      .map((t) => `<option value="${t.id}">${escapeHtml(t.topic)}</option>`)
      .join("");
    ["filterTopic", "reviewTopic"].forEach((id) => {
      const el = $("#" + id);
      if (!el) return;
      el.innerHTML = `<option value="all">All topics</option>` + opts;
    });
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderHub() {
    const total = state.questions.length;
    const s = getProgress();
    const answered = Object.keys(s.attempts).length;
    let correct = 0;
    let incorrect = 0;
    Object.values(s.attempts).forEach((a) => {
      correct += a.correct || 0;
      incorrect += a.incorrect || 0;
    });
    const attempts = correct + incorrect;
    const acc = attempts ? Math.round((correct / attempts) * 100) : 0;
    const stats = $("#hubStats");
    if (stats) {
      stats.innerHTML = `
        <div class="stat"><div class="n">${total}</div><div class="l">Questions</div></div>
        <div class="stat"><div class="n">${topicMeta().length}</div><div class="l">Topics</div></div>
        <div class="stat"><div class="n">${answered}</div><div class="l">Touched</div></div>
        <div class="stat"><div class="n">${acc}%</div><div class="l">Accuracy</div></div>
      `;
    }
    const badge = $("#topicCountBadge");
    if (badge) badge.textContent = topicMeta().length + " topics";
    const list = $("#hubTopicList");
    if (list) {
      const counts = {};
      state.questions.forEach((q) => {
        counts[q.topicId] = (counts[q.topicId] || 0) + 1;
      });
      list.innerHTML = topicMeta()
        .map((t) => {
          const n = counts[t.id] || 0;
          return `<div class="qbank-topic-chip"><span>${escapeHtml(t.topic)}</span><span class="count">${n}</span></div>`;
        })
        .join("");
    }
  }

  function updateSetupMeta() {
    const pool = currentFilterPool();
    const meta = $("#setupMeta");
    if (meta) meta.textContent = `Matching: ${pool.length} question${pool.length === 1 ? "" : "s"}`;
  }

  function currentFilterPool() {
    const subject = $("#filterSubject").value;
    const topicId = $("#filterTopic").value;
    const type = $("#filterType").value;
    const difficulties = $$("#filterDifficulty input:checked").map((i) => i.value);
    return filterQuestions({ subject, topicId, type, difficulties });
  }

  function openSetup(mode) {
    state.mode = mode;
    showView("setup");
    const title = $("#setupTitle");
    const titles = {
      practice: "Practice setup",
      exam: "Exam setup",
      random: "Random practice setup"
    };
    if (title) title.textContent = titles[mode] || "Setup";
    const examOnly = $$(".exam-only");
    examOnly.forEach((el) => {
      el.hidden = mode !== "exam";
    });
    const typeField = $("#typeField");
    if (typeField) typeField.hidden = mode === "exam";
    const startBtn = $("#startSessionBtn");
    if (startBtn) {
      startBtn.textContent =
        mode === "exam" ? "Start exam" : mode === "random" ? "Start random" : "Start practice";
    }
    updateSetupMeta();
  }

  function clearTimer() {
    if (state.timerId) {
      clearInterval(state.timerId);
      state.timerId = null;
    }
    state.timerEndsAt = null;
    const el = $("#sessionTimer");
    if (el) {
      el.hidden = true;
      el.textContent = "";
      el.classList.remove("warn-low");
    }
  }

  function startTimer(minutes) {
    clearTimer();
    if (!minutes || minutes <= 0) return;
    state.timerEndsAt = Date.now() + minutes * 60 * 1000;
    const el = $("#sessionTimer");
    if (el) el.hidden = false;
    const tick = () => {
      const left = Math.max(0, state.timerEndsAt - Date.now());
      const m = Math.floor(left / 60000);
      const s = Math.floor((left % 60000) / 1000);
      if (el) {
        el.textContent = `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
        el.classList.toggle("warn-low", left <= 60000);
      }
      if (left <= 0) {
        clearTimer();
        if (state.mode === "exam" && !state.examSubmitted) submitExam(true);
      }
    };
    tick();
    state.timerId = setInterval(tick, 250);
  }

  function startSession(queue, opts) {
    opts = opts || {};
    state.queue = queue;
    state.index = 0;
    state.answers = {};
    state.examSubmitted = false;
    state.revealOnAnswer = opts.revealOnAnswer !== false;
    state.sessionIds = new Set(queue.map((q) => q.id));
    clearTimer();
    if (opts.timerMinutes) startTimer(opts.timerMinutes);
    showView("session");
    const modeLabel = $("#sessionModeLabel");
    if (modeLabel) {
      modeLabel.textContent =
        state.mode === "exam"
          ? "Exam"
          : state.mode === "random"
            ? "Random"
            : state.mode === "review"
              ? "Review"
              : "Practice";
    }
    const submitBtn = $("#submitExamBtn");
    if (submitBtn) submitBtn.hidden = state.mode !== "exam";
    renderQuestion();
  }

  function currentQuestion() {
    return state.queue[state.index] || null;
  }

  function renderQuestion() {
    const q = currentQuestion();
    const card = $("#questionCard");
    if (!q) {
      if (card) {
        card.innerHTML = `<div class="qbank-empty">No questions in this session.</div>`;
      }
      return;
    }

    const total = state.queue.length;
    const prog = $("#sessionProgressLabel");
    if (prog) prog.textContent = `${state.index + 1} / ${total}`;
    const fill = $("#sessionProgressFill");
    if (fill) fill.style.width = `${Math.round(((state.index + 1) / total) * 100)}%`;

    const meta = $("#qMeta");
    if (meta) {
      meta.innerHTML = `
        <span class="badge">${escapeHtml(q.topic)}</span>
        <span class="badge">${escapeHtml(q.difficulty)}</span>
        <span class="badge">${escapeHtml(q.type)}</span>
        <span class="badge">${escapeHtml(q.subject || "")}</span>
        ${q.subtopic ? `<span class="badge">${escapeHtml(q.subtopic)}</span>` : ""}
        ${q.languageStandard ? `<span class="badge">${escapeHtml(q.languageStandard)}</span>` : ""}
      `;
    }

    const qText = $("#qText");
    if (qText) qText.textContent = q.question;

    const codeEl = $("#qCode");
    if (codeEl) {
      if (q.code) {
        codeEl.hidden = false;
        $("code", codeEl).textContent = q.code;
      } else {
        codeEl.hidden = true;
        $("code", codeEl).textContent = "";
      }
    }

    const answered = state.answers[q.id];
    const reveal = answered && (state.revealOnAnswer || state.examSubmitted || state.mode === "review");
    const options = $("#qOptions");
    if (options) {
      options.innerHTML = (q.options || [])
        .map((opt, i) => {
          const classes = ["qbank-option"];
          if (answered && answered.selected === i) classes.push("selected");
          if (reveal) {
            if (i === q.correctAnswer) classes.push("correct");
            else if (answered.selected === i && answered.selected !== q.correctAnswer)
              classes.push("wrong");
            classes.push("locked");
          }
          return `<button type="button" class="${classes.join(" ")}" data-index="${i}" ${
            reveal ? "disabled" : ""
          }>
            <span class="letter">${LETTERS[i] || i + 1}</span>
            <span class="opt-text">${escapeHtml(opt)}</span>
          </button>`;
        })
        .join("");
    }

    const feedback = $("#qFeedback");
    if (feedback) {
      if (reveal && answered) {
        feedback.hidden = false;
        feedback.className = "qbank-feedback " + (answered.correct ? "ok" : "bad");
        feedback.innerHTML = buildFeedbackHtml(q, answered);
      } else {
        feedback.hidden = true;
        feedback.innerHTML = "";
        feedback.className = "qbank-feedback";
      }
    }

    const checkBtn = $("#checkBtn");
    const nextBtn = $("#nextBtn");
    const prevBtn = $("#prevBtn");
    const isExam = state.mode === "exam" && !state.examSubmitted;

    if (checkBtn) {
      const alreadyChecked = !!(answered && answered.revealed);
      checkBtn.hidden = isExam || alreadyChecked;
      checkBtn.disabled = false;
    }
    if (prevBtn) prevBtn.disabled = state.index <= 0;
    if (nextBtn) {
      if (isExam && state.index >= total - 1) {
        nextBtn.hidden = true;
      } else {
        nextBtn.hidden = false;
        nextBtn.textContent =
          state.index >= total - 1
            ? state.mode === "exam"
              ? "View results"
              : "Done"
            : "Next";
      }
    }
  }

  function buildFeedbackHtml(q, answered) {
    const title = answered.correct ? "Correct" : "Not quite";
    let html = `<div class="fb-title">${title}</div>`;
    html += `<div>${escapeHtml(q.explanation || "")}</div>`;
    if (!answered.correct && Array.isArray(q.optionExplanations)) {
      const why = [];
      if (answered.selected != null && q.optionExplanations[answered.selected]) {
        why.push(
          `<li><strong>Your choice:</strong> ${escapeHtml(q.optionExplanations[answered.selected])}</li>`
        );
      }
      if (q.optionExplanations[q.correctAnswer]) {
        why.push(
          `<li><strong>Correct choice:</strong> ${escapeHtml(q.optionExplanations[q.correctAnswer])}</li>`
        );
      }
      if (why.length) html += `<ul>${why.join("")}</ul>`;
    }
    if (q.relatedConcepts && q.relatedConcepts.length) {
      html += `<div class="fb-concepts">Concepts: ${escapeHtml(q.relatedConcepts.join(", "))}</div>`;
    }
    const src = q.sourceFile || "";
    if (src) {
      html += `<div class="fb-source">Notes: <a href="${encodeURI(src)}">${escapeHtml(
        q.sourceTopic || q.topic
      )}</a></div>`;
    }
    return html;
  }

  function selectOption(index) {
    const q = currentQuestion();
    if (!q) return;
    if (state.answers[q.id] && (state.revealOnAnswer || state.examSubmitted)) return;
    if (state.mode === "exam" && !state.examSubmitted) {
      state.answers[q.id] = {
        selected: index,
        correct: index === q.correctAnswer,
        revealed: false
      };
      renderQuestion();
      return;
    }
    // practice/random/review before check: just highlight
    state.answers[q.id] = {
      selected: index,
      correct: index === q.correctAnswer,
      revealed: false,
      pending: true
    };
    $$("#qOptions .qbank-option").forEach((btn) => {
      btn.classList.toggle("selected", Number(btn.dataset.index) === index);
    });
  }

  function checkAnswer() {
    const q = currentQuestion();
    if (!q) return;
    const ans = state.answers[q.id];
    if (!ans || ans.selected == null) {
      const feedback = $("#qFeedback");
      if (feedback) {
        feedback.hidden = false;
        feedback.className = "qbank-feedback bad";
        feedback.innerHTML = `<div class="fb-title">Select an option first.</div>`;
      }
      return;
    }
    ans.pending = false;
    ans.revealed = true;
    ans.correct = ans.selected === q.correctAnswer;
    if (state.mode !== "review") recordAttempt(q, ans.selected, ans.correct);
    renderQuestion();
  }

  function goNext() {
    if (state.index >= state.queue.length - 1) {
      if (state.mode === "exam" && !state.examSubmitted) {
        // stay — user should submit
        return;
      }
      if (state.mode === "exam") {
        showResults();
        return;
      }
      clearTimer();
      showView("hub");
      renderHub();
      return;
    }
    state.index += 1;
    renderQuestion();
  }

  function goPrev() {
    if (state.index <= 0) return;
    state.index -= 1;
    renderQuestion();
  }

  function submitExam(auto) {
    if (state.examSubmitted) return;
    const unanswered = state.queue.filter((q) => !state.answers[q.id]).length;
    if (!auto && unanswered > 0) {
      const ok = confirm(
        `${unanswered} question${unanswered === 1 ? "" : "s"} unanswered. Submit anyway?`
      );
      if (!ok) return;
    }
    state.examSubmitted = true;
    state.revealOnAnswer = true;
    clearTimer();
    state.queue.forEach((q) => {
      const ans = state.answers[q.id];
      if (!ans) {
        state.answers[q.id] = { selected: null, correct: false, revealed: true };
        recordAttempt(q, null, false);
      } else {
        ans.correct = ans.selected === q.correctAnswer;
        ans.revealed = true;
        recordAttempt(q, ans.selected, ans.correct);
      }
    });
    showResults();
  }

  function showResults() {
    showView("results");
    let correct = 0;
    state.queue.forEach((q) => {
      const a = state.answers[q.id];
      if (a && a.correct) correct += 1;
    });
    const total = state.queue.length;
    const pct = total ? Math.round((correct / total) * 100) : 0;
    const stats = $("#resultsStats");
    if (stats) {
      stats.innerHTML = `
        <div class="stat"><div class="n">${correct}/${total}</div><div class="l">Score</div></div>
        <div class="stat"><div class="n">${pct}%</div><div class="l">Accuracy</div></div>
        <div class="stat"><div class="n">${total - correct}</div><div class="l">Missed</div></div>
      `;
    }
    const list = $("#resultsList");
    if (list) {
      list.innerHTML = state.queue
        .map((q, i) => {
          const a = state.answers[q.id] || {};
          const ok = !!a.correct;
          const chosen =
            a.selected == null ? "—" : LETTERS[a.selected] + ") " + (q.options[a.selected] || "");
          const right = LETTERS[q.correctAnswer] + ") " + (q.options[q.correctAnswer] || "");
          return `<div class="qbank-result-item ${ok ? "ok" : "bad"}">
            <div class="ri-q">${i + 1}. ${escapeHtml(q.question)}</div>
            <div class="ri-meta">${escapeHtml(q.topic)} · ${escapeHtml(q.difficulty)} · Your answer: ${escapeHtml(
              chosen
            )}${ok ? "" : " · Correct: " + escapeHtml(right)}</div>
          </div>`;
        })
        .join("");
    }
  }

  function renderDashboard() {
    showView("dashboard");
    const s = getProgress();
    let correct = 0;
    let incorrect = 0;
    Object.values(s.attempts).forEach((a) => {
      correct += a.correct || 0;
      incorrect += a.incorrect || 0;
    });
    const attempts = correct + incorrect;
    const acc = attempts ? Math.round((correct / attempts) * 100) : 0;
    const touched = Object.keys(s.attempts).length;
    const stats = $("#dashPerfStats");
    if (stats) {
      stats.innerHTML = `
        <div class="stat"><div class="n">${touched}</div><div class="l">Questions touched</div></div>
        <div class="stat"><div class="n">${attempts}</div><div class="l">Attempts</div></div>
        <div class="stat"><div class="n">${acc}%</div><div class="l">Accuracy</div></div>
        <div class="stat"><div class="n">${state.questions.length - touched}</div><div class="l">Untouched</div></div>
      `;
    }

    const byTopic = topicAccuracyMap();
    topicMeta().forEach((t) => {
      if (!byTopic[t.id]) byTopic[t.id] = { topic: t.topic, topicId: t.id, correct: 0, incorrect: 0 };
      else byTopic[t.id].topic = t.topic;
    });
    const topicRows = Object.values(byTopic)
      .map((t) => {
        const total = t.correct + t.incorrect;
        const pct = total ? Math.round((t.correct / total) * 100) : null;
        return { ...t, total, pct };
      })
      .sort((a, b) => a.topic.localeCompare(b.topic));

    const topicEl = $("#perfByTopic");
    if (topicEl) {
      topicEl.innerHTML = `
        <table>
          <thead><tr><th>Topic</th><th>Attempts</th><th>Accuracy</th><th></th></tr></thead>
          <tbody>
            ${topicRows
              .map((t) => {
                const pct = t.pct == null ? "—" : t.pct + "%";
                const width = t.pct == null ? 0 : t.pct;
                const weak = t.total >= 2 && t.pct != null && t.pct < 70;
                return `<tr>
                  <td>${escapeHtml(t.topic)}</td>
                  <td>${t.total}</td>
                  <td>${pct}</td>
                  <td class="qbank-bar-cell"><div class="qbank-mini-bar${weak ? " weak" : ""}"><span style="width:${width}%"></span></div></td>
                </tr>`;
              })
              .join("")}
          </tbody>
        </table>`;
    }

    const byDiff = { easy: [0, 0], medium: [0, 0], hard: [0, 0] };
    Object.entries(s.attempts).forEach(([id, att]) => {
      const q = state.byId.get(id);
      const d = ((q && q.difficulty) || att.difficulty || "").toLowerCase();
      if (!byDiff[d]) return;
      byDiff[d][0] += att.correct || 0;
      byDiff[d][1] += att.incorrect || 0;
    });
    const diffEl = $("#perfByDifficulty");
    if (diffEl) {
      diffEl.innerHTML = `
        <table>
          <thead><tr><th>Difficulty</th><th>Correct</th><th>Incorrect</th><th>Accuracy</th></tr></thead>
          <tbody>
            ${["easy", "medium", "hard"]
              .map((d) => {
                const [c, w] = byDiff[d];
                const t = c + w;
                const pct = t ? Math.round((c / t) * 100) + "%" : "—";
                return `<tr><td>${d}</td><td>${c}</td><td>${w}</td><td>${pct}</td></tr>`;
              })
              .join("")}
          </tbody>
        </table>`;
    }

    const weak = topicRows
      .filter((t) => t.total >= 2 && t.pct != null && t.pct < 70)
      .sort((a, b) => a.pct - b.pct);
    const weakEl = $("#weakTopics");
    if (weakEl) {
      if (!weak.length) {
        weakEl.innerHTML = `<p class="weak-list">No weak topics yet — keep practicing.</p>`;
      } else {
        weakEl.innerHTML = `<ul class="weak-list">${weak
          .map(
            (t) =>
              `<li><strong>${escapeHtml(t.topic)}</strong> — ${t.pct}% (${t.total} attempts)</li>`
          )
          .join("")}</ul>`;
      }
    }
  }

  function reviewPool() {
    const filter = $("#reviewFilter").value;
    const topicId = $("#reviewTopic").value;
    const s = getProgress();
    return Object.keys(s.attempts).filter((id) => {
      const q = state.byId.get(id);
      if (!q) return false;
      if (topicId !== "all" && q.topicId !== topicId) return false;
      const att = s.attempts[id];
      if (filter === "incorrect") return (att.incorrect || 0) > 0;
      if (filter === "correct") return (att.correct || 0) > 0;
      return true;
    });
  }

  function updateReviewMeta() {
    const ids = reviewPool();
    const meta = $("#reviewMeta");
    if (meta) meta.textContent = `Matching: ${ids.length} question${ids.length === 1 ? "" : "s"}`;
  }

  function bindEvents() {
    $$("[data-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.getAttribute("data-mode");
        if (mode === "dashboard") {
          renderDashboard();
          return;
        }
        if (mode === "review") {
          showView("review-setup");
          updateReviewMeta();
          return;
        }
        openSetup(mode);
      });
    });

    $$("[data-nav='hub']").forEach((btn) => {
      btn.addEventListener("click", () => {
        clearTimer();
        showView("hub");
        renderHub();
      });
    });

    ["filterSubject", "filterTopic", "filterType"].forEach((id) => {
      const el = $("#" + id);
      if (el) el.addEventListener("change", updateSetupMeta);
    });
    $$("#filterDifficulty input").forEach((el) =>
      el.addEventListener("change", updateSetupMeta)
    );

    const setupForm = $("#setupForm");
    if (setupForm) {
      setupForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const pool = currentFilterPool();
        if (!pool.length) {
          alert("No questions match these filters.");
          return;
        }
        let queue;
        let timerMinutes = 0;
        if (state.mode === "exam") {
          const n = Math.min(
            Math.max(1, Number($("#examCount").value) || 20),
            pool.length
          );
          queue = shuffle(pool).slice(0, n);
          timerMinutes = Number($("#examTimer").value) || 0;
          startSession(queue, { revealOnAnswer: false, timerMinutes });
        } else if (state.mode === "random") {
          const n = Math.min(25, pool.length);
          queue = buildRandomQueue(pool, n);
          startSession(queue, { revealOnAnswer: true });
        } else {
          queue = shuffle(pool);
          startSession(queue, { revealOnAnswer: true });
        }
      });
    }

    const reviewForm = $("#reviewForm");
    if (reviewForm) {
      reviewForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const ids = reviewPool();
        if (!ids.length) {
          alert("No answered questions match this review filter yet.");
          return;
        }
        const queue = ids.map((id) => state.byId.get(id)).filter(Boolean);
        state.mode = "review";
        startSession(shuffle(queue), { revealOnAnswer: true });
      });
    }
    ["reviewFilter", "reviewTopic"].forEach((id) => {
      const el = $("#" + id);
      if (el) el.addEventListener("change", updateReviewMeta);
    });

    const exitBtn = $("#exitSessionBtn");
    if (exitBtn) {
      exitBtn.addEventListener("click", () => {
        if (state.mode === "exam" && !state.examSubmitted) {
          if (!confirm("Leave exam without submitting?")) return;
        }
        clearTimer();
        showView("hub");
        renderHub();
      });
    }

    const qOptions = $("#qOptions");
    if (qOptions) {
      qOptions.addEventListener("click", (e) => {
        const btn = e.target.closest(".qbank-option");
        if (!btn || btn.disabled) return;
        selectOption(Number(btn.dataset.index));
      });
    }

    const checkBtn = $("#checkBtn");
    if (checkBtn) checkBtn.addEventListener("click", checkAnswer);
    const nextBtn = $("#nextBtn");
    if (nextBtn) nextBtn.addEventListener("click", goNext);
    const prevBtn = $("#prevBtn");
    if (prevBtn) prevBtn.addEventListener("click", goPrev);
    const submitExamBtn = $("#submitExamBtn");
    if (submitExamBtn) submitExamBtn.addEventListener("click", () => submitExam(false));

    const reviewMissed = $("#reviewMissedBtn");
    if (reviewMissed) {
      reviewMissed.addEventListener("click", () => {
        const missed = state.queue.filter((q) => {
          const a = state.answers[q.id];
          return !a || !a.correct;
        });
        if (!missed.length) {
          alert("No missed questions.");
          return;
        }
        state.mode = "review";
        startSession(missed, { revealOnAnswer: true });
      });
    }

    const resetBtn = $("#resetProgressBtn");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        if (!confirm("Reset all question-bank progress? Notes progress is not affected.")) return;
        localStorage.removeItem(storageKey());
        renderDashboard();
        renderHub();
      });
    }
  }

  async function boot() {
    initTheme();
    try {
      await loadBank();
    } catch (err) {
      console.error(err);
      alert(
        "Could not load the question bank data. Serve this folder over HTTP (for example: python -m http.server) so JSON files can be fetched."
      );
      return;
    }
    fillTopicSelects();
    bindEvents();
    renderHub();
    showView("hub");
  }

  document.addEventListener("DOMContentLoaded", boot);
})();
