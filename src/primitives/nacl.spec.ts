/**
 * Copyright (c) Whales Corp.
 * All Rights Reserved.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import nacl from 'tweetnacl';
import { keyPairFromSeed, keyPairFromSecretKey, sign, signVerify } from '..';

function offsetBuffer(bytes: Uint8Array) {
    const padded = Buffer.alloc(bytes.length + 2, 0xa5);
    padded.set(bytes, 1);
    return padded.subarray(1, bytes.length + 1);
}

describe('NaCl signatures', () => {
    const seed = new Uint8Array(32).fill(7);
    const keys = nacl.sign.keyPair.fromSeed(seed);

    it('should return independent key buffers matching TweetNaCl', () => {
        const seedInput = offsetBuffer(seed);
        const secretInput = offsetBuffer(keys.secretKey);
        const fromSeed = keyPairFromSeed(seedInput);
        const fromSecret = keyPairFromSecretKey(secretInput);
        seedInput.fill(0);
        secretInput.fill(0);

        for (const pair of [fromSeed, fromSecret]) {
            expect(Buffer.isBuffer(pair.secretKey)).toBe(true);
            expect(pair.secretKey.length).toBe(64);
            expect(pair.secretKey).toEqual(Buffer.from(keys.secretKey));
            pair.secretKey.fill(0);
            expect(Buffer.isBuffer(pair.publicKey)).toBe(true);
            expect(pair.publicKey.length).toBe(32);
            expect(pair.publicKey).toEqual(Buffer.from(keys.publicKey));
        }
    });

    it('should produce and verify TweetNaCl detached signatures with offset buffers', () => {
        const message = new Uint8Array([0, 255]);
        const expected = nacl.sign.detached(message, keys.secretKey);
        const data = offsetBuffer(message);
        const secretKey = offsetBuffer(keys.secretKey);
        const signature = sign(data, secretKey);
        data.fill(0);
        secretKey.fill(0);

        expect(Buffer.isBuffer(signature)).toBe(true);
        expect(signature.length).toBe(64);
        expect(signature).toEqual(Buffer.from(expected));
        expect(signVerify(offsetBuffer(message), offsetBuffer(expected), offsetBuffer(keys.publicKey))).toBe(true);
    });
});
