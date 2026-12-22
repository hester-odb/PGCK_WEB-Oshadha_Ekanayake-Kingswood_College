import path from 'node:path';
import { JsonDataStore } from './JsonDataStore.js';
/**
 * Encapsulates client-scoped saved collection bookmarks.
 */
export class BookmarkRepository {
    #store;
    constructor(dataDir) {
        this.#store = new JsonDataStore(path.join(dataDir, 'bookmarks.json'), () => ({}));
    }
    async getSlugs(clientId) {
        const map = await this.#store.read();
        return [...(map[clientId]?.slugs ?? [])];
    }
    async add(clientId, slug) {
        let nextSlugs = [];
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
    async remove(clientId, slug) {
        let nextSlugs = [];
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
//# sourceMappingURL=BookmarkRepository.js.map