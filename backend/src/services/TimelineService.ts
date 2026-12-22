import type { HeritageCategory, TimelineEvent } from '../domain/entities/types.js';
import { TimelineRepository } from '../repositories/TimelineRepository.js';

/**
 * Encapsulates cultural timeline query logic.
 */
export class TimelineService {
  readonly #repository: TimelineRepository;

  constructor(repository: TimelineRepository) {
    this.#repository = repository;
  }

  public async listEvents(category?: HeritageCategory): Promise<TimelineEvent[]> {
    return this.#repository.findAll(category);
  }
}
