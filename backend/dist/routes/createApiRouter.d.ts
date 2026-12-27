import { Router } from 'express';
import { AgentController } from '../controllers/AgentController.js';
import { BookmarkController } from '../controllers/BookmarkController.js';
import { HeritageController } from '../controllers/HeritageController.js';
import { QuizController } from '../controllers/QuizController.js';
import { StatsController } from '../controllers/StatsController.js';
import { SubmissionController } from '../controllers/SubmissionController.js';
import { TimelineController } from '../controllers/TimelineController.js';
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
export declare function createApiRouter(controllers: ApiControllers): Router;
