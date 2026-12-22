import path from 'node:path';
import { JsonDataStore } from './JsonDataStore.js';
/**
 * Encapsulates persistence for community heritage preservation submissions.
 */
export class SubmissionRepository {
    #store;
    constructor(dataDir) {
        this.#store = new JsonDataStore(path.join(dataDir, 'submissions.json'), () => []);
    }
    async findAll(status) {
        const items = await this.#store.read();
        const filtered = status ? items.filter((item) => item.status === status) : items;
        return filtered.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }
    async findById(id) {
        const items = await this.#store.read();
        return items.find((item) => item.id === id) ?? null;
    }
    async create(submission) {
        await this.#store.update((current) => [submission, ...current]);
        return structuredClone(submission);
    }
    async updateStatus(id, status, promotedSlug) {
        let updated = null;
        await this.#store.update((current) => current.map((item) => {
            if (item.id !== id)
                return item;
            updated = {
                ...item,
                status,
                ...(promotedSlug ? { promotedSlug } : {}),
            };
            return updated;
        }));
        return updated;
    }
}
//# sourceMappingURL=SubmissionRepository.js.map