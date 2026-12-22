import { ZodError } from 'zod';
import { AppError, NotFoundError } from '../domain/errors/AppError.js';
/**
 * Encapsulates centralized Express error handling and 404 fallback routing.
 */
export class ErrorHandler {
    static notFound = (req, _res, next) => {
        next(new NotFoundError('Route', `${req.method} ${req.originalUrl}`));
    };
    static handle = (err, _req, res, _next) => {
        if (err instanceof AppError) {
            res.status(err.statusCode).json({
                success: false,
                error: err.toJSON(),
            });
            return;
        }
        if (err instanceof ZodError) {
            res.status(400).json({
                success: false,
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Request validation failed.',
                    details: err.issues.map((issue) => ({
                        field: issue.path.join('.'),
                        message: issue.message,
                    })),
                },
            });
            return;
        }
        console.error('[UnhandledError]', err);
        res.status(500).json({
            success: false,
            error: {
                code: 'INTERNAL_ERROR',
                message: 'An unexpected error occurred on the server.',
            },
        });
    };
}
//# sourceMappingURL=ErrorHandler.js.map