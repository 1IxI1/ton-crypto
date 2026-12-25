/**
 * Copyright (c) Whales Corp. 
 * All Rights Reserved.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import {
    getSecureRandomBytes as internalBytes,
    getSecureRandomWords as internalWords
} from '@ton/crypto-primitives';

export async function getSecureRandomBytes(size: number): Promise<Buffer> {
    return internalBytes(size);
}

export async function getSecureRandomWords(size: number): Promise<Uint16Array> {
    return internalWords(size);
}

export async function getSecureRandomNumber(min: number, max: number) {

    if (!Number.isSafeInteger(min) || !Number.isSafeInteger(max) || min >= max) {
        throw new RangeError('Expected safe integers with min < max');
    }
    // Check before subtraction: a range of 2**53 + 1 rounds down to 2**53.
    if (min < 0 && max > 2 ** 53 + min) {
        throw new RangeError('Range is too large');
    }
    const range = max - min;
    if (range === 1) {
        return min;
    }

    let bitsNeeded = 0;
    for (let capacity = 1; capacity < range; capacity *= 2) {
        bitsNeeded++;
    }
    const bytesNeeded = Math.ceil(bitsNeeded / 8);
    const firstByteMask = 0xff >>> (bytesNeeded * 8 - bitsNeeded);

    while (true) {
        const bytes = internalBytes(bytesNeeded);
        let numberValue = bytes[0] & firstByteMask;
        for (let i = 1; i < bytesNeeded; i++) {
            numberValue = numberValue * 256 + bytes[i];
        }
        if (numberValue >= range) {
            continue;
        }
        return min + numberValue;
    }
}