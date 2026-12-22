/**
 * Base operational error encapsulating HTTP status code, machine-readable code, and optional details.
 */
export class AppError extends Error {
  readonly #statusCode: number;
  readonly #code: string;
  readonly #details?: unknown;

  constructor(message: string, statusCode = 500, code = 'INTERNAL_ERROR', details?: unknown) {
    super(message);
    this.name = new.target.name;
    this.#statusCode = statusCode;
    this.#code = code;
    this.#details = details;
    Error.captureStackTrace?.(this, new.target);
  }

  public get statusCode(): number {
    return this.#statusCode;
  }

  public get code(): string {
    return this.#code;
  }

  public get details(): unknown {
    return this.#details;
  }

  public toJSON(): { code: string; message: string; details?: unknown } {
    return this.#details !== undefined
      ? { code: this.#code, message: this.message, details: this.#details }
      : { code: this.#code, message: this.message };
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string, identifier?: string) {
    const suffix = identifier ? ` (${identifier})` : '';
    super(`${resource} not found${suffix}.`, 404, 'NOT_FOUND');
  }
}

export class ValidationError extends AppError {
  constructor(message: string, details?: unknown) {
    super(message, 400, 'VALIDATION_ERROR', details);
  }
}

export class ConflictError extends AppError {
  constructor(message: string) {
    super(message, 409, 'CONFLICT');
  }
}
