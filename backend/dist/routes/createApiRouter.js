import { Router } from 'express';
import { ApiResponse } from '../middleware/ApiResponse.js';
/**
 * Encapsulates REST route registration under /api/v1.
 */
export function createApiRouter(controllers) {
    const router = Router();
    router.get('/health', (_req, res) => {
        ApiResponse.ok(res, {
            status: 'healthy',
            service: 'urumaya-srilanka-api',
            uptimeSeconds: Math.round(process.uptime()),
            timestamp: new Date().toISOString(),
        });
    });
    router.get('/stats', controllers.stats.summary);
    router.get('/heritage', controllers.heritage.list);
    router.get('/heritage/featured', controllers.heritage.featured);
    router.get('/heritage/regions', controllers.heritage.regions);
    router.get('/heritage/:slug', controllers.heritage.detail);
    router.get('/timeline', controllers.timeline.list);
    router.get('/quiz', controllers.quiz.questions);
    router.post('/quiz/score', controllers.quiz.score);
    router.get('/submissions', controllers.submissions.list);
    router.post('/submissions', controllers.submissions.create);
    router.patch('/submissions/:id/status', controllers.submissions.review);
    router.get('/bookmarks', controllers.bookmarks.list);
    router.post('/bookmarks/:slug', controllers.bookmarks.add);
    router.delete('/bookmarks/:slug', controllers.bookmarks.remove);
    router.post('/agent/chat', controllers.agent.chat);
    return router;
}
//# sourceMappingURL=createApiRouter.js.map