import cors from 'cors';
import express from 'express';
import { AppConfig } from './config/AppConfig.js';
import { AgentController } from './controllers/AgentController.js';
import { BookmarkController } from './controllers/BookmarkController.js';
import { HeritageController } from './controllers/HeritageController.js';
import { QuizController } from './controllers/QuizController.js';
import { StatsController } from './controllers/StatsController.js';
import { SubmissionController } from './controllers/SubmissionController.js';
import { TimelineController } from './controllers/TimelineController.js';
import { ClientIdentityMiddleware } from './middleware/ClientIdentity.js';
import { ErrorHandler } from './middleware/ErrorHandler.js';
import { RequestLogger } from './middleware/RequestLogger.js';
import { BookmarkRepository } from './repositories/BookmarkRepository.js';
import { HeritageRepository } from './repositories/HeritageRepository.js';
import { QuizRepository } from './repositories/QuizRepository.js';
import { SubmissionRepository } from './repositories/SubmissionRepository.js';
import { TimelineRepository } from './repositories/TimelineRepository.js';
import { createApiRouter } from './routes/createApiRouter.js';
import { AgentService } from './services/AgentService.js';
import { BookmarkService } from './services/BookmarkService.js';
import { HeritageService } from './services/HeritageService.js';
import { QuizService } from './services/QuizService.js';
import { StatsService } from './services/StatsService.js';
import { SubmissionService } from './services/SubmissionService.js';
import { TimelineService } from './services/TimelineService.js';
/**
 * Single composition root wiring repositories, services, controllers, middleware, and routes.
 */
export function createApp(config = new AppConfig()) {
    const app = express();
    // Repositories (encapsulated persistence layer)
    const heritageRepository = new HeritageRepository(config.dataDir);
    const submissionRepository = new SubmissionRepository(config.dataDir);
    const bookmarkRepository = new BookmarkRepository(config.dataDir);
    const timelineRepository = new TimelineRepository(config.dataDir);
    const quizRepository = new QuizRepository(config.dataDir);
    // Services (encapsulated domain logic layer)
    const heritageService = new HeritageService(heritageRepository);
    const submissionService = new SubmissionService(submissionRepository, heritageRepository);
    const bookmarkService = new BookmarkService(bookmarkRepository, heritageRepository);
    const timelineService = new TimelineService(timelineRepository);
    const quizService = new QuizService(quizRepository);
    const statsService = new StatsService(heritageRepository, submissionRepository);
    const agentService = new AgentService(heritageRepository, timelineRepository);
    // Controllers (thin HTTP translation layer)
    const controllers = {
        heritage: new HeritageController(heritageService),
        submissions: new SubmissionController(submissionService),
        bookmarks: new BookmarkController(bookmarkService),
        timeline: new TimelineController(timelineService),
        quiz: new QuizController(quizService),
        stats: new StatsController(statsService),
        agent: new AgentController(agentService),
    };
    // Global middleware
    app.use(cors({
        origin: config.corsOrigin === '*' ? true : [config.corsOrigin, 'http://127.0.0.1:5173'],
        methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'X-Client-Id'],
    }));
    app.use(express.json({ limit: '1mb' }));
    app.use(RequestLogger.log);
    app.use(ClientIdentityMiddleware.resolve);
    // Mounted API routes
    app.use(config.apiPrefix, createApiRouter(controllers));
    // Fallback & centralized error handling
    app.use(ErrorHandler.notFound);
    app.use(ErrorHandler.handle);
    return app;
}
//# sourceMappingURL=app.js.map