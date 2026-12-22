import type { HeritageEntry } from '../domain/entities/types.js';
import { BookmarkRepository } from '../repositories/BookmarkRepository.js';
import { HeritageRepository } from '../repositories/HeritageRepository.js';
/**
 * Encapsulates saved heritage collection logic for a given client identity.
 */
export declare class BookmarkService {
    #private;
    constructor(bookmarkRepository: BookmarkRepository, heritageRepository: HeritageRepository);
    getCollection(clientId: string): Promise<{
        slugs: string[];
        entries: HeritageEntry[];
    }>;
    add(clientId: string, slug: string): Promise<string[]>;
    remove(clientId: string, slug: string): Promise<string[]>;
}
