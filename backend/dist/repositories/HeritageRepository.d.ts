import type { HeritageEntry, HeritageQueryFilter } from '../domain/entities/types.js';
/**
 * Encapsulates persistence and querying for curated and community-promoted heritage entries.
 */
export declare class HeritageRepository {
    #private;
    constructor(dataDir: string);
    findAll(filter?: HeritageQueryFilter): Promise<HeritageEntry[]>;
    findFeatured(limit?: number): Promise<HeritageEntry[]>;
    findBySlug(slug: string): Promise<HeritageEntry | null>;
    findRelated(entry: HeritageEntry, limit?: number): Promise<HeritageEntry[]>;
    exists(slug: string): Promise<boolean>;
    add(entry: HeritageEntry): Promise<HeritageEntry>;
}
