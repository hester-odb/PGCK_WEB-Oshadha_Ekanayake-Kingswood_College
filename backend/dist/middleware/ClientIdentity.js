const CLIENT_ID_PATTERN = /^[a-zA-Z0-9_-]{6,64}$/;
/**
 * Encapsulates guest client identification via the X-Client-Id header.
 */
export class ClientIdentityMiddleware {
    static resolve(req, _res, next) {
        const rawHeader = req.header('x-client-id')?.trim();
        req.clientId = rawHeader && CLIENT_ID_PATTERN.test(rawHeader) ? rawHeader : 'guest-default';
        next();
    }
}
//# sourceMappingURL=ClientIdentity.js.map