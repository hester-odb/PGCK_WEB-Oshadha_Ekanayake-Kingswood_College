import path from 'node:path';
import type { HeritageCategory, TimelineEvent } from '../domain/entities/types.js';
import { JsonDataStore } from './JsonDataStore.js';

/**
 * Encapsulates read access to chronological cultural heritage timeline milestones.
 */
export class TimelineRepository {
  readonly #store: JsonDataStore<TimelineEvent[]>;

  constructor(dataDir: string) {
    this.#store = new JsonDataStore<TimelineEvent[]>(
      path.join(dataDir, 'timeline.json'),
      () => [],
    );
  }

  public async findAll(category?: HeritageCategory): Promise<TimelineEvent[]> {
    const events = await this.#store.read();
    const filtered = category ? events.filter((event) => event.category === category) : events;
    return filtered.sort((a, b) => a.year - b.year);
  }
}
