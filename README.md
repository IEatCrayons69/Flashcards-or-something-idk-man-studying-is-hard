# JSON Flashcard Study

A tiny flashcard app. No database, framework, or dependencies. Works on phones.

Files
- index.html      page structure
- styles.css      all styling (mobile-friendly)
- script.js       all behavior (flip, swipe, load JSON)
- flashcards.json bundled deck (loads automatically)

## Run it locally

   python -m http.server 8000
   then open http://localhost:8000

(Opening index.html by double-click works, but the bundled deck will not
auto-load in most browsers; use "Load JSON" instead.)

## Put it online (free)

Upload the whole folder to Cloudflare Pages, Netlify Drop, GitHub Pages, etc.
and open the link on your phone.

## Controls
- Desktop: click card / Space to flip, arrow keys to move
- Phone: tap card to flip, swipe left/right to move

## JSON format

An array of objects. Each card needs `question`. Optional: `options`, `answerIndex` (zero-based), `answer`.

[
  { "question": "What is the normal balance of liability accounts?",
    "options": ["Credit", "Debit", "Zero balance"], "answerIndex": 0, "answer": "Credit" },
  { "question": "What does CRUD stand for?", "answer": "Create, Read, Update, Delete" }
]
