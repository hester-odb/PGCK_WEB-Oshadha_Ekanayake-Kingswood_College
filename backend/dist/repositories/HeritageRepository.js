import path from 'node:path';
import { JsonDataStore } from './JsonDataStore.js';
const RISK_RANK = {
    endangered: 0,
    vulnerable: 1,
    thriving: 2,
};
/**
 * Encapsulates persistence and querying for curated and community-promoted heritage entries.
 */
export class HeritageRepository {
    #store;
    constructor(dataDir) {
        this.#store = new JsonDataStore(path.join(dataDir, 'heritage.json'), () => []);
    }
    async findAll(filter = {}) {
        const entries = await this.#store.read();
        const normalizedSearch = filter.search?.trim().toLowerCase();
        const normalizedState = filter.state?.trim().toLowerCase();
        const normalizedRegion = filter.region?.trim().toLowerCase();
        const filtered = entries.filter((entry) => {
            if (filter.category && entry.category !== filter.category)
                return false;
            if (filter.status && entry.preservationStatus !== filter.status)
                return false;
            if (normalizedState && entry.state.toLowerCase() !== normalizedState)
                return false;
            if (normalizedRegion && entry.region.toLowerCase() !== normalizedRegion)
                return false;
            if (normalizedSearch) {
                const haystack = [
                    entry.title,
                    entry.subtitle,
                    entry.summary,
                    entry.state,
                    entry.region,
                    entry.era,
                    ...entry.tags,
                ]
                    .join(' ')
                    .toLowerCase();
                if (!haystack.includes(normalizedSearch))
                    return false;
            }
            return true;
        });
        return this.#sortEntries(filtered, filter.sort);
    }
    async findFeatured(limit = 4) {
        const entries = await this.#store.read();
        const featured = entries.filter((entry) => entry.featured);
        return featured.slice(0, limit);
    }
    async findBySlug(slug) {
        const entries = await this.#store.read();
        return entries.find((entry) => entry.slug === slug) ?? null;
    }
    async findRelated(entry, limit = 3) {
        const entries = await this.#store.read();
        return entries
            .filter((candidate) => candidate.slug !== entry.slug)
            .map((candidate) => ({
            candidate,
            score: (candidate.category === entry.category ? 3 : 0) +
                (candidate.region === entry.region ? 2 : 0) +
                candidate.tags.filter((tag) => entry.tags.includes(tag)).length,
        }))
            .sort((a, b) => b.score - a.score)
            .slice(0, limit)
            .map((item) => item.candidate);
    }
    async exists(slug) {
        const entries = await this.#store.read();
        return entries.some((entry) => entry.slug === slug);
    }
    async add(entry) {
        await this.#store.update((current) => [entry, ...current]);
        return structuredClone(entry);
    }
    #sortEntries(entries, sort = 'risk') {
        const copy = [...entries];
        switch (sort) {
            case 'title':
                return copy.sort((a, b) => a.title.localeCompare(b.title));
            case 'oldest':
                return copy.sort((a, b) => a.periodYear - b.periodYear);
            case 'newest':
                return copy.sort((a, b) => b.periodYear - a.periodYear);
            case 'risk':
            default:
                return copy.sort((a, b) => {
                    const rankDiff = RISK_RANK[a.preservationStatus] - RISK_RANK[b.preservationStatus];
                    return rankDiff !== 0 ? rankDiff : a.preservationScore - b.preservationScore;
                });
        }
    }
}
//# sourceMappingURL=HeritageRepository.js.map