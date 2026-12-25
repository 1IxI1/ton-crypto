/**
 * Copyright (c) Whales Corp. 
 * All Rights Reserved.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { getSecureRandomNumber } from "../primitives/getSecureRandom";
import { wordlist } from "./wordlist";

export async function newSecureWords(size: number = 6) {
    if (!Number.isInteger(size) || size < 0 || size > 0xffffffff) {
        throw new RangeError("size must be an integer between 0 and 4294967295");
    }

    let words: string[] = [];
    for (let i = 0; i < size; i++) {
        words.push(wordlist[await getSecureRandomNumber(0, wordlist.length)]);
    }
    return words;
}