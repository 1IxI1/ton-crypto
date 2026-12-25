/**
 * Copyright (c) Whales Corp.
 * All Rights Reserved.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { bytesToMnemonicIndexes, bytesToMnemonics, mnemonicIndexesToBytes } from './mnemonic';
import { wordlist } from './wordlist';

describe('mnemonic encoding', () => {
    it('should round-trip all 2048 indexes in dictionary order', () => {
        const indexes = Array.from({ length: 2048 }, (_, i) => i);
        const bytes = mnemonicIndexesToBytes(indexes);
        expect(bytes.length).toBe(2048 * 11 / 8);
        expect(bytesToMnemonicIndexes(bytes, indexes.length)).toEqual(indexes);
        expect(bytesToMnemonics(bytes, indexes.length)).toEqual(wordlist);
    });

    it('should pack 11-bit indexes with zero padding only at the end', () => {
        const cases: [number[], string][] = [
            [[], ''],
            [[2028], 'fd80'],
            [[2047], 'ffe0'],
            [[1, 2047], '003ffc'],
            [Array(8).fill(2047), 'ff'.repeat(11)]
        ];
        for (const [indexes, hex] of cases) {
            expect(mnemonicIndexesToBytes(indexes).toString('hex')).toBe(hex);
            expect(bytesToMnemonicIndexes(Buffer.from(hex, 'hex'), indexes.length)).toEqual(indexes);
        }
    });

    it('should ignore bits and bytes after the requested prefix', () => {
        const bytes = Buffer.concat([Buffer.from([0x80, 0x00, 0x07]), Buffer.alloc(4096, 0xff)]);
        const cases: [number, number[]][] = [[0, []], [2, [1024]], [3, [1024, 1]]];
        for (const [length, indexes] of cases) {
            for (const src of [bytes.subarray(0, length), bytes]) {
                expect(bytesToMnemonicIndexes(src, indexes.length)).toEqual(indexes);
                expect(bytesToMnemonics(src, indexes.length)).toEqual(indexes.map(i => wordlist[i]));
            }
        }
    });

    it('should reject incomplete words', () => {
        for (const decode of [bytesToMnemonicIndexes, bytesToMnemonics]) {
            expect(() => decode(Buffer.alloc(0), 1)).toThrow();
            expect(() => decode(Buffer.from([0x80]), 1)).toThrow();
            expect(() => decode(Buffer.from([0x80]), 2)).toThrow();
            expect(() => decode(Buffer.from([0x80, 0]), 2)).toThrow();
        }
    });

    it('should reject invalid word counts', () => {
        const bytes = Buffer.alloc(3);
        for (const count of [-1, 0.5, NaN, Infinity]) {
            expect(() => bytesToMnemonicIndexes(bytes, count)).toThrow();
            expect(() => bytesToMnemonics(bytes, count)).toThrow();
        }
    });

    it('should reject indexes outside the 11-bit integer range', () => {
        for (const index of [-1, 0.5, NaN, Infinity, 2048]) {
            expect(() => mnemonicIndexesToBytes([index])).toThrow();
        }
    });
});
