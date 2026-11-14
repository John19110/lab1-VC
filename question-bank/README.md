# Question Bank — How to use and extend

Interactive practice / exam / review system for the Eng Mina C/C++ notes.

## Open it

Serve the notes folder over HTTP (browsers block `fetch` of local JSON via `file://`):

```bash
cd "D:\iti\Foundimintals\eng mina notes"
python -m http.server 8080
```

Then open `http://localhost:8080/question-bank.html`.

From the course index or any note page topbar, use **Question Bank**.

## Modes

| Mode | Behavior |
|---|---|
| Practice | Filter by subject, topic, difficulty, type. Immediate feedback. |
| Exam | Randomized set, optional timer, answers revealed after submit. |
| Random | Mixed topics, session de-dupe, bias toward weak topics. |
| Review | Revisit answered / incorrect questions. |
| Performance | Accuracy by topic & difficulty; weak-topic list. |

Progress is stored in `localStorage` under `cpp-fundamentals-qbank-v1` (separate from note completion).

## Data layout

```
question-bank/
  data/
    manifest.json      # topic registry + storage key
    t01-computing.json
    ...
    t18-encapsulation.json
  README.md
```

Each topic file:

```json
{
  "topicId": "t13",
  "topic": "Pointers",
  "subject": "Both",
  "sourceFile": "3.4-Pointers.html",
  "questions": [ /* ... */ ]
}
```

## Question object

```json
{
  "id": "cpp-pointers-001",
  "subject": "C++",
  "topic": "Pointers",
  "subtopic": "Pointer Arithmetic",
  "difficulty": "medium",
  "type": "predict-output",
  "question": "What does this print?",
  "code": "int a[3] = {1,2,3};\nprintf(\"%d\", *(a+1));",
  "options": ["1", "2", "3", "Undefined behavior"],
  "correctAnswer": 1,
  "explanation": "...",
  "optionExplanations": ["...", "...", "...", "..."],
  "relatedConcepts": ["pointer arithmetic", "array decay"],
  "sourceTopic": "Pointers",
  "sourceFile": "3.4-Pointers.html",
  "languageStandard": "C++17"
}
```

### Allowed fields

- `difficulty`: `easy` | `medium` | `hard`
- `type`: `multiple-choice` | `true-false` | `predict-output` | `find-error` | `code-analysis` | `conceptual` | `compare-differentiate` | `practical-scenario`
- `correctAnswer`: **0-based** index into `options`
- `optionExplanations`: same length as `options`
- `code`: string or `null`
- Never treat undefined behavior as a guaranteed numeric output

## Add a question

1. Open the matching `tXX-*.json` file.
2. Append a question object with a unique `id` (e.g. `cpp-pointers-038`).
3. Keep `optionExplanations.length === options.length`.
4. Register nothing else if the topic already exists in `manifest.json`.

## Add a new topic

1. Create `question-bank/data/t19-mytopic.json` with the wrapper + questions.
2. Add an entry to `manifest.json` → `topics` (`id`, `file`, `topic`, `subject`, `sourceFile`, `phase`).
3. Reload the Question Bank page.

## Files that power the UI

| File | Role |
|---|---|
| `question-bank.html` | Shell / modes |
| `assets/js/qbank.js` | Engine (filter, session, exam, progress) |
| `assets/css/qbank.css` | Layout on top of `notes.css` tokens |
| `assets/js/notes.js` | Topbar link to Question Bank on note pages |
| `index.html` | Dashboard entry button |

Existing note quizzes (`.quiz` blocks) are unchanged.
