import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { nanoid } from 'nanoid';
import { markdownToHtml } from "./markdown.service.js";

const DATA_DIR = process.env.DATA_DIR || './data';
const NOTES_DIR = path.join(DATA_DIR, 'notes');
const INDEX_FILE = path.join(DATA_DIR, 'notes.index.json');

function readIndex() {
    if (!fs.existsSync(INDEX_FILE)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
        fs.mkdirSync(NOTES_DIR, { recursive: true });
        fs.writeFileSync(INDEX_FILE, '[]', 'utf8');
    }
    return JSON.parse(fs.readFileSync(INDEX_FILE, 'utf8'));
}

function writeIndex(index) {
    fs.writeFileSync(INDEX_FILE, JSON.stringify(index, null, 2), 'utf8');
}

export async function saveNoteFromText(text, title = 'Untitled') {
    const id = nanoid();
    const filename = `${id}.md`;
    const filePath = path.join(NOTES_DIR, filename);

    await fsp.mkdir(NOTES_DIR, { recursive: true });
    await fsp.writeFile(filePath, text, 'utf8');

    const index = readIndex();
    const note = {
        id,
        title,
        filename,
        createdAt: new Date().toISOString()
    };
    index.push(note);
    writeIndex(index);

    return note;
}

export async function listNotes() {
    return readIndex();
}

export async function getNoteById(id) {
    const index = readIndex();
    const note = index.find(n => n.id === id);
    if (!note) return null;

    const filePath = path.join(NOTES_DIR, note.filename);
    const content = await fsp.readFile(filePath, 'utf8');
    return { ...note, content };
}

export async function renderNoteHtml(id) {
    const note = await getNoteById(id);
    if (!note) return null;
    return markdownToHtml(note.content);
}
