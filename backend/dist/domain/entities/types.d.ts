export type HeritageCategory = 'craft' | 'folklore' | 'festival' | 'place' | 'tradition';
export type PreservationStatus = 'thriving' | 'vulnerable' | 'endangered';
export type SubmissionStatus = 'pending' | 'approved' | 'rejected';
export interface StoryChapter {
    readonly id: string;
    readonly title: string;
    readonly subtitle: string;
    readonly content: string;
    readonly quote?: string;
}
export interface HeritageFact {
    readonly label: string;
    readonly value: string;
}
export interface MapCoordinates {
    /** Normalized X coordinate on the custom SVG India map (0-500) */
    readonly x: number;
    /** Normalized Y coordinate on the custom SVG India map (0-580) */
    readonly y: number;
}
export interface HeritageEntry {
    readonly id: string;
    readonly slug: string;
    readonly title: string;
    readonly subtitle: string;
    readonly category: HeritageCategory;
    readonly region: string;
    readonly state: string;
    readonly era: string;
    readonly periodYear: number;
    readonly preservationStatus: PreservationStatus;
    readonly preservationScore: number;
    readonly imageUrl: string;
    readonly accentColor: string;
    readonly summary: string;
    readonly narrationScript: string;
    readonly tags: readonly string[];
    readonly featured: boolean;
    readonly readingTimeMinutes: number;
    readonly coordinates: MapCoordinates;
    readonly keyFacts: readonly HeritageFact[];
    readonly chapters: readonly StoryChapter[];
    readonly riskFactors: readonly string[];
    readonly preservationEfforts: readonly string[];
    readonly communitySubmitted?: boolean;
    readonly createdAt: string;
}
export interface HeritageQueryFilter {
    readonly category?: HeritageCategory;
    readonly state?: string;
    readonly region?: string;
    readonly status?: PreservationStatus;
    readonly search?: string;
    readonly sort?: 'title' | 'oldest' | 'newest' | 'risk';
}
export interface RegionSummary {
    readonly region: string;
    readonly states: readonly string[];
    readonly count: number;
    readonly endangeredCount: number;
    readonly highlights: readonly string[];
    readonly entries: readonly Pick<HeritageEntry, 'slug' | 'title' | 'category' | 'state' | 'preservationStatus' | 'imageUrl' | 'coordinates'>[];
}
export interface TimelineEvent {
    readonly id: string;
    readonly year: number;
    readonly yearLabel: string;
    readonly era: string;
    readonly title: string;
    readonly region: string;
    readonly category: HeritageCategory;
    readonly description: string;
    readonly relatedSlug?: string;
    readonly highlight?: boolean;
}
export interface QuizQuestion {
    readonly id: string;
    readonly question: string;
    readonly options: readonly string[];
    readonly correctIndex: number;
    readonly explanation: string;
    readonly category: HeritageCategory;
    readonly difficulty: 'easy' | 'medium' | 'hard';
    readonly relatedSlug?: string;
}
export type PublicQuizQuestion = Omit<QuizQuestion, 'correctIndex' | 'explanation'>;
export interface QuizAnswerSubmission {
    readonly questionId: string;
    readonly selectedIndex: number;
}
export interface QuizScoreResult {
    readonly score: number;
    readonly total: number;
    readonly percentage: number;
    readonly badge: {
        readonly title: string;
        readonly description: string;
        readonly tier: 'keeper' | 'archivist' | 'explorer' | 'apprentice';
    };
    readonly breakdown: readonly {
        readonly questionId: string;
        readonly correct: boolean;
        readonly selectedIndex: number;
        readonly correctIndex: number;
        readonly explanation: string;
        readonly relatedSlug?: string;
    }[];
}
export interface CommunitySubmission {
    readonly id: string;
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
    readonly status: SubmissionStatus;
    readonly createdAt: string;
    readonly promotedSlug?: string;
}
export interface BookmarkRecord {
    readonly clientId: string;
    readonly slugs: readonly string[];
    readonly updatedAt: string;
}
export interface ArchiveStats {
    readonly totalEntries: number;
    readonly statesRepresented: number;
    readonly endangeredCount: number;
    readonly vulnerableCount: number;
    readonly thrivingCount: number;
    readonly totalSubmissions: number;
    readonly approvedSubmissions: number;
    readonly pendingSubmissions: number;
    readonly totalChapters: number;
    readonly byCategory: Readonly<Record<HeritageCategory, number>>;
}
