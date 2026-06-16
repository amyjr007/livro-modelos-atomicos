/* ============================================================
   MODELOS ATÔMICOS — Lógica da aplicação
   Navegação SPA + persistência em localStorage
   ============================================================ */

(function () {
  "use strict";

  // ---------- Constantes ----------
  const STORAGE_KEY = "modelos-atomicos:v1";
  const VIEWS = ["home", "ler", "chapter", "quiz", "resumo"];

  // ---------- Estado ----------
  const state = {
    view: "home",
    chapterId: null,
    pageIndex: 0,
    quizAnswers: {}, // { chapterId: { [qIndex]: optionIndex } }
    chaptersCompleted: {} // { chapterId: true }
  };

  // ---------- Persistência ----------
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      Object.assign(state, saved);
    } catch (err) {
      console.warn("Falha ao carregar estado:", err);
    }
  }

  function saveState() {
    try {
      const toSave = {
        view: state.view,
        chapterId: state.chapterId,
        pageIndex: state.pageIndex,
        quizAnswers: state.quizAnswers,
        chaptersCompleted: state.chaptersCompleted
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
    } catch (err) {
      console.warn("Falha ao salvar estado:", err);
    }
  }

  // ---------- Helpers ----------
  function $(sel, root) {
    return (root || document).querySelector(sel);
  }

  function $$(sel, root) {
    return Array.from((root || document).querySelectorAll(sel));
  }

  function getChapter(id) {
    return BOOK.chapters.find((c) => c.id === id) || null;
  }

  // ---------- Navegação entre views ----------
  function showView(name) {
    if (!VIEWS.includes(name)) name = "home";
    state.view = name;

    $$(".view").forEach((el) => {
      el.hidden = el.dataset.view !== name;
    });

    // Topbar visível em todas exceto home
    const topbar = $("#topbar");
    topbar.hidden = name === "home";

    // Rola pro topo ao trocar de view
    window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });

    saveState();
  }

  // ---------- Renderização: HOME ----------
  function renderHome() {
    const progressEl = $("#homeProgress");
    const completed = Object.keys(state.chaptersCompleted).length;
    const total = BOOK.chapters.length;

    if (completed > 0) {
      progressEl.hidden = false;
      progressEl.textContent = `Progresso: ${completed} de ${total} capítulos concluídos`;
    } else {
      progressEl.hidden = true;
    }
  }

  // ---------- Renderização: LER (lista de capítulos) ----------
  function renderChapterList() {
    const list = $("#chapterList");
    list.innerHTML = "";

    BOOK.chapters.forEach((ch) => {
      const done = !!state.chaptersCompleted[ch.id];
      const card = document.createElement("button");
      card.className = "chapter-card";
      card.type = "button";
      card.innerHTML = `
        <p class="chapter-card__num">Capítulo ${String(ch.num).padStart(2, "0")}</p>
        <h3 class="chapter-card__title">${escapeHTML(ch.title)}</h3>
        <p class="chapter-card__desc">${escapeHTML(ch.desc || "")}</p>
        <div class="chapter-card__meta">
          <span>${ch.pages.length} ${ch.pages.length === 1 ? "página" : "páginas"}</span>
          ${done ? '<span class="chapter-card__badge">Concluído</span>' : ""}
        </div>
      `;
      card.addEventListener("click", () => openChapter(ch.id));
      list.appendChild(card);
    });
  }

  // ---------- Renderização: CHAPTER ----------
  function openChapter(id, pageIndex) {
    const ch = getChapter(id);
    if (!ch) return;
    state.chapterId = id;
    state.pageIndex = Math.max(0, Math.min(pageIndex || 0, ch.pages.length - 1));
    showView("chapter");
    renderChapter();
  }

  function renderChapter() {
    const ch = getChapter(state.chapterId);
    if (!ch) {
      showView("ler");
      return;
    }

    const total = ch.pages.length;
    const idx = state.pageIndex;
    const page = ch.pages[idx];

    $("#chapterEyebrow").textContent = `Capítulo ${String(ch.num).padStart(2, "0")}`;
    $("#chapterTitle").textContent = ch.title;
    $("#topbarTitle").textContent = ch.title;
    $("#chapterPageCount").textContent = `Página ${idx + 1} de ${total}`;

    const pct = total > 1 ? ((idx + 1) / total) * 100 : 100;
    $("#chapterProgressBar").style.width = pct + "%";

    const pageEl = $("#chapterPage");
    pageEl.innerHTML = page ? page.html : "<p>Página não encontrada.</p>";

    // Botões de navegação
    const btnPrev = $("#btnPrevPage");
    const btnNext = $("#btnNextPage");
    btnPrev.disabled = idx === 0;

    const isLast = idx >= total - 1;
    btnNext.textContent = isLast ? "Concluir ›" : "Próxima ›";

    // Fim do capítulo
    const endEl = $("#chapterEnd");
    endEl.hidden = !(isLast && state.chaptersCompleted[ch.id]);

    saveState();
  }

  function nextPage() {
    const ch = getChapter(state.chapterId);
    if (!ch) return;
    if (state.pageIndex < ch.pages.length - 1) {
      state.pageIndex++;
      renderChapter();
    } else {
      // Última página — marca como concluído e mostra bloco final
      state.chaptersCompleted[ch.id] = true;
      saveState();
      $("#chapterEnd").hidden = false;
      window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
    }
  }

  function prevPage() {
    if (state.pageIndex > 0) {
      state.pageIndex--;
      renderChapter();
    }
  }

  // ---------- Renderização: QUIZ ----------
  function openQuiz(chapterId) {
    state.chapterId = chapterId;
    state.quizAnswers[chapterId] = {};
    showView("quiz");
    renderQuiz();
  }

  function renderQuiz() {
    const ch = getChapter(state.chapterId);
    if (!ch || !ch.quiz || ch.quiz.length === 0) {
      showView("ler");
      return;
    }

    $("#quizEyebrow").textContent = `Capítulo ${String(ch.num).padStart(2, "0")}`;
    $("#quizTitle").textContent = `Quiz — ${ch.title}`;
    $("#topbarTitle").textContent = `Quiz — ${ch.title}`;

    const body = $("#quizBody");
    body.hidden = false;
    body.innerHTML = "";

    $("#quizResult").hidden = true;

    ch.quiz.forEach((question, qIdx) => {
      const qEl = document.createElement("div");
      qEl.className = "quiz__question";
      qEl.innerHTML = `
        <p class="quiz__question-text">${qIdx + 1}. ${escapeHTML(question.q)}</p>
        <div class="quiz__options"></div>
        <div class="quiz__feedback" hidden></div>
      `;
      const optsEl = qEl.querySelector(".quiz__options");
      const fbEl = qEl.querySelector(".quiz__feedback");

      question.options.forEach((opt, oIdx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "quiz__option";
        btn.textContent = opt;
        btn.addEventListener("click", () => {
          // Bloqueia outras opções após responder
          const allOpts = optsEl.querySelectorAll(".quiz__option");
          allOpts.forEach((o) => {
            o.disabled = true;
            o.classList.remove("is-selected");
          });

          // Marca a escolhida
          if (oIdx === question.answer) {
            btn.classList.add("is-correct");
          } else {
            btn.classList.add("is-wrong");
            // destaca a correta
            const correctBtn = allOpts[question.answer];
            if (correctBtn) correctBtn.classList.add("is-correct");
          }

          state.quizAnswers[ch.id][qIdx] = oIdx;
          saveState();

          if (question.feedback) {
            fbEl.hidden = false;
            fbEl.textContent = question.feedback;
          }

          // Se todas respondidas, mostra resultado
          if (Object.keys(state.quizAnswers[ch.id]).length === ch.quiz.length) {
            showQuizResult();
          }
        });
        optsEl.appendChild(btn);
      });

      body.appendChild(qEl);
    });
  }

  function showQuizResult() {
    const ch = getChapter(state.chapterId);
    if (!ch) return;

    let score = 0;
    ch.quiz.forEach((q, qIdx) => {
      if (state.quizAnswers[ch.id][qIdx] === q.answer) score++;
    });

    $("#quizScore").textContent = `${score} / ${ch.quiz.length}`;
    $("#quizResult").hidden = false;
    $("#quizResult").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function retryQuiz() {
    if (!state.chapterId) return;
    state.quizAnswers[state.chapterId] = {};
    saveState();
    renderQuiz();
  }

  // ---------- Renderização: RESUMO ----------
  function renderSummary() {
    const el = $("#summaryContent");
    el.innerHTML = "";
    (BOOK.summary || []).forEach((item) => {
      const card = document.createElement("div");
      card.className = "summary__item";
      card.innerHTML = `
        <h3>${escapeHTML(item.title)}</h3>
        <p>${escapeHTML(item.text)}</p>
      `;
      el.appendChild(card);
    });
    $("#topbarTitle").textContent = "Resumo";
  }

  // ---------- Utilitário ----------
  function escapeHTML(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // ---------- Bind de eventos ----------
  function bindEvents() {
    // Navegação por [data-nav]
    document.addEventListener("click", (e) => {
      const target = e.target.closest("[data-nav]");
      if (!target) return;
      const view = target.dataset.nav;
      navigateTo(view);
    });

    // Botão voltar
    $("#btnBack").addEventListener("click", () => {
      // hierarquia simples: quiz → ler, chapter → ler, resumo → home, ler → home
      const backMap = {
        ler: "home",
        chapter: "ler",
        quiz: "ler",
        resumo: "home"
      };
      const target = backMap[state.view] || "home";
      navigateTo(target);
    });

    // Paginação do capítulo
    $("#btnPrevPage").addEventListener("click", prevPage);
    $("#btnNextPage").addEventListener("click", nextPage);

    // Ir pro quiz a partir do fim do capítulo
    $("#btnGoQuiz").addEventListener("click", () => {
      if (state.chapterId) openQuiz(state.chapterId);
    });

    // Refazer quiz
    $("#btnQuizRetry").addEventListener("click", retryQuiz);

    // Teclas de seta para navegar páginas do capítulo
    document.addEventListener("keydown", (e) => {
      if (state.view !== "chapter") return;
      if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      if (e.key === "ArrowRight") nextPage();
      if (e.key === "ArrowLeft") prevPage();
    });
  }

  function navigateTo(view) {
    switch (view) {
      case "home":
        showView("home");
        renderHome();
        break;
      case "ler":
        showView("ler");
        renderChapterList();
        $("#topbarTitle").textContent = "Capítulos";
        break;
      case "chapter":
        if (state.chapterId) {
          showView("chapter");
          renderChapter();
        } else {
          navigateTo("ler");
        }
        break;
      case "quiz":
        if (state.chapterId) openQuiz(state.chapterId);
        else navigateTo("ler");
        break;
      case "resumo":
        showView("resumo");
        renderSummary();
        break;
      default:
        showView("home");
    }
  }

  // ---------- Inicialização ----------
  function init() {
    loadState();
    bindEvents();

    // Ao recarregar, o usuário sempre reinicia na home
    // (o progresso está salvo, mas a navegação volta ao início)
    navigateTo("home");
    renderHome();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
