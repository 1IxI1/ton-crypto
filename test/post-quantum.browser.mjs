import { mlDsa44, slhDsaSha2_192s } from '../post-quantum.mjs';
import vectors from './pq-keygen.json';

const schemes = { 'ML-DSA-44': mlDsa44, 'SLH-DSA-SHA2-192s': slhDsaSha2_192s };

for (const vector of vectors) {
    it(`${vector.algorithm}: derives the ACVP public key and signs in Chrome`, () => {
        const scheme = schemes[vector.algorithm];
        const seed = Uint8Array.from(Buffer.from(vector.seed, 'hex'));
        expect(Buffer.isBuffer(seed)).toBe(false);
        const publicKey = scheme.publicKeyFromSeed(seed);
        expect(Buffer.from(publicKey).toString('base64')).toBe(vector.publicKey);
        const message = new Uint8Array([1, 2, 3]);
        const context = new Uint8Array([1]);
        const signature = scheme.sign(message, seed);
        expect(scheme.verify(message, signature, publicKey)).toBe(true);
        expect(scheme.verify(message, signature, publicKey, context)).toBe(false);

        // Avoid a second expensive SLH-DSA signature in Chrome.
        if (scheme === mlDsa44) {
            const contextualSignature = scheme.sign(message, seed, context);
            expect(scheme.verify(message, contextualSignature, publicKey, context)).toBe(true);
            expect(scheme.verify(message, contextualSignature, publicKey)).toBe(false);
        }
    });
}
