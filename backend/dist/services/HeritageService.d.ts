import type { HeritageEntry, HeritageQueryFilter, RegionSummary } from '../domain/entities/types.js';
import { HeritageRepository } from '../repositories/HeritageRepository.js';
export interface HeritageDetailPayload {
    readonly entry: HeritageEntry;
    readonly related: readonly HeritageEntry[];
}
/**
 * Encapsulates heritage archive business logic, regional aggregation, and story lookup.
 */
export declare class HeritageService {
    #private;
    constructor(repository: HeritageRepository);
    listEntries(filter: HeritageQueryFilter): Promise<HeritageEntry[]>;
    getFeatured(limit?: number): Promise<HeritageEntry[]>;
    getBySlug(slug: string): Promise<HeritageDetailPayload>;
    getRegionSummaries(): Promise<RegionSummary[]>;
}
