/**
 * Base operational error encapsulating HTTP status code, machine-readable code, and optional details.
 */
export declare class AppError extends Error {
    #private;
    constructor(message: string, statusCode?: number, code?: string, details?: unknown);
    get statusCode(): number;
    get code(): string;
    get details(): unknown;
    toJSON(): {
        code: string;
        message: string;
        details?: unknown;
    };
}
export declare class NotFoundError extends AppError {
    constructor(resource: string, identifier?: string);
}
export declare class ValidationError extends AppError {
    constructor(message: string, details?: unknown);
}
export declare class ConflictError extends AppError {
    constructor(message: string);
}
