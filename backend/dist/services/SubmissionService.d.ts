import type { CommunitySubmission, HeritageCategory, HeritageEntry, PreservationStatus, SubmissionStatus } from '../domain/entities/types.js';
import { HeritageRepository } from '../repositories/HeritageRepository.js';
import { SubmissionRepository } from '../repositories/SubmissionRepository.js';
export interface CreateSubmissionInput {
    readonly title: string;
    readonly subtitle: string;
    readonly category: HeritageCategory;
    readonly state: string;
    readonly region: string;
    readonly era: string;
    readonly preservationStatus: PreservationStatus;
    readonly story: string;
    readonly riskNotes: string;
    readonly contributorName: string;
    readonly contributorLocation: string;
}
/**
 * Encapsulates community submission workflows and promotion into the public archive.
 */
export declare class SubmissionService {
    #private;
    constructor(submissionRepository: SubmissionRepository, heritageRepository: HeritageRepository);
    list(status?: SubmissionStatus): Promise<CommunitySubmission[]>;
    create(input: CreateSubmissionInput): Promise<CommunitySubmission>;
    review(id: string, nextStatus: SubmissionStatus): Promise<{
        submission: CommunitySubmission;
        promotedEntry?: HeritageEntry;
    }>;
}
