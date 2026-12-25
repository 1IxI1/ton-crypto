/**
 * Copyright (c) Whales Corp. 
 * All Rights Reserved.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { hmac_sha512 } from "../primitives/hmac_sha512";
import { HDKeysState } from "./state";

const SYMMETRIC_SEED = 'Symmetric key seed';

export async function getSymmetricMasterKeyFromSeed(seed: Buffer): Promise<HDKeysState> {
    const I = await hmac_sha512(SYMMETRIC_SEED, seed);
    const IL = I.slice(32);
    const IR = I.slice(0, 32);
    return {
        key: IL,
        chainCode: IR,
    };
};

export async function deriveSymmetricHardenedKey(parent: HDKeysState, offset: string): Promise<HDKeysState> {

    // Prepare data
    const data = Buffer.alloc(1 + Buffer.byteLength(offset, 'utf8'));
    data.write(offset, 1, 'utf8');

    // Derive key
    const I = await hmac_sha512(parent.chainCode, data);
    const IL = I.slice(32);
    const IR = I.slice(0, 32);
    return {
        key: IL,
        chainCode: IR,
    };
}

export async function deriveSymmetricPath(seed: Buffer, path: string[]) {
    let state = await getSymmetricMasterKeyFromSeed(seed);
    for (const index of [...path]) {
        state = await deriveSymmetricHardenedKey(state, index);
    }
    return state.key;
}