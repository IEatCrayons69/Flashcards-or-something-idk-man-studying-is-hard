(() => {
  const $ = id => document.getElementById(id);
  let cards = [];
  let current = 0;
  let flipped = false;
  let filename = "";
  let answered = new Map();

  const isTouch = window.matchMedia("(hover: none)").matches;

  const title = $("deckTitle");
  const studyArea = $("studyArea");
  const emptyState = $("emptyState");
  const card = $("flashcard");
  const content = $("cardContent");
  const sideLabel = $("sideLabel");
  const hint = $("cardHint");
  const feedback = $("feedback");

  $("tip").textContent = isTouch
    ? "Tip: swipe the card left or right to move between cards."
    : "Tip: use ← → to navigate and Space to flip.";

  function getAnswer(item) {
    if (typeof item.answer === "string" && item.answer.trim()) return item.answer;
    if (Array.isArray(item.options) && Number.isInteger(item.answerIndex)) {
      return item.options[item.answerIndex] ?? "Answer not provided";
    }
    return "No answer provided in this card.";
  }

  function render() {
    if (!cards.length) return;
    const item = cards[current];
    $("position").textContent = `Card ${current + 1} of ${cards.length}`;
    updateProgress();
    $("prevBtn").disabled = current === 0;
    $("nextBtn").disabled = current === cards.length - 1;
    sideLabel.textContent = flipped ? "Answer" : "Question";
    content.textContent = flipped ? getAnswer(item) : item.question;
    hint.textContent = flipped
      ? (isTouch ? "Tap card to see question" : "Click card or press Space to see question")
      : (isTouch ? "Tap card to reveal" : "Click card or press Space to reveal");
    $("flipBtn").textContent = flipped ? "Show question" : "Reveal answer";
    feedback.textContent = "";

    // Multiple choice is shown on the question side when options exist.
    const oldOptions = document.querySelector(".options");
    if (oldOptions) oldOptions.remove();
    if (!flipped && Array.isArray(item.options) && item.options.length) {
      const options = document.createElement("div");
      options.className = "options";
      item.options.forEach((option, index) => {
        const btn = document.createElement("button");
        btn.className = "option";
        btn.textContent = `${String.fromCharCode(65 + index)}. ${option}`;
        btn.addEventListener("click", event => {
          event.stopPropagation();
          const correct = index === item.answerIndex;
          options.querySelectorAll("button").forEach((b, i) => {
            b.disabled = true;
            if (i === item.answerIndex) b.classList.add("correct");
            else if (i === index && !correct) b.classList.add("incorrect");
          });
          feedback.textContent = correct ? "✓ Correct!" : `Not quite. Correct answer: ${getAnswer(item)}`;
          answered.set(current, true);
          updateProgress();
        });
        options.appendChild(btn);
      });
      card.appendChild(options);
    }
  }

  function updateProgress() {
    const percent = Math.round((answered.size / cards.length) * 100);
    $("progressText").textContent = `${percent}% reviewed`;
    $("progressBar").style.width = `${percent}%`;
  }

  function flip() { flipped = !flipped; render(); }
  function go(delta) {
    const next = current + delta;
    if (next < 0 || next >= cards.length) return;
    current = next; flipped = false; render();
    window.scrollTo({ top: 0 });
  }

  function loadDeck(data, name) {
    if (!Array.isArray(data) || data.length === 0) {
      throw new Error("Your JSON must be a non-empty array of flashcards.");
    }
    const valid = data.every(item => item && typeof item === "object" &&
      typeof item.question === "string" && item.question.trim());
    if (!valid) throw new Error('Each card needs a non-empty "question" field.');
    cards = data;
    current = 0;
    flipped = false;
    filename = name;
    answered = new Map();
    title.textContent = filename;
    document.title = `${filename} — Flashcards`;
    studyArea.hidden = false;
    emptyState.hidden = true;
    render();
  }

  $("fileInput").addEventListener("change", async event => {
    const file = event.target.files?.[0];
    if (!file) return;
    $("error").textContent = "";
    try {
      const parsed = JSON.parse(await file.text());
      loadDeck(parsed, file.name);
    } catch (err) {
      $("error").textContent = `Could not load file: ${err.message}`;
    }
    event.target.value = "";
  });

  // ----- Card interactions -----
  card.addEventListener("click", event => {
    if (!event.target.closest(".option")) flip();
  });
  card.addEventListener("keydown", event => {
    if (event.key === " " || event.key === "Enter") { event.preventDefault(); flip(); }
  });

  // Swipe left = next, swipe right = previous (mobile)
  let touchX = 0, touchY = 0, touching = false;
  card.addEventListener("touchstart", event => {
    if (event.touches.length !== 1) { touching = false; return; }
    touching = true;
    touchX = event.touches[0].clientX;
    touchY = event.touches[0].clientY;
  }, { passive: true });
  card.addEventListener("touchend", event => {
    if (!touching) return;
    touching = false;
    const t = event.changedTouches[0];
    const dx = t.clientX - touchX;
    const dy = t.clientY - touchY;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      event.preventDefault(); // stop the follow-up click from flipping the card
      go(dx < 0 ? 1 : -1);
    }
  });

  $("flipBtn").addEventListener("click", flip);
  $("prevBtn").addEventListener("click", () => go(-1));
  $("nextBtn").addEventListener("click", () => go(1));
  $("shuffleBtn").addEventListener("click", () => {
    if (cards.length < 2) return;
    let next = current;
    while (next === current) next = Math.floor(Math.random() * cards.length);
    current = next; flipped = false; render();
  });
  document.addEventListener("keydown", event => {
    if (event.target.matches("input, textarea, button, label")) return;
    if (event.key === "ArrowRight") go(1);
    if (event.key === "ArrowLeft") go(-1);
    if (event.key === " ") { event.preventDefault(); flip(); }
  });

  // Automatically load the bundled sample deck on first visit.
  fetch("./flashcards.json")
    .then(response => { if (!response.ok) throw new Error("No bundled deck"); return response.json(); })
    .then(data => loadDeck(data, "flashcards.json"))
    .catch(() => {});
})();
