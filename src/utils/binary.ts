/**
 * Copyright (c) Whales Corp. 
 * All Rights Reserved.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

export function lpad(str: string, padString: string, length: number): string {
    if (padString === '') {
        return str;
    }
    while (str.length < length) {
        str = padString + str;
    }
    return str;
}

const byteBits = Array.from({ length: 256 }, (_, i) => lpad(i.toString(2), '0', 8));

export function bytesToBits(bytes: Buffer) {
    let res = '';
    for (let i = 0; i < bytes.length; i++) {
        res += byteBits[bytes[i]];
    }
    return res;
}

export function bitsToBytes(src: string) {
    if (src.length % 8 !== 0) {
        throw Error('Uneven bits');
    }
    if (/[^01]/.test(src)) {
        throw Error('Invalid bits');
    }
    const res = Buffer.alloc(src.length / 8);
    for (let i = 0; i < res.length; i++) {
        const offset = i * 8;
        res[i] = parseInt(src.slice(offset, offset + 8), 2);
    }
    return res;
}