import crypto from 'node:crypto';
import { NotFoundError, ValidationError } from '../domain/errors/AppError.js';
const CATEGORY_DEFAULT_IMAGE = {
    craft: 'images/craft-pattachitra.jpg',
    folklore: 'images/tradition-theyyam.jpg',
    festival: 'images/festival-hornbill.jpg',
    place: 'images/place-hampi.jpg',
    tradition: 'images/tradition-theyyam.jpg',
};
const REGION_DEFAULT_COORDS = {
    North: { x: 185, y: 112 },
    'North Central': { x: 235, y: 215 },
    'North Western': { x: 170, y: 265 },
    Central: { x: 250, y: 345 },
    West: { x: 155, y: 382 },
    East: { x: 332, y: 270 },
    Uva: { x: 300, y: 400 },
    Sabaragamuwa: { x: 215, y: 425 },
    South: { x: 212, y: 482 },
};
/**
 * Encapsulates community submission workflows and promotion into the public archive.
 */
export class SubmissionService {
    #submissionRepository;
    #heritageRepository;
    constructor(submissionRepository, heritageRepository) {
        this.#submissionRepository = submissionRepository;
        this.#heritageRepository = heritageRepository;
    }
    async list(status) {
        return this.#submissionRepository.findAll(status);
    }
    async create(input) {
        const submission = {
            id: `sub-${crypto.randomUUID().slice(0, 8)}`,
            title: input.title.trim(),
            subtitle: input.subtitle.trim(),
            category: input.category,
            state: input.state.trim(),
            region: input.region.trim(),
            era: input.era.trim(),
            preservationStatus: input.preservationStatus,
            story: input.story.trim(),
            riskNotes: input.riskNotes.trim(),
            contributorName: input.contributorName.trim(),
            contributorLocation: input.contributorLocation.trim(),
            status: 'pending',
            createdAt: new Date().toISOString(),
        };
        return this.#submissionRepository.create(submission);
    }
    async review(id, nextStatus) {
        const existing = await this.#submissionRepository.findById(id);
        if (!existing) {
            throw new NotFoundError('Submission', id);
        }
        if (nextStatus === 'pending') {
            throw new ValidationError('Curator review status must be approved or rejected.');
        }
        let promotedEntry;
        let promotedSlug = existing.promotedSlug;
        if (nextStatus === 'approved' && !existing.promotedSlug) {
            promotedSlug = await this.#generateUniqueSlug(existing.title);
            promotedEntry = this.#mapSubmissionToHeritage(existing, promotedSlug);
            await this.#heritageRepository.add(promotedEntry);
        }
        const updated = await this.#submissionRepository.updateStatus(id, nextStatus, promotedSlug);
        if (!updated) {
            throw new NotFoundError('Submission', id);
        }
        return { submission: updated, promotedEntry };
    }
    async #generateUniqueSlug(title) {
        const base = title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '')
            .slice(0, 48) || 'community-heritage';
        let candidate = base;
        let suffix = 2;
        while (await this.#heritageRepository.exists(candidate)) {
            candidate = `${base}-${suffix}`;
            suffix += 1;
        }
        return candidate;
    }
    #mapSubmissionToHeritage(submission, slug) {
        const paragraphs = submission.story
            .split(/\n{2,}/)
            .map((item) => item.trim())
            .filter(Boolean);
        const scoreMap = {
            endangered: 28,
            vulnerable: 56,
            thriving: 82,
        };
        const coords = REGION_DEFAULT_COORDS[submission.region] ?? { x: 225, y: 285 };
        return {
            id: `comm-${submission.id}`,
            slug,
            title: submission.title,
            subtitle: submission.subtitle,
            category: submission.category,
            region: submission.region,
            state: submission.state,
            era: submission.era,
            periodYear: 1850,
            preservationStatus: submission.preservationStatus,
            preservationScore: scoreMap[submission.preservationStatus],
            imageUrl: CATEGORY_DEFAULT_IMAGE[submission.category],
            accentColor: '#B54A2C',
            summary: paragraphs[0]?.slice(0, 220) ?? submission.subtitle,
            narrationScript: `${submission.title}. ${submission.subtitle}. ${submission.story}`,
            tags: ['community-archive', submission.category, submission.state.toLowerCase()],
            featured: false,
            readingTimeMinutes: Math.max(2, Math.ceil(submission.story.split(/\s+/).length / 160)),
            coordinates: coords,
            keyFacts: [
                { label: 'Origin State', value: submission.state },
                { label: 'Region', value: submission.region },
                { label: 'Documented By', value: submission.contributorName },
                { label: 'Era', value: submission.era },
            ],
            chapters: (paragraphs.length > 0 ? paragraphs : [submission.story]).map((content, idx) => ({
                id: `${slug}-ch-${idx + 1}`,
                title: idx === 0 ? 'Living Memory' : `Chapter ${idx + 1}`,
                subtitle: idx === 0
                    ? `Contributed by ${submission.contributorName} (${submission.contributorLocation})`
                    : 'Community Documentation',
                content,
            })),
            riskFactors: [submission.riskNotes],
            preservationEfforts: [
                `Documented and preserved through the VIRASAT Community Archive by ${submission.contributorName}.`,
            ],
            communitySubmitted: true,
            createdAt: new Date().toISOString(),
        };
    }
}
//# sourceMappingURL=SubmissionService.js.map