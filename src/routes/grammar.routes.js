import { Router } from 'express';
import { checkText } from '../services/grammar.service.js'

const router = new Router();

router.post('/grammar-check', async (req, res) => {
    const { text, lang = 'en' } = req.body || {};
    if (!text || typeof text !== 'string') {
        return res.status(400).json({ error: 'Missing required fields' });
    }
    try {
        const result = await checkText(text, lang);
        res.json(result);
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: 'grammar check failed' });
    }
});

export default router;