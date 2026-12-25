/**
 * Copyright (c) Whales Corp. 
 * All Rights Reserved.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { newSecurePassphrase, newSecureWords } from "..";
import { wordlist } from "./wordlist";

function expectWords(words: string[], size: number) {
    expect(words.length).toBe(size);
    for (const word of words) {
        expect(wordlist).toContain(word);
    }
}

function expectPassphrase(phrase: string, size: number) {
    // Match hyphenated EFF entries like "t-shirt" before single words.
    const hyphenated = wordlist.filter(word => word.includes('-'));
    const words = phrase.match(new RegExp([...hyphenated, '[a-z]+'].join('|'), 'g')) || [];
    expectWords(words, size);
    expect(phrase).toBe(words.join('-'));
}

function testInvalidSizes(generate: (size: number) => Promise<unknown>) {
    for (const size of [-1, 1.5, NaN, Infinity, 2 ** 32]) {
        it(`should reject size ${size} with RangeError`, async () => {
            const error = await generate(size).then(() => null, error => error);
            expect(error instanceof RangeError).toBe(true);
        });
    }
}

describe('newSecureWords', () => {
    it('should generate six words by default', async () => {
        expectWords(await newSecureWords(), 6);
    });

    it('should generate the requested number of EFF words', async () => {
        expectWords(await newSecureWords(2), 2);
        expect(await newSecureWords(0)).toEqual([]);
    });

    testInvalidSizes(newSecureWords);
});

describe('newSecurePassphrase', () => {
    it('should join six words by default', async () => {
        expectPassphrase(await newSecurePassphrase(), 6);
    });

    it('should join the requested number of EFF words with hyphens', async () => {
        expectPassphrase(await newSecurePassphrase(2), 2);
        expect(await newSecurePassphrase(0)).toBe('');
    });

    testInvalidSizes(newSecurePassphrase);
});