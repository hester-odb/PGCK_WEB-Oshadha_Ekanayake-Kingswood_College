import path from 'node:path';
import type { QuizQuestion } from '../domain/entities/types.js';
import { JsonDataStore } from './JsonDataStore.js';

/**
 * Encapsulates read access to the cultural heritage quiz question bank.
 */
export class QuizRepository {
  readonly #store: JsonDataStore<QuizQuestion[]>;

  constructor(dataDir: string) {
    this.#store = new JsonDataStore<QuizQuestion[]>(
      path.join(dataDir, 'quiz.json'),
      () => [],
    );
  }

  public async findAll(): Promise<QuizQuestion[]> {
    return this.#store.read();
  }

  public async findByIds(ids: readonly string[]): Promise<Map<string, QuizQuestion>> {
    const questions = await this.#store.read();
    const lookup = new Map<string, QuizQuestion>();
    const wanted = new Set(ids);
    for (const question of questions) {
      if (wanted.has(question.id)) {
        lookup.set(question.id, question);
      }
    }
    return lookup;
  }
}
