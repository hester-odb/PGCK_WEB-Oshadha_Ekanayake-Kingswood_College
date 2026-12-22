import { type Express } from 'express';
import { AppConfig } from './config/AppConfig.js';
/**
 * Single composition root wiring repositories, services, controllers, middleware, and routes.
 */
export declare function createApp(config?: AppConfig): Express;
