import type { HeritageCategory, TimelineEvent } from '../domain/entities/types.js';
import { TimelineRepository } from '../repositories/TimelineRepository.js';
/**
 * Encapsulates cultural timeline query logic.
 */
export declare class TimelineService {
    #private;
    constructor(repository: TimelineRepository);
    listEvents(category?: HeritageCategory): Promise<TimelineEvent[]>;
}
