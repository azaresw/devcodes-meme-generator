"use strict";
/**
 * devcodes-meme-generator
 * Turn any image into a meme, pull from a subreddit, or generate from a named template.
 * Template/image generation powered by memegen.link — no API key required.
 * Subreddit fetching powered by meme-api.com — no API key required.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.packageName = exports.version = exports.MemeClient = void 0;
exports.createMemeClient = createMemeClient;
exports.fromTemplate = fromTemplate;
exports.fromImage = fromImage;
exports.fromSubreddit = fromSubreddit;
const devcodes_http_tool_1 = require("devcodes-http-tool");
const MEME_API_BASE = 'https://meme-api.com';
const SAFE_SUBS = new Set(['memes', 'dankmemes', 'programmerhumor', 'me_irl', 'shitposting', 'panda']);
const DEFAULT_BASE = 'https://api.memegen.link';
function encodeLines(lines) {
    return lines
        .map((l) => encodeURIComponent((l.trim() || '_').replace(/%20/g, '_')))
        .join('/');
}
class MemeClient {
    constructor(config = {}) {
        this.base = (config.baseURL ?? DEFAULT_BASE).replace(/\/$/, '');
        this.http = (0, devcodes_http_tool_1.create)({ baseURL: this.base, timeout: config.timeout ?? 10000 });
        this.memeApiHttp = (0, devcodes_http_tool_1.create)({ baseURL: MEME_API_BASE, timeout: config.timeout ?? 10000 });
    }
    /**
     * Fetch a random meme from a subreddit (or "memes" if not in safe list).
     * Falls back to a second attempt if the first result is NSFW/spoiler.
     *
     * @example
     *   await client.fromSubreddit('panda');
     *   await client.fromSubreddit(); // defaults to 'memes'
     */
    async fromSubreddit(subreddit = 'memes') {
        const sub = SAFE_SUBS.has(subreddit.toLowerCase()) ? subreddit.toLowerCase() : 'memes';
        const fetch = async () => {
            const { data } = await this.memeApiHttp.get(`/gimme/${sub}`);
            return data;
        };
        let post = await fetch();
        if (post.nsfw || post.spoiler) {
            post = await fetch();
            if (post.nsfw || post.spoiler) {
                throw new Error('Could not find a safe meme — try a different subreddit');
            }
        }
        return post;
    }
    /**
     * Search for meme templates by keyword.
     * Returns an array of matching templates sorted by relevance.
     */
    async searchTemplates(query) {
        const { data } = await this.http.get('/templates', {
            params: { filter: query, animated: 'false' },
        });
        return data;
    }
    /**
     * Generate a meme from a named template.
     * `template` can be an exact template ID (e.g. "buzz") or a search term (e.g. "panda").
     * `lines` fills the text regions top → bottom (most templates have 2 lines).
     *
     * @example
     *   await client.fromTemplate('buzz', ['When you', 'write clean code']);
     *   await client.fromTemplate('panda'); // uses template default text
     */
    async fromTemplate(template, lines = []) {
        let id = template;
        // If the string looks like a search term rather than a slug, resolve it
        if (/\s/.test(template) || !/^[a-z0-9_-]+$/i.test(template)) {
            const results = await this.searchTemplates(template);
            if (results.length === 0)
                throw new Error(`No meme template found for "${template}"`);
            id = results[0].id;
        }
        else {
            // Could still be a search term that happens to be slug-like — try exact first
            // If it fails the URL simply returns a 404 which devcodes-http-tool will throw
        }
        const textPath = lines.length > 0 ? encodeLines(lines) : '_';
        const url = `${this.base}/images/${id}/${textPath}.png`;
        return { url, templateId: id };
    }
    /**
     * Add meme text to any image URL (custom background).
     * Uses the memegen.link custom background endpoint.
     *
     * @example
     *   client.fromImage('https://example.com/cat.jpg', ['top text', 'bottom text']);
     */
    fromImage(imageUrl, lines = []) {
        const textPath = lines.length > 0 ? encodeLines(lines) : '_/_';
        const bg = encodeURIComponent(imageUrl);
        const url = `${this.base}/images/custom/${textPath}.png?background=${bg}`;
        return { url };
    }
}
exports.MemeClient = MemeClient;
// ── Convenience factory ───────────────────────────────────────
/** Create a new MemeClient instance */
function createMemeClient(config) {
    return new MemeClient(config);
}
// ── Default instance shortcuts ────────────────────────────────
const _default = new MemeClient();
/**
 * Generate a meme from a template name or ID.
 * @example fromTemplate('panda', ['top text', 'bottom text'])
 */
async function fromTemplate(template, lines) {
    return _default.fromTemplate(template, lines);
}
/**
 * Add meme text to a custom image URL.
 * @example fromImage('https://example.com/cat.jpg', ['top', 'bottom'])
 */
function fromImage(imageUrl, lines) {
    return _default.fromImage(imageUrl, lines);
}
/**
 * Fetch a random meme from a subreddit using the default client.
 * @example fromSubreddit('panda')
 */
async function fromSubreddit(subreddit) {
    return _default.fromSubreddit(subreddit);
}
exports.version = '1.0.0';
exports.packageName = 'devcodes-meme-generator';
//# sourceMappingURL=index.js.map