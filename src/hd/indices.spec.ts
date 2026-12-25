/**
 * Copyright (c) Whales Corp.
 * All Rights Reserved.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import { deriveED25519HardenedKey } from "./ed25519";
import { deriveMnemonicHardenedKey } from "./mnemonics";

for (const derive of [deriveED25519HardenedKey, deriveMnemonicHardenedKey]) {
    describe(derive.name, () => {
        const parent = { key: Buffer.alloc(32), chainCode: Buffer.alloc(32) };

        for (const index of [0, 0x7fffffff]) {
            it(`accepts index ${index}`, async () => {
                expect(await derive(parent, index)).toBeDefined();
            });
        }

        for (const index of [-1, 1.5, NaN, 0x80000000]) {
            it(`rejects index ${index} with RangeError`, async () => {
                const error = await derive(parent, index).then(() => null, err => err);
                expect(error instanceof RangeError).toBe(true);
            });
        }
    });
}
