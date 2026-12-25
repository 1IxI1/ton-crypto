/**
 * Copyright (c) Whales Corp. 
 * All Rights Reserved.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { getSecureRandomBytes, getSecureRandomWords, getSecureRandomNumber } from "..";

describe('getSecureRandom', () => {
    it('should return a Buffer of the requested byte length', async () => {
        for (const size of [0, 3]) {
            const bytes = await getSecureRandomBytes(size);
            expect(Buffer.isBuffer(bytes)).toBe(true);
            expect(bytes.length).toBe(size);
        }
    });

    it('should return a Uint16Array of the requested word count', async () => {
        for (const size of [0, 3]) {
            const words = await getSecureRandomWords(size);
            expect(words instanceof Uint16Array).toBe(true);
            expect(words.length).toBe(size);
            expect(words.byteLength).toBe(size * 2);
        }
    });

    it('should generate correct numbers', async () => {
        for (let i = 0; i < 1000; i++) {
            let r = await getSecureRandomNumber(0, 10);
            expect(r).toBeGreaterThanOrEqual(0);
            expect(r).toBeLessThan(10);
        }
    });
});