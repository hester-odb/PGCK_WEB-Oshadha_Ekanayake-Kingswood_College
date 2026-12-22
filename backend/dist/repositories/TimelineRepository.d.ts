import type { HeritageCategory, TimelineEvent } from '../domain/entities/types.js';
/**
 * Encapsulates read access to chronological cultural heritage timeline milestones.
 */
export declare class TimelineRepository {
    #private;
    constructor(dataDir: string);
    findAll(category?: HeritageCategory): Promise<TimelineEvent[]>;
}
