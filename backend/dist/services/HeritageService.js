import { NotFoundError } from '../domain/errors/AppError.js';
/**
 * Encapsulates heritage archive business logic, regional aggregation, and story lookup.
 */
export class HeritageService {
    #repository;
    constructor(repository) {
        this.#repository = repository;
    }
    async listEntries(filter) {
        return this.#repository.findAll(filter);
    }
    async getFeatured(limit = 4) {
        return this.#repository.findFeatured(limit);
    }
    async getBySlug(slug) {
        const entry = await this.#repository.findBySlug(slug);
        if (!entry) {
            throw new NotFoundError('Heritage story', slug);
        }
        const related = await this.#repository.findRelated(entry, 3);
        return { entry, related };
    }
    async getRegionSummaries() {
        const entries = await this.#repository.findAll({ sort: 'risk' });
        const grouped = new Map();
        for (const entry of entries) {
            const list = grouped.get(entry.region) ?? [];
            list.push(entry);
            grouped.set(entry.region, list);
        }
        return Array.from(grouped.entries())
            .map(([region, items]) => {
            const states = Array.from(new Set(items.map((item) => item.state))).sort();
            const endangeredCount = items.filter((item) => item.preservationStatus === 'endangered').length;
            return {
                region,
                states,
                count: items.length,
                endangeredCount,
                highlights: items.slice(0, 3).map((item) => item.title),
                entries: items.map((item) => ({
                    slug: item.slug,
                    title: item.title,
                    category: item.category,
                    state: item.state,
                    preservationStatus: item.preservationStatus,
                    imageUrl: item.imageUrl,
                    coordinates: item.coordinates,
                })),
            };
        })
            .sort((a, b) => b.count - a.count);
    }
}
//# sourceMappingURL=HeritageService.js.map