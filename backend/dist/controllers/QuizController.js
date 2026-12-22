import { z } from 'zod';
import { ApiResponse } from '../middleware/ApiResponse.js';
const quizScoreSchema = z.object({
    answers: z
        .array(z.object({
        questionId: z.string().min(1),
        selectedIndex: z.number().int().min(0).max(10),
    }))
        .min(1)
        .max(25),
});
/**
 * Thin HTTP controller for interactive cultural heritage quiz endpoints.
 */
export class QuizController {
    #service;
    constructor(service) {
        this.#service = service;
    }
    questions = async (req, res, next) => {
        try {
            const rawLimit = typeof req.query.limit === 'string' ? Number.parseInt(req.query.limit, 10) : 6;
            const limit = Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, 12) : 6;
            const items = await this.#service.getQuestions(limit);
            ApiResponse.ok(res, items, { total: items.length });
        }
        catch (error) {
            next(error);
        }
    };
    score = async (req, res, next) => {
        try {
            const payload = quizScoreSchema.parse(req.body);
            const result = await this.#service.score(payload.answers);
            ApiResponse.ok(res, result);
        }
        catch (error) {
            next(error);
        }
    };
}
//# sourceMappingURL=QuizController.js.map