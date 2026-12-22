import type { PublicQuizQuestion, QuizAnswerSubmission, QuizScoreResult } from '../domain/entities/types.js';
import { QuizRepository } from '../repositories/QuizRepository.js';
/**
 * Encapsulates quiz serving (hiding answer keys) and server-side grading logic.
 */
export declare class QuizService {
    #private;
    constructor(repository: QuizRepository);
    getQuestions(limit?: number): Promise<PublicQuizQuestion[]>;
    score(answers: readonly QuizAnswerSubmission[]): Promise<QuizScoreResult>;
}
