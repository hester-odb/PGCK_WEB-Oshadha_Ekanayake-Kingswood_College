import type { Response } from 'express';

export interface ApiSuccessEnvelope<T> {
  readonly success: true;
  readonly data: T;
  readonly meta?: Record<string, unknown>;
}

/**
 * Encapsulates standardized API response envelopes across all controllers.
 */
export class ApiResponse {
  public static ok<T>(res: Response, data: T, meta?: Record<string, unknown>): Response {
    const body: ApiSuccessEnvelope<T> = meta
      ? { success: true, data, meta }
      : { success: true, data };
    return res.status(200).json(body);
  }

  public static created<T>(res: Response, data: T, meta?: Record<string, unknown>): Response {
    const body: ApiSuccessEnvelope<T> = meta
      ? { success: true, data, meta }
      : { success: true, data };
    return res.status(201).json(body);
  }
}
