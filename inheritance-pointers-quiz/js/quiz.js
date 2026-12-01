/**
 * Interactive quiz engine — navigation, per-question check, scoring, review.
 * Depends on QUIZ_QUESTIONS from questions.js
 */
(function () {
  "use strict";

  const TOTAL = QUIZ_QUESTIONS.length;

  const TYPE_LABELS = {
    single: "Single answer",
    multiple: "Multiple answers — select all that apply",
    truefalse: "True / False",
    code: "Code output / behavior",
    finderror: "Find the error"
  };

  const state = {
    index: 0,
    answers: Object.create(null), // id -> string[] of option ids
    checked: Object.create(null), // id -> true once Check Answer used
    submitted: false,
    score: null
  };

  const els = {};

  function $(id) {
    return document.getElementById(id);
  }

  function cacheElements() {
    els.startScreen = $("start-screen");
    els.quizScreen = $("quiz-screen");
    els.resultsScreen = $("results-screen");
    els.reviewScreen = $("review-screen");
    els.startBtn = $("start-btn");
    els.prevBtn = $("prev-btn");
    els.nextBtn = $("next-btn");
    els.checkBtn = $("check-btn");
    els.submitBtn = $("submit-btn");
    els.reviewBtn = $("review-btn");
    els.retryBtn = $("retry-btn");
    els.retryFromReviewBtn = $("retry-from-review-btn");
    els.backResultsBtn = $("back-results-btn");
    els.levelBadge = $("level-badge");
    els.questionCounter = $("question-counter");
    els.progressFill = $("progress-fill");
    els.progressBar = document.querySelector(".progress");
    els.answeredStatus = $("answered-status");
    els.questionHeading = $("question-heading");
    els.questionType = $("question-type");
    els.questionCode = $("question-code");
    els.questionPrompt = $("question-prompt");
    els.optionsFieldset = $("options-fieldset");
    els.hintBox = $("hint-box");
    els.hintText = $("hint-text");
    els.answerFeedback = $("answer-feedback");
    els.scorePercent = $("score-percent");
    els.scoreDetail = $("score-detail");
    els.levelBreakdown = $("level-breakdown");
    els.reviewList = $("review-list");
  }

  function showScreen(screen) {
    const screens = [els.startScreen, els.quizScreen, els.resultsScreen, els.reviewScreen];
    screens.forEach((s) => {
      const active = s === screen;
      s.classList.toggle("hidden", !active);
      s.hidden = !active;
    });
  }

  function currentQuestion() {
    return QUIZ_QUESTIONS[state.index];
  }

  function answeredCount() {
    return Object.keys(state.answers).filter((id) => {
      const a = state.answers[id];
      return Array.isArray(a) && a.length > 0;
    }).length;
  }

  function isMultiple(q) {
    return q.type === "multiple";
  }

  function normalizeType(q) {
    if (TYPE_LABELS[q.type]) return q.type;
    return "single";
  }

  function optionText(q, id) {
    const opt = q.options.find((o) => o.id === id);
    return opt ? opt.text : id;
  }

  function arraysEqualAsSets(a, b) {
    if (!a || !b || a.length !== b.length) return false;
    const sa = [...a].sort().join("\0");
    const sb = [...b].sort().join("\0");
    return sa === sb;
  }

  function isCorrect(q) {
    const given = state.answers[q.id] || [];
    return arraysEqualAsSets(given, q.correct);
  }

  function hasAnswer(q) {
    const given = state.answers[q.id] || [];
    return given.length > 0;
  }

  function hideFeedback() {
    els.answerFeedback.className = "answer-feedback hidden";
    els.answerFeedback.hidden = true;
    els.answerFeedback.innerHTML = "";
  }

  function clearOptionReveal() {
    els.optionsFieldset.querySelectorAll(".option").forEach((label) => {
      label.classList.remove("reveal-correct", "reveal-wrong-choice");
    });
  }

  function updateCheckButton(q) {
    const answered = hasAnswer(q);
    const alreadyChecked = !!state.checked[q.id];
    els.checkBtn.disabled = !answered;
    els.checkBtn.textContent = alreadyChecked ? "Show Answer Again" : "Check Answer";
  }

  function revealOptionStyles(q) {
    const given = state.answers[q.id] || [];
    els.optionsFieldset.querySelectorAll(".option").forEach((label) => {
      const input = label.querySelector("input");
      if (!input) return;
      const id = input.value;
      label.classList.remove("reveal-correct", "reveal-wrong-choice");
      if (q.correct.includes(id)) {
        label.classList.add("reveal-correct");
      } else if (given.includes(id)) {
        label.classList.add("reveal-wrong-choice");
      }
    });
  }

  function renderFeedback(q) {
    const given = state.answers[q.id] || [];
    const ok = isCorrect(q);
    const correctLabels = q.correct
      .map((id) => `${id.toUpperCase()}. ${optionText(q, id)}`)
      .join("; ");

    els.answerFeedback.hidden = false;
    els.answerFeedback.className =
      "answer-feedback " + (ok ? "is-correct" : "is-incorrect");

    let html = `<p class="feedback-title">${ok ? "Correct" : "Incorrect"}</p>`;
    html += `<p class="feedback-correct"><strong>Correct answer:</strong> ${correctLabels}</p>`;
    html += `<p class="feedback-concept">Concept: ${q.concept}</p>`;
    html += `<p class="feedback-explanation">${q.explanation}</p>`;

    const wrongIds = q.options
      .map((o) => o.id)
      .filter((id) => !q.correct.includes(id) && q.whyWrong && q.whyWrong[id]);

    // Prefer explaining the learner's wrong picks; fall back to all wrong options.
    const focusIds = wrongIds.filter((id) => given.includes(id));
    const explainIds = focusIds.length ? focusIds : wrongIds;

    if (!ok && explainIds.length) {
      html += '<ul class="why-wrong">';
      explainIds.forEach((id) => {
        html += `<li><strong>${id.toUpperCase()}:</strong> ${q.whyWrong[id]}</li>`;
      });
      html += "</ul>";
    }

    els.answerFeedback.innerHTML = html;
    revealOptionStyles(q);
    updateCheckButton(q);
  }

  function checkCurrentAnswer() {
    const q = currentQuestion();
    if (!hasAnswer(q)) {
      window.alert("Select an answer first, then click Check Answer.");
      return;
    }
    state.checked[q.id] = true;
    renderFeedback(q);
    els.answerFeedback.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function renderQuestion() {
    const q = currentQuestion();
    const type = normalizeType(q);
    const selected = state.answers[q.id] || [];

    els.levelBadge.textContent = `Level ${q.level}: ${q.levelName}`;
    els.questionCounter.textContent = `Question ${state.index + 1} of ${TOTAL}`;
    els.answeredStatus.textContent = `${answeredCount()} of ${TOTAL} answered`;

    const progress = ((state.index + 1) / TOTAL) * 100;
    els.progressFill.style.width = `${progress}%`;
    if (els.progressBar) {
      els.progressBar.setAttribute("aria-valuenow", String(Math.round(progress)));
    }

    els.questionHeading.textContent = q.title;
    els.questionType.textContent = TYPE_LABELS[type] || "Multiple choice";
    els.questionPrompt.textContent = q.prompt;

    if (q.code) {
      els.questionCode.textContent = q.code;
      els.questionCode.classList.remove("hidden");
      els.questionCode.hidden = false;
    } else {
      els.questionCode.textContent = "";
      els.questionCode.classList.add("hidden");
      els.questionCode.hidden = true;
    }

    if (q.hint) {
      els.hintText.textContent = q.hint;
      els.hintBox.classList.remove("hidden");
      els.hintBox.hidden = false;
      els.hintBox.open = false;
    } else {
      els.hintBox.classList.add("hidden");
      els.hintBox.hidden = true;
    }

    const inputType = isMultiple(q) ? "checkbox" : "radio";
    const name = `q-${q.id}`;

    els.optionsFieldset.innerHTML = "";
    const legend = document.createElement("legend");
    legend.className = "visually-hidden";
    legend.textContent = "Answer options";
    els.optionsFieldset.appendChild(legend);

    q.options.forEach((opt) => {
      const label = document.createElement("label");
      label.className = "option";

      const input = document.createElement("input");
      input.type = inputType;
      input.name = name;
      input.value = opt.id;
      input.checked = selected.includes(opt.id);
      input.addEventListener("change", () => onOptionChange(q, input));

      const span = document.createElement("span");
      span.className = "option-label" + (opt.codey ? " codey" : "");
      span.textContent = opt.text;

      label.appendChild(input);
      label.appendChild(span);
      els.optionsFieldset.appendChild(label);
    });

    els.prevBtn.disabled = state.index === 0;
    els.nextBtn.disabled = state.index === TOTAL - 1;
    els.submitBtn.disabled = false;

    if (state.checked[q.id] && hasAnswer(q)) {
      renderFeedback(q);
    } else {
      hideFeedback();
      clearOptionReveal();
      updateCheckButton(q);
    }
  }

  function onOptionChange(q, input) {
    if (isMultiple(q)) {
      const boxes = els.optionsFieldset.querySelectorAll('input[type="checkbox"]');
      const values = [];
      boxes.forEach((b) => {
        if (b.checked) values.push(b.value);
      });
      state.answers[q.id] = values;
    } else {
      state.answers[q.id] = [input.value];
    }

    // Changing the answer after a check clears the reveal so they can re-check.
    if (state.checked[q.id]) {
      delete state.checked[q.id];
      hideFeedback();
      clearOptionReveal();
    }

    els.answeredStatus.textContent = `${answeredCount()} of ${TOTAL} answered`;
    updateCheckButton(q);
  }

  function computeScore() {
    let correct = 0;
    const byLevel = {};

    QUIZ_QUESTIONS.forEach((q) => {
      if (!byLevel[q.level]) {
        byLevel[q.level] = { name: q.levelName, correct: 0, total: 0 };
      }
      byLevel[q.level].total += 1;
      if (isCorrect(q)) {
        correct += 1;
        byLevel[q.level].correct += 1;
      }
    });

    return {
      correct,
      total: TOTAL,
      percent: Math.round((correct / TOTAL) * 100),
      byLevel
    };
  }

  function confirmSubmit() {
    const n = answeredCount();
    if (n < TOTAL) {
      const ok = window.confirm(
        `You have answered ${n} of ${TOTAL} questions. Unanswered questions will be marked incorrect. Submit anyway?`
      );
      if (!ok) return;
    }
    submitQuiz();
  }

  function submitQuiz() {
    state.submitted = true;
    state.score = computeScore();
    renderResults();
    showScreen(els.resultsScreen);
    els.resultsScreen.focus?.();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderResults() {
    const s = state.score;
    els.scorePercent.textContent = `${s.percent}%`;
    els.scoreDetail.textContent = `${s.correct} of ${s.total} correct`;

    els.levelBreakdown.innerHTML = "";
    Object.keys(s.byLevel)
      .map(Number)
      .sort((a, b) => a - b)
      .forEach((level) => {
        const row = s.byLevel[level];
        const div = document.createElement("div");
        div.className = "level-row";
        div.innerHTML = `<span>Level ${level}: ${row.name}</span><strong>${row.correct}/${row.total}</strong>`;
        els.levelBreakdown.appendChild(div);
      });
  }

  function renderReview() {
    els.reviewList.innerHTML = "";

    QUIZ_QUESTIONS.forEach((q, i) => {
      const given = state.answers[q.id] || [];
      const ok = isCorrect(q);
      const unanswered = given.length === 0;

      const item = document.createElement("article");
      item.className =
        "review-item " + (unanswered ? "unanswered" : ok ? "correct" : "incorrect");
      item.id = `review-q-${q.id}`;

      const statusBadge = unanswered
        ? '<span class="badge badge-miss">Unanswered</span>'
        : ok
          ? '<span class="badge badge-ok">Correct</span>'
          : '<span class="badge badge-bad">Incorrect</span>';

      const meta = document.createElement("div");
      meta.className = "review-meta";
      meta.innerHTML = `${statusBadge}<span>Question ${i + 1}</span><span>Level ${q.level}: ${q.levelName}</span>`;

      const h3 = document.createElement("h3");
      h3.textContent = q.title;

      item.appendChild(meta);
      item.appendChild(h3);

      if (q.code) {
        const pre = document.createElement("pre");
        pre.className = "code-block";
        pre.textContent = q.code;
        item.appendChild(pre);
      }

      const prompt = document.createElement("p");
      prompt.textContent = q.prompt;
      item.appendChild(prompt);

      const ul = document.createElement("ul");
      ul.className = "review-answers";

      q.options.forEach((opt) => {
        const li = document.createElement("li");
        const isRight = q.correct.includes(opt.id);
        const chosen = given.includes(opt.id);

        if (isRight) li.classList.add("is-correct");
        if (chosen) li.classList.add("user-choice");
        if (chosen && !isRight) li.classList.add("is-wrong-choice");

        const marks = [];
        if (isRight) marks.push("✓ correct");
        if (chosen) marks.push("your answer");
        const markText = marks.length ? ` (${marks.join(", ")})` : "";

        li.textContent = `${opt.id.toUpperCase()}. ${opt.text}${markText}`;
        ul.appendChild(li);
      });
      item.appendChild(ul);

      const concept = document.createElement("p");
      concept.className = "concept";
      concept.textContent = `Concept: ${q.concept}`;
      item.appendChild(concept);

      const expl = document.createElement("p");
      expl.className = "explanation";
      expl.textContent = q.explanation;
      item.appendChild(expl);

      const wrongIds = q.options
        .map((o) => o.id)
        .filter((id) => !q.correct.includes(id) && q.whyWrong && q.whyWrong[id]);

      if (wrongIds.length) {
        const whyList = document.createElement("ul");
        whyList.className = "why-wrong";
        wrongIds.forEach((id) => {
          const li = document.createElement("li");
          li.textContent = `${id.toUpperCase()}: ${q.whyWrong[id]}`;
          whyList.appendChild(li);
        });
        item.appendChild(whyList);
      }

      els.reviewList.appendChild(item);
    });
  }

  function startQuiz() {
    state.index = 0;
    state.answers = Object.create(null);
    state.checked = Object.create(null);
    state.submitted = false;
    state.score = null;
    showScreen(els.quizScreen);
    renderQuestion();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function goPrev() {
    if (state.index > 0) {
      state.index -= 1;
      renderQuestion();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function goNext() {
    if (state.index < TOTAL - 1) {
      state.index += 1;
      renderQuestion();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function bindEvents() {
    els.startBtn.addEventListener("click", startQuiz);
    els.prevBtn.addEventListener("click", goPrev);
    els.nextBtn.addEventListener("click", goNext);
    els.checkBtn.addEventListener("click", checkCurrentAnswer);
    els.submitBtn.addEventListener("click", confirmSubmit);
    els.reviewBtn.addEventListener("click", () => {
      renderReview();
      showScreen(els.reviewScreen);
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
    els.backResultsBtn.addEventListener("click", () => {
      showScreen(els.resultsScreen);
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
    els.retryBtn.addEventListener("click", startQuiz);
    els.retryFromReviewBtn.addEventListener("click", startQuiz);

    document.addEventListener("keydown", (e) => {
      if (els.quizScreen.hidden) return;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        goPrev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goNext();
      }
    });
  }

  function validateBank() {
    if (!Array.isArray(QUIZ_QUESTIONS) || QUIZ_QUESTIONS.length !== 50) {
      console.error(`Expected 50 questions, found ${QUIZ_QUESTIONS && QUIZ_QUESTIONS.length}`);
    }
    const ids = new Set();
    QUIZ_QUESTIONS.forEach((q) => {
      if (ids.has(q.id)) console.error("Duplicate id", q.id);
      ids.add(q.id);
      q.correct.forEach((c) => {
        if (!q.options.some((o) => o.id === c)) {
          console.error(`Q${q.id}: correct id ${c} not in options`);
        }
      });
    });
  }

  function init() {
    if (typeof QUIZ_QUESTIONS === "undefined") {
      document.body.innerHTML =
        "<p style='padding:2rem;font-family:sans-serif'>Failed to load questions.js</p>";
      return;
    }
    cacheElements();
    validateBank();
    bindEvents();
    showScreen(els.startScreen);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
