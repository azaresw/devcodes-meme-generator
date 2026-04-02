/**
 * devcodes-meme-generator
 * Turn any image into a meme, pull from a subreddit, or generate from a named template.
 * Template/image generation powered by memegen.link — no API key required.
 * Subreddit fetching powered by meme-api.com — no API key required.
 */
import type { MemeTemplate, MemeResult, MemeClientConfig, SubredditMemeResult } from './types';
export declare class MemeClient {
    private http;
    private memeApiHttp;
    private base;
    constructor(config?: MemeClientConfig);
    /**
     * Fetch a random meme from a subreddit (or "memes" if not in safe list).
     * Falls back to a second attempt if the first result is NSFW/spoiler.
     *
     * @example
     *   await client.fromSubreddit('panda');
     *   await client.fromSubreddit(); // defaults to 'memes'
     */
    fromSubreddit(subreddit?: string): Promise<SubredditMemeResult>;
    /**
     * Search for meme templates by keyword.
     * Returns an array of matching templates sorted by relevance.
     */
    searchTemplates(query: string): Promise<MemeTemplate[]>;
    /**
     * Generate a meme from a named template.
     * `template` can be an exact template ID (e.g. "buzz") or a search term (e.g. "panda").
     * `lines` fills the text regions top → bottom (most templates have 2 lines).
     *
     * @example
     *   await client.fromTemplate('buzz', ['When you', 'write clean code']);
     *   await client.fromTemplate('panda'); // uses template default text
     */
    fromTemplate(template: string, lines?: string[]): Promise<MemeResult>;
    /**
     * Add meme text to any image URL (custom background).
     * Uses the memegen.link custom background endpoint.
     *
     * @example
     *   client.fromImage('https://example.com/cat.jpg', ['top text', 'bottom text']);
     */
    fromImage(imageUrl: string, lines?: string[]): MemeResult;
}
/** Create a new MemeClient instance */
export declare function createMemeClient(config?: MemeClientConfig): MemeClient;
/**
 * Generate a meme from a template name or ID.
 * @example fromTemplate('panda', ['top text', 'bottom text'])
 */
export declare function fromTemplate(template: string, lines?: string[]): Promise<MemeResult>;
/**
 * Add meme text to a custom image URL.
 * @example fromImage('https://example.com/cat.jpg', ['top', 'bottom'])
 */
export declare function fromImage(imageUrl: string, lines?: string[]): MemeResult;
/**
 * Fetch a random meme from a subreddit using the default client.
 * @example fromSubreddit('panda')
 */
export declare function fromSubreddit(subreddit?: string): Promise<SubredditMemeResult>;
export { MemeTemplate, MemeResult, MemeClientConfig, SubredditMemeResult } from './types';
export declare const version = "1.0.0";
export declare const packageName = "devcodes-meme-generator";
//# sourceMappingURL=index.d.ts.map