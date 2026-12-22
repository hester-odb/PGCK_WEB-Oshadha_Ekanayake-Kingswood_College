import { NotFoundError } from '../domain/errors/AppError.js';
/**
 * Encapsulates saved heritage collection logic for a given client identity.
 */
export class BookmarkService {
    #bookmarkRepository;
    #heritageRepository;
    constructor(bookmarkRepository, heritageRepository) {
        this.#bookmarkRepository = bookmarkRepository;
        this.#heritageRepository = heritageRepository;
    }
    async getCollection(clientId) {
        const slugs = await this.#bookmarkRepository.getSlugs(clientId);
        const entries = [];
        for (const slug of slugs) {
            const entry = await this.#heritageRepository.findBySlug(slug);
            if (entry)
                entries.push(entry);
        }
        return { slugs, entries };
    }
    async add(clientId, slug) {
        const exists = await this.#heritageRepository.exists(slug);
        if (!exists) {
            throw new NotFoundError('Heritage story', slug);
        }
        return this.#bookmarkRepository.add(clientId, slug);
    }
    async remove(clientId, slug) {
        return this.#bookmarkRepository.remove(clientId, slug);
    }
}
//# sourceMappingURL=BookmarkService.js.map