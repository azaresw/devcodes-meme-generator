/**
 * devcodes-meme-generator
 * Turn any image into a meme, pull from a subreddit, or generate from a named template.
 * Template/image generation powered by memegen.link — no API key required.
 * Subreddit fetching powered by meme-api.com — no API key required.
 */

import { create } from 'devcodes-http-tool';
import type { MemeTemplate, MemeResult, MemeClientConfig, SubredditMemeResult } from './types';

const MEME_API_BASE = 'https://meme-api.com';
const SAFE_SUBS = new Set(['memes', 'dankmemes', 'programmerhumor', 'me_irl', 'shitposting', 'panda']);

const DEFAULT_BASE = 'https://api.memegen.link';

function encodeLines(lines: string[]): string {
  return lines
    .map((l) => encodeURIComponent((l.trim() || '_').replace(/%20/g, '_')))
    .join('/');
}

export class MemeClient {
  private http: ReturnType<typeof create>;
  private memeApiHttp: ReturnType<typeof create>;
  private base: string;

  constructor(config: MemeClientConfig = {}) {
    this.base = (config.baseURL ?? DEFAULT_BASE).replace(/\/$/, '');
    this.http = create({ baseURL: this.base, timeout: config.timeout ?? 10_000 });
    this.memeApiHttp = create({ baseURL: MEME_API_BASE, timeout: config.timeout ?? 10_000 });
  }

  /**
   * Fetch a random meme from a subreddit (or "memes" if not in safe list).
   * Falls back to a second attempt if the first result is NSFW/spoiler.
   *
   * @example
   *   await client.fromSubreddit('panda');
   *   await client.fromSubreddit(); // defaults to 'memes'
   */
  async fromSubreddit(subreddit = 'memes'): Promise<SubredditMemeResult> {
    const sub = SAFE_SUBS.has(subreddit.toLowerCase()) ? subreddit.toLowerCase() : 'memes';
    const fetch = async () => {
      const { data } = await this.memeApiHttp.get<SubredditMemeResult>(`/gimme/${sub}`);
      return data;
    };
    let post = await fetch();
    if ((post as any).nsfw || (post as any).spoiler) {
      post = await fetch();
      if ((post as any).nsfw || (post as any).spoiler) {
        throw new Error('Could not find a safe meme — try a different subreddit');
      }
    }
    return post;
  }

  /**
   * Search for meme templates by keyword.
   * Returns an array of matching templates sorted by relevance.
   */
  async searchTemplates(query: string): Promise<MemeTemplate[]> {
    const { data } = await this.http.get<MemeTemplate[]>('/templates', {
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
  async fromTemplate(template: string, lines: string[] = []): Promise<MemeResult> {
    let id = template;

    // If the string looks like a search term rather than a slug, resolve it
    if (/\s/.test(template) || !/^[a-z0-9_-]+$/i.test(template)) {
      const results = await this.searchTemplates(template);
      if (results.length === 0) throw new Error(`No meme template found for "${template}"`);
      id = results[0].id;
    } else {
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
  fromImage(imageUrl: string, lines: string[] = []): MemeResult {
    const textPath = lines.length > 0 ? encodeLines(lines) : '_/_';
    const bg = encodeURIComponent(imageUrl);
    const url = `${this.base}/images/custom/${textPath}.png?background=${bg}`;
    return { url };
  }
}

// ── Convenience factory ───────────────────────────────────────

/** Create a new MemeClient instance */
export function createMemeClient(config?: MemeClientConfig): MemeClient {
  return new MemeClient(config);
}

// ── Default instance shortcuts ────────────────────────────────

const _default = new MemeClient();

/**
 * Generate a meme from a template name or ID.
 * @example fromTemplate('panda', ['top text', 'bottom text'])
 */
export async function fromTemplate(template: string, lines?: string[]): Promise<MemeResult> {
  return _default.fromTemplate(template, lines);
}

/**
 * Add meme text to a custom image URL.
 * @example fromImage('https://example.com/cat.jpg', ['top', 'bottom'])
 */
export function fromImage(imageUrl: string, lines?: string[]): MemeResult {
  return _default.fromImage(imageUrl, lines);
}

/**
 * Fetch a random meme from a subreddit using the default client.
 * @example fromSubreddit('panda')
 */
export async function fromSubreddit(subreddit?: string): Promise<SubredditMemeResult> {
  return _default.fromSubreddit(subreddit);
}

export { MemeTemplate, MemeResult, MemeClientConfig, SubredditMemeResult } from './types';

export const version = '1.0.0';
export const packageName = 'devcodes-meme-generator';
