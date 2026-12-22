import type { HeritageEntry } from '../domain/entities/types.js';
import { NotFoundError } from '../domain/errors/AppError.js';
import { BookmarkRepository } from '../repositories/BookmarkRepository.js';
import { HeritageRepository } from '../repositories/HeritageRepository.js';

/**
 * Encapsulates saved heritage collection logic for a given client identity.
 */
export class BookmarkService {
  readonly #bookmarkRepository: BookmarkRepository;
  readonly #heritageRepository: HeritageRepository;

  constructor(
    bookmarkRepository: BookmarkRepository,
    heritageRepository: HeritageRepository,
  ) {
    this.#bookmarkRepository = bookmarkRepository;
    this.#heritageRepository = heritageRepository;
  }

  public async getCollection(
    clientId: string,
  ): Promise<{ slugs: string[]; entries: HeritageEntry[] }> {
    const slugs = await this.#bookmarkRepository.getSlugs(clientId);
    const entries: HeritageEntry[] = [];
    for (const slug of slugs) {
      const entry = await this.#heritageRepository.findBySlug(slug);
      if (entry) entries.push(entry);
    }
    return { slugs, entries };
  }

  public async add(clientId: string, slug: string): Promise<string[]> {
    const exists = await this.#heritageRepository.exists(slug);
    if (!exists) {
      throw new NotFoundError('Heritage story', slug);
    }
    return this.#bookmarkRepository.add(clientId, slug);
  }

  public async remove(clientId: string, slug: string): Promise<string[]> {
    return this.#bookmarkRepository.remove(clientId, slug);
  }
}
