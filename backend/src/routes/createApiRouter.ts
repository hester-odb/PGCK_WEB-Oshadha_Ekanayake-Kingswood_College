import { Router } from 'express';
import { AgentController } from '../controllers/AgentController.js';
import { BookmarkController } from '../controllers/BookmarkController.js';
import { HeritageController } from '../controllers/HeritageController.js';
import { QuizController } from '../controllers/QuizController.js';
import { StatsController } from '../controllers/StatsController.js';
import { SubmissionController } from '../controllers/SubmissionController.js';
import { TimelineController } from '../controllers/TimelineController.js';
import { ApiResponse } from '../middleware/ApiResponse.js';

export interface ApiControllers {
  readonly heritage: HeritageController;
  readonly submissions: SubmissionController;
  readonly bookmarks: BookmarkController;
  readonly timeline: TimelineController;
  readonly quiz: QuizController;
  readonly stats: StatsController;
  readonly agent: AgentController;
}

/**
 * Encapsulates REST route registration under /api/v1.
 */
export function createApiRouter(controllers: ApiControllers): Router {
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
