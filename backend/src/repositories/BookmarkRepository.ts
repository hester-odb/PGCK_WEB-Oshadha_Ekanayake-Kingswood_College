import path from 'node:path';
import type { BookmarkRecord } from '../domain/entities/types.js';
import { JsonDataStore } from './JsonDataStore.js';

/**
 * Encapsulates client-scoped saved collection bookmarks.
 */
export class BookmarkRepository {
  readonly #store: JsonDataStore<Record<string, BookmarkRecord>>;

  constructor(dataDir: string) {
    this.#store = new JsonDataStore<Record<string, BookmarkRecord>>(
      path.join(dataDir, 'bookmarks.json'),
      () => ({}),
    );
  }

  public async getSlugs(clientId: string): Promise<string[]> {
    const map = await this.#store.read();
    return [...(map[clientId]?.slugs ?? [])];
  }

  public async add(clientId: string, slug: string): Promise<string[]> {
    let nextSlugs: string[] = [];
    await this.#store.update((map) => {
      const existing = map[clientId]?.slugs ?? [];
      nextSlugs = existing.includes(slug) ? [...existing] : [slug, ...existing];
      map[clientId] = {
        clientId,
        slugs: nextSlugs,
        updatedAt: new Date().toISOString(),
      };
      return map;
    });
    return nextSlugs;
  }

  public async remove(clientId: string, slug: string): Promise<string[]> {
    let nextSlugs: string[] = [];
    await this.#store.update((map) => {
      const existing = map[clientId]?.slugs ?? [];
      nextSlugs = existing.filter((item) => item !== slug);
      map[clientId] = {
        clientId,
        slugs: nextSlugs,
        updatedAt: new Date().toISOString(),
      };
      return map;
    });
    return nextSlugs;
  }
}
