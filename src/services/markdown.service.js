import Markdown from 'markdown-it';
import sanitizeHtml from 'sanitize-html';

const md = new Markdown({
    html: false,
    linkify: true,
    typography: true
});

export function markdownToHtml(markdown) {
    const raw = md.render(markdown || '');

    const clean = sanitizeHtml(raw, {
        allowedTags: sanitizeHtml.defaults.allowedTags.concat([ 'img', 'h1',
        'h2', 'h3', 'pre', 'code' ]),
        allowedAttributes: {
            a: ['href', 'name', 'target', 'rel'],
            img: ['src', 'alt']
        },
        allowedSchemes: [ 'http', 'https', 'mailto' ]
    });
    return clean;
}