export interface MemeTemplate {
    id: string;
    name: string;
    lines: number;
    overlays: number;
    styles: string[];
    blank: string;
    example: {
        url: string;
    };
    source: string;
    _self: string;
}
export interface MemeResult {
    /** Direct URL to the generated meme image (PNG) */
    url: string;
    /** The template id used, if applicable */
    templateId?: string;
}
export interface SubredditMemeResult {
    /** Direct URL to the meme image */
    url: string;
    /** Post title */
    title: string;
    /** Post URL on Reddit */
    postLink: string;
    /** Subreddit it came from */
    subreddit: string;
    /** Upvotes */
    ups: number;
    /** Author username */
    author: string;
}
export interface MemeClientConfig {
    /** Override the memegen.link base URL. Defaults to https://api.memegen.link */
    baseURL?: string;
    /** Request timeout in ms. Defaults to 10 000 */
    timeout?: number;
}
//# sourceMappingURL=types.d.ts.map