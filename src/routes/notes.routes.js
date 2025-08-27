import { Router } from "express";
import multer from "multer";
import path from "node:path";
import fs from 'node:fs';
import { saveNoteFromText, listNotes, getNoteById, renderNoteHtml } from '../services/storage.service.js';

const router = Router();

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const dir = path.join(process.env.DATA_DIR || './data', 'notes' );
        cb(null, dir);
    },
    filename: (req, file, cb) => {
        const timestamp = Date.now();
        const base = path.parse(file.originalname).name;
        cb(null, `${base}-${timestamp}.md`);
    }
});

const upload = multer({
    storage,
    fileFilter: (req, file, cb) => {
        if (file.mimetype === 'text/markdown' ||
            file.originalname.endsWith('.md')) return cb(null, true);
                cb(new Error('Only Markdown files are allowed (.md or text)'));
        },
        limits: {
            fileSize: 2 * 1024 * 1024
        }
});

router.post('/', async (req, res,next) => {
    if (req.is('multipart/form-data')) return next();

    const {title, text} = req.body || {};
    if (!text) return res.status(400).json({error: 'text is required'});

    try {
        const note = await saveNoteFromText(text, title);
        res.status(201).json(note);
    } catch (error) {
        console.log(error);
        res.status(500).json({error: 'failed to save note'});
    }
}, upload.single('file'), async (req, res) => {

    try {
        const items = await listNotes();
        res.json(items);
    } catch (error) {
        console.log(error);
        res.status(500).json({error: 'failed to list notes'});
    }
});

router.get('/:id', async (req, res) => {
    try {
        const note = await getNoteById(req.params.id);
        if (!note) return res.status(404).json({error: 'note not found'});
        res.type('text/markdown').send(note.content);
    } catch (error) {
        console.log(error);
        res.status(500).json({error: 'failed to get note'});
    }
});

router.get('/:id/html', async (req, res) => {
    try {
        const html = await renderNoteHtml(req.params.id);
        if (!html) return res.status(404).json({error: 'note not found'});
        res.type('text/html').send(html);
    } catch (error) {
        console.log(error);
        res.status(500).json({error: 'failed to get note'});
    }
});

export default router;