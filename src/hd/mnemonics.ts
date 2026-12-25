/**
 * Copyright (c) Whales Corp. 
 * All Rights Reserved.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { mnemonicFromRandomSeed } from "../mnemonic/mnemonic";
import { hmac_sha512 } from "../primitives/hmac_sha512";
import { HDKeysState } from "./state";

const HARDENED_OFFSET = 0x80000000;
const MNEMONICS_SEED = 'TON Mnemonics HD seed';

export async function getMnemonicsMasterKeyFromSeed(seed: Buffer): Promise<HDKeysState> {
    const I = await hmac_sha512(MNEMONICS_SEED, seed);
    const IL = I.slice(0, 32);
    const IR = I.slice(32);
    return {
        key: IL,
        chainCode: IR,
    };
};

export async function deriveMnemonicHardenedKey(parent: HDKeysState, index: number): Promise<HDKeysState> {
    if (index >= HARDENED_OFFSET) {
        throw Error('Key index must be less than offset');
    }

    // Key Derive Path: 0x00 + parent.key + index;
    const key = parent.key;
    const data = Buffer.alloc(1 + key.length + 4);
    data.set(key, 1);
    data.writeUInt32BE(index + HARDENED_OFFSET, 1 + key.length);

    // Derive key
    const I = await hmac_sha512(parent.chainCode, data);
    const IL = I.slice(0, 32);
    const IR = I.slice(32);
    return {
        key: IL,
        chainCode: IR,
    };
}

export async function deriveMnemonicsPath(seed: Buffer, path: number[], wordsCount: number = 24, password?: string | null | undefined) {
    let state = await getMnemonicsMasterKeyFromSeed(seed);
    for (const index of [...path]) {
        state = await deriveMnemonicHardenedKey(state, index);
    }
    return await mnemonicFromRandomSeed(state.key, wordsCount, password);
}