import express from "express";
import helmet from "helmet";
import dotenv from "dotenv";
import fs from "node:fs";
import path from "node:path";
import notesRoutes from "./routes/notes.routes.js";
import grammarRoutes from "./routes/grammar.routes.js";

dotenv.config();

const app = express();
app.use(helmet());
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));

const DATA_DIR = process.env.DATA_DIR || "./data";
const NOTES_DIR = path.join(DATA_DIR, "notes");

fs.mkdirSync(NOTES_DIR, { recursive: true });
const indexFile = path.join(DATA_DIR, "notes.index.json");
if (!fs.existsSync(indexFile)) {
    fs.writeFileSync(indexFile, "[]", "utf8");
}

app.get("/", (req, res) => {
    res.json({
        name: "MarkNote",
        version: "1.0.0",
        endpoints: {
            grammar: "POST /grammar-check",
            save_note: "POST /notes",
            list_notes: "GET /notes",
            get_note: "GET /notes/:id",
            render_html: "GET /notes/:id/html",
        },
    });
});

app.use("/", grammarRoutes);
app.use("/notes", notesRoutes);

app.use((err, req, res, next) => {
    console.error(err);
    res.status(err.status || 500).json({ error: err.message || "Internal Server Error" });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`\n Server running at http://localhost:${PORT}`));

