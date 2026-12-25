/**
 * Copyright (c) Whales Corp. 
 * All Rights Reserved.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { bitsToBytes, bytesToBits, lpad } from "./binary";

describe('binary', () => {
    it('should leave the string unchanged when the padding is empty', () => {
        expect(lpad('1', '', 8)).toBe('1');
    });
    it('should prepend whole padding strings until the minimum length is reached', () => {
        expect(lpad('1', '0', 8)).toBe('00000001');
        expect(lpad('1', 'ab', 4)).toBe('abab1');
        expect(lpad('10', '0', 1)).toBe('10');
    });
    it('should handle empty input in both directions', () => {
        expect(bytesToBits(Buffer.alloc(0))).toBe('');
        expect(bitsToBytes('')).toEqual(Buffer.alloc(0));
    });
    it('should encode bytes without Buffer.at', () => {
        const bytes = Buffer.from([1, 128]);
        Object.defineProperty(bytes, 'at', { value: undefined });
        expect(bytesToBits(bytes)).toBe('0000000110000000');
    });
    it('should reject incomplete bytes and non-binary characters', () => {
        for (const bits of ['101', '1010x111', 'x0101111', '0000000011111112']) {
            expect(() => bitsToBytes(bits)).toThrow();
        }
    });
    it('should encode to bits', () => {
        expect(bytesToBits(Buffer.from([0]))).toEqual('00000000');
        expect(bytesToBits(Buffer.from([1]))).toEqual('00000001');
        expect(bytesToBits(Buffer.from([2]))).toEqual('00000010');
        expect(bytesToBits(Buffer.from([3]))).toEqual('00000011');
        expect(bytesToBits(Buffer.from([255]))).toEqual('11111111');
        expect(bytesToBits(Buffer.from([0, 0]))).toEqual('0000000000000000');
        expect(bytesToBits(Buffer.from([0, 1]))).toEqual('0000000000000001');
        expect(bytesToBits(Buffer.from([1, 0]))).toEqual('0000000100000000');
        expect(bytesToBits(Buffer.from([0, 255]))).toEqual('0000000011111111');
        expect(bytesToBits(Buffer.from([255, 0]))).toEqual('1111111100000000');
    });
    it('should decode from bits', () => {
        let cases: number[][] = [];
        for (let i = 0; i < 256; i++) {
            cases.push([i]);
            cases.push([i, 0]);
            cases.push([i, 255]);
            cases.push([255, i]);
            cases.push([0, i]);
            cases.push([255, i, 255]);
            cases.push([0, i, 0]);
            cases.push([255, i, 0]);
            cases.push([0, i, 255]);
            cases.push([255, i, i]);
            cases.push([i, i, 255]);
        }

        for (let cs of cases) {
            let source = Buffer.from(cs);
            let bits = bytesToBits(source);
            let decoded = bitsToBytes(bits);
            expect(source.equals(decoded)).toBe(true);
        }
    });
});