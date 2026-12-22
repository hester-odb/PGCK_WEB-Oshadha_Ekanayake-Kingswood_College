/**
 * Base operational error encapsulating HTTP status code, machine-readable code, and optional details.
 */
export class AppError extends Error {
    #statusCode;
    #code;
    #details;
    constructor(message, statusCode = 500, code = 'INTERNAL_ERROR', details) {
        super(message);
        this.name = new.target.name;
        this.#statusCode = statusCode;
        this.#code = code;
        this.#details = details;
        Error.captureStackTrace?.(this, new.target);
    }
    get statusCode() {
        return this.#statusCode;
    }
    get code() {
        return this.#code;
    }
    get details() {
        return this.#details;
    }
    toJSON() {
        return this.#details !== undefined
            ? { code: this.#code, message: this.message, details: this.#details }
            : { code: this.#code, message: this.message };
    }
}
export class NotFoundError extends AppError {
    constructor(resource, identifier) {
        const suffix = identifier ? ` (${identifier})` : '';
        super(`${resource} not found${suffix}.`, 404, 'NOT_FOUND');
    }
}
export class ValidationError extends AppError {
    constructor(message, details) {
        super(message, 400, 'VALIDATION_ERROR', details);
    }
}
export class ConflictError extends AppError {
    constructor(message) {
        super(message, 409, 'CONFLICT');
    }
}
//# sourceMappingURL=AppError.js.map