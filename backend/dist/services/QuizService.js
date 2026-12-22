import { ValidationError } from '../domain/errors/AppError.js';
/**
 * Encapsulates quiz serving (hiding answer keys) and server-side grading logic.
 */
export class QuizService {
    #repository;
    constructor(repository) {
        this.#repository = repository;
    }
    async getQuestions(limit = 6) {
        const all = await this.#repository.findAll();
        const shuffled = [...all].sort(() => Math.random() - 0.5);
        return shuffled.slice(0, Math.min(limit, shuffled.length)).map((item) => ({
            id: item.id,
            question: item.question,
            options: item.options,
            category: item.category,
            difficulty: item.difficulty,
            relatedSlug: item.relatedSlug,
        }));
    }
    async score(answers) {
        if (answers.length === 0) {
            throw new ValidationError('At least one answer is required to score the quiz.');
        }
        const questionMap = await this.#repository.findByIds(answers.map((a) => a.questionId));
        let score = 0;
        const breakdown = answers.map((answer) => {
            const question = questionMap.get(answer.questionId);
            if (!question) {
                return {
                    questionId: answer.questionId,
                    correct: false,
                    selectedIndex: answer.selectedIndex,
                    correctIndex: -1,
                    explanation: 'Question could not be matched in the archive bank.',
                };
            }
            const correct = question.correctIndex === answer.selectedIndex;
            if (correct)
                score += 1;
            return {
                questionId: question.id,
                correct,
                selectedIndex: answer.selectedIndex,
                correctIndex: question.correctIndex,
                explanation: question.explanation,
                relatedSlug: question.relatedSlug,
            };
        });
        const total = answers.length;
        const percentage = Math.round((score / total) * 100);
        const badge = this.#resolveBadge(percentage);
        return { score, total, percentage, badge, breakdown };
    }
    #resolveBadge(percentage) {
        if (percentage >= 90) {
            return {
                tier: 'keeper',
                title: 'Guardian of Living Heritage',
                description: 'Extraordinary stewardship! Your command of regional crafts, folklore, and sacred spaces rivals a museum curator.',
            };
        }
        if (percentage >= 70) {
            return {
                tier: 'archivist',
                title: 'Senior Cultural Archivist',
                description: 'Impressive depth of knowledge across centuries of traditions, artisans, and historic monuments.',
            };
        }
        if (percentage >= 40) {
            return {
                tier: 'explorer',
                title: 'Heritage Wayfarer',
                description: 'You have begun mapping the living threads of our culture—explore a few more stories to deepen the journey.',
            };
        }
        return {
            tier: 'apprentice',
            title: 'Curious Apprentice',
            description: 'Every preservation journey starts with curiosity. Dive into the archive stories and try again!',
        };
    }
}
//# sourceMappingURL=QuizService.js.map