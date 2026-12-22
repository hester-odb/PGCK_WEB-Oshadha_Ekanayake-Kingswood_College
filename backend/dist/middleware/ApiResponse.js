/**
 * Encapsulates standardized API response envelopes across all controllers.
 */
export class ApiResponse {
    static ok(res, data, meta) {
        const body = meta
            ? { success: true, data, meta }
            : { success: true, data };
        return res.status(200).json(body);
    }
    static created(res, data, meta) {
        const body = meta
            ? { success: true, data, meta }
            : { success: true, data };
        return res.status(201).json(body);
    }
}
//# sourceMappingURL=ApiResponse.js.map