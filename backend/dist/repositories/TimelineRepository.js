import path from 'node:path';
import { JsonDataStore } from './JsonDataStore.js';
/**
 * Encapsulates read access to chronological cultural heritage timeline milestones.
 */
export class TimelineRepository {
    #store;
    constructor(dataDir) {
        this.#store = new JsonDataStore(path.join(dataDir, 'timeline.json'), () => []);
    }
    async findAll(category) {
        const events = await this.#store.read();
        const filtered = category ? events.filter((event) => event.category === category) : events;
        return filtered.sort((a, b) => a.year - b.year);
    }
}
//# sourceMappingURL=TimelineRepository.js.map