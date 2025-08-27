Markdown Note‑taking App (Node.js + Express)

A simple REST API that lets users upload Markdown notes, run a lightweight grammar/spell check, save
notes, list them, and render to HTML.

✨ Features

• Upload Markdown as a file (multipart/form-data) or raw text (JSON).
• Grammar/Spell check endpoint (basic, offline via dictionaries; supports
• Save notes to disk with metadata.
• List saved notes.
• Render Markdown → sanitized HTML.

📁 Project Structure

    markdown-notes-api/
    ├─ package.json
    ├─ README.md
    ├─ .env.example
    ├─ src/
    │  ├─ app.js
    │  ├─ routes/
    │  │  ├─ notes.routes.js
    │  │  └─ grammar.routes.js
    │  ├─ services/
    │  │  ├─ markdown.service.js
    │  │  ├─ grammar.service.js
    │  │  └─ storage.service.js
    │  └─ utils/
    │     └─ id.js
    ├─ data/
    │  ├─ notes/           # stored markdown files
    │  └─ notes.index.json # metadata index
    └─ test.rest           # sample HTTP requests (for VS Code REST Client)