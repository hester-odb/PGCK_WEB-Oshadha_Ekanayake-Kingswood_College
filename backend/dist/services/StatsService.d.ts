import type { ArchiveStats } from '../domain/entities/types.js';
import { HeritageRepository } from '../repositories/HeritageRepository.js';
import { SubmissionRepository } from '../repositories/SubmissionRepository.js';
/**
 * Encapsulates live archive metrics aggregation.
 */
export declare class StatsService {
    #private;
    constructor(heritageRepository: HeritageRepository, submissionRepository: SubmissionRepository);
    getStats(): Promise<ArchiveStats>;
}
