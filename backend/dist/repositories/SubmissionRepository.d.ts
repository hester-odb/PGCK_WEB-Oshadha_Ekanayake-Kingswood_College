import type { CommunitySubmission, SubmissionStatus } from '../domain/entities/types.js';
/**
 * Encapsulates persistence for community heritage preservation submissions.
 */
export declare class SubmissionRepository {
    #private;
    constructor(dataDir: string);
    findAll(status?: SubmissionStatus): Promise<CommunitySubmission[]>;
    findById(id: string): Promise<CommunitySubmission | null>;
    create(submission: CommunitySubmission): Promise<CommunitySubmission>;
    updateStatus(id: string, status: SubmissionStatus, promotedSlug?: string): Promise<CommunitySubmission | null>;
}
