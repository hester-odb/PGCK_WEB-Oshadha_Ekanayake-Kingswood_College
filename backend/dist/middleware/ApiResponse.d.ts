import type { Response } from 'express';
export interface ApiSuccessEnvelope<T> {
    readonly success: true;
    readonly data: T;
    readonly meta?: Record<string, unknown>;
}
/**
 * Encapsulates standardized API response envelopes across all controllers.
 */
export declare class ApiResponse {
    static ok<T>(res: Response, data: T, meta?: Record<string, unknown>): Response;
    static created<T>(res: Response, data: T, meta?: Record<string, unknown>): Response;
}
