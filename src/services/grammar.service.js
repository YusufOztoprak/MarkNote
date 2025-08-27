import nspell from "nspell";
import { readFile } from "node:fs/promises";
import path from "node:path";

let dicts = {};

function resolveDictFiles(lang) {
    if (lang === "tr") {
        return {
            aff: require.resolve("dictionary-tr/index.aff"),
            dic: require.resolve("dictionary-tr/index.dic"),
        };
    } else {
        return {
            aff: require.resolve("dictionary-en/index.aff"),
            dic: require.resolve("dictionary-en/index.dic"),
        };
    }
}

async function loadDictionary(lang = "tr") {
    if (dicts[lang]) return dicts[lang];

    const { aff, dic } = resolveDictFiles(lang);
    const [affBuf, dicBuf] = await Promise.all([
        readFile(aff, "utf8"),
        readFile(dic, "utf8"),
    ]);

    dicts[lang] = nspell(affBuf, dicBuf);
    return dicts[lang];
}

export async function checkText(text, lang = "tr") {
    const speller = await loadDictionary(lang);

    const tokens = text.match(/\p{L}+/gu) || [];

    const issues = [];
    let offset = 0;

    for (const token of tokens) {
        const idx = text.indexOf(token, offset);
        offset = idx + token.length;

        if (!speller.correct(token)) {
            issues.push({
                word: token,
                offset: idx,
                length: token.length,
                suggestions: speller.suggest(token).slice(0, 5),
            });
        }
    }

    const grammarHints = [];
    if (/  +/.test(text))
        grammarHints.push("Multiple spaces detected. Consider using a single space.");
    if (/[A-Za-zÇĞİÖŞÜçğıöşü]\s*$/.test(text.trim()))
        grammarHints.push("Sentence may be missing end punctuation.");

    return { lang, issues, hints: grammarHints };
}
