import path from 'node:path';
import { JsonDataStore } from './JsonDataStore.js';
/**
 * Encapsulates read access to the cultural heritage quiz question bank.
 */
export class QuizRepository {
    #store;
    constructor(dataDir) {
        this.#store = new JsonDataStore(path.join(dataDir, 'quiz.json'), () => []);
    }
    async findAll() {
        return this.#store.read();
    }
    async findByIds(ids) {
        const questions = await this.#store.read();
        const lookup = new Map();
        const wanted = new Set(ids);
        for (const question of questions) {
            if (wanted.has(question.id)) {
                lookup.set(question.id, question);
            }
        }
        return lookup;
    }
}
//# sourceMappingURL=QuizRepository.js.map