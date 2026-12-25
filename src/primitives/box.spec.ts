/**
 * Copyright (c) Whales Corp.
 * All Rights Reserved.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

import nacl from 'tweetnacl';
import { sealBox, openBox } from '..';

describe('TweetNaCl secretbox compatibility', () => {
    const key = new Uint8Array(32).fill(1);
    for (const { name, data, nonce } of [
        { name: 'empty', data: new Uint8Array(0), nonce: new Uint8Array(24).fill(2) },
        { name: 'binary', data: new Uint8Array([0, 255, 128, 1]), nonce: new Uint8Array(24).fill(3) }
    ]) {
        it(`should seal ${name} messages for TweetNaCl`, () => {
            const sealed = sealBox(Buffer.from(data), Buffer.from(nonce), Buffer.from(key));
            expect(Buffer.isBuffer(sealed)).toBe(true);
            expect(sealed.length).toBe(data.length + 16);
            expect(sealed).toEqual(Buffer.from(nacl.secretbox(data, nonce, key)));
            expect(nacl.secretbox.open(new Uint8Array(sealed), nonce, key)).toEqual(data);
        });

        it(`should open ${name} messages from TweetNaCl`, () => {
            const sealed = nacl.secretbox(data, nonce, key);
            const opened = openBox(Buffer.from(sealed), Buffer.from(nonce), Buffer.from(key));
            expect(Buffer.isBuffer(opened)).toBe(true);
            expect(opened).toEqual(Buffer.from(data));
        });
    }
});
