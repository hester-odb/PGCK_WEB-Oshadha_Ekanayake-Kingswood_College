import type { QuizQuestion } from '../domain/entities/types.js';
/**
 * Encapsulates read access to the cultural heritage quiz question bank.
 */
export declare class QuizRepository {
    #private;
    constructor(dataDir: string);
    findAll(): Promise<QuizQuestion[]>;
    findByIds(ids: readonly string[]): Promise<Map<string, QuizQuestion>>;
}
