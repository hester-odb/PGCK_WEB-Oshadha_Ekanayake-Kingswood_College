import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export interface AppConfigSnapshot {
  readonly port: number;
  readonly nodeEnv: string;
  readonly corsOrigin: string;
  readonly dataDir: string;
  readonly apiPrefix: string;
}

/**
 * Encapsulates runtime configuration with validated defaults and immutable getters.
 */
export class AppConfig {
  readonly #port: number;
  readonly #nodeEnv: string;
  readonly #corsOrigin: string;
  readonly #dataDir: string;
  readonly #apiPrefix: string;

  constructor(env: NodeJS.ProcessEnv = process.env) {
    const parsedPort = Number.parseInt(env.PORT ?? '4000', 10);
    this.#port = Number.isFinite(parsedPort) && parsedPort > 0 && parsedPort < 65536 ? parsedPort : 4000;
    this.#nodeEnv = env.NODE_ENV ?? 'development';
    this.#corsOrigin = env.CORS_ORIGIN ?? '*';
    this.#dataDir = env.DATA_DIR ?? this.#resolveDefaultDataDir();
    this.#apiPrefix = '/api/v1';
  }

  #resolveDefaultDataDir(): string {
    const currentDir = path.dirname(fileURLToPath(import.meta.url));
    const adjacentData = path.resolve(currentDir, '../data');
    if (fs.existsSync(adjacentData)) return adjacentData;
    return path.resolve(currentDir, '../../src/data');
  }

  public get port(): number {
    return this.#port;
  }

  public get nodeEnv(): string {
    return this.#nodeEnv;
  }

  public get corsOrigin(): string {
    return this.#corsOrigin;
  }

  public get dataDir(): string {
    return this.#dataDir;
  }

  public get apiPrefix(): string {
    return this.#apiPrefix;
  }

  public toSnapshot(): AppConfigSnapshot {
    return Object.freeze({
      port: this.#port,
      nodeEnv: this.#nodeEnv,
      corsOrigin: this.#corsOrigin,
      dataDir: this.#dataDir,
      apiPrefix: this.#apiPrefix,
    });
  }
}
