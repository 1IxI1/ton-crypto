# TON crypto

[![Version npm](https://img.shields.io/npm/v/@ton/crypto.svg?logo=npm)](https://www.npmjs.com/package/@ton/crypto)

Cross-platform crypto primitives for building apps for TON blockchain. Uses native crypto available in NodeJS or in browser.

## Features

- 🦺 All required crypto for TON and apps
- 💪 Works everywhere: Browser, NodeJS and React Native
- 🚀 Promise-based API
- 🏎 Built on top of Buffer (polyfill required in browsers)
- 🍰 No reimplemented crypto

## Implemented

- SHA-256
- SHA-512
- HMAC-SHA-512
- PBKDF2-SHA-512
- ML-DSA-44
- SLH-DSA-SHA2-192s
- TON Mnemonics
- NaCl sign/verify for signing (used by TON blockchain)
- NaCl sealBox/openBox for symmetric encryption
- SLIP-10 Ed25519 HD Keys (for hierarchical keys)

## Install

```bash
yarn add @ton/crypto
```

Node.js provides `Buffer` globally. TypeScript projects also need the Node.js types for `Buffer`:

```bash
yarn add -D @types/node
```

### Browser polyfill

In browsers and React Native, install `buffer` if your app does not already provide a global `Buffer`:

```bash
yarn add buffer
```

The platform adapters use the global `Buffer` even when your app imports `Buffer` locally.
Create `polyfills.js`:

```js
import { Buffer } from 'buffer';

globalThis.Buffer ??= Buffer;
```

Import it first in your app's entry point, before any module that uses `@ton/crypto`:

```js
import './polyfills.js';
import { sha256 } from '@ton/crypto';
```

## React Native

Follow the [Buffer setup](#browser-polyfill) above. React Native also requires `expo-crypto`.
If your project does not use Expo yet, set up Expo Modules first:

```bash
npx install-expo-modules@latest
```

Then install the native module from your project directory:

```bash
npx expo install expo-crypto
```

## Secure random

`getSecureRandomNumber(min, max)` returns a random integer from `min` (inclusive) to `max` (exclusive).
Pass safe integer bounds with `min < max` and a range of at most `2 ** 53` values.
`newSecureWords` and `newSecurePassphrase` both use the [EFF word list](https://www.eff.org/dice).

```ts
import { getSecureRandomBytes, getSecureRandomWords, getSecureRandomNumber, newSecureWords, newSecurePassphrase } from '@ton/crypto';

const randomBytes: Buffer = await getSecureRandomBytes(32); // 32 random bytes
const randomWords: Uint16Array = await getSecureRandomWords(32); // 32 random 16-bit words (64 bytes)
const randomNumber: number = await getSecureRandomNumber(0, 10); // An integer from 0 to 9
const secureWords: string[] = await newSecureWords(12); // 12 random words
const securePassphrase: string = await newSecurePassphrase(10); // 10 random words joined with hyphens
```

## SHA-256 and SHA-512
All methods accept strings or Buffers as arguments.

```ts
import { sha256, sha512, sha256_sync, sha512_sync } from '@ton/crypto';

// Async methods
const hash1: Buffer = await sha256('hello-world');
const hash2: Buffer = await sha512(Buffer.from('hello-world', 'utf-8'));

// Sync methods
const hash1Sync: Buffer = sha256_sync('hello-world');
const hash2Sync: Buffer = sha512_sync('hello-world');
```

## HMAC-SHA-512
```ts
import { hmac_sha512 } from '@ton/crypto';

const hmac: Buffer = await hmac_sha512('hmac-key', 'data');
```

## PBKDF2-SHA-512
```ts
import { pbkdf2_sha512 } from '@ton/crypto';

const key: Buffer = await pbkdf2_sha512('password', 'salt', 10000, 64);
```

## TON mnemonics

TON uses the English BIP-39 word list with its own rules for validation and key derivation.
`mnemonicNew` generates 24 words by default. For the same words and password,
`mnemonicToPrivateKey` and `mnemonicToWalletKey` derive the same key pair.

`mnemonicToSeed` joins the words with `words.join(' ')`, preserving each word's case and surrounding whitespace.
`mnemonicValidate` and the other `mnemonicTo*` functions exported by `@ton/crypto` apply `word.toLowerCase().trim()` to each word
without changing the original array. All of these functions preserve case and whitespace in the password.

The library uses `mnemonicWordList` for both generation and validation. Copy the array before editing it.

```ts
import {
    mnemonicNew, mnemonicValidate, mnemonicToPrivateKey, mnemonicToWalletKey,
    mnemonicToSeed, mnemonicToHDSeed, mnemonicWordList, tep911
} from '@ton/crypto';
import type { KeyPair } from '@ton/crypto';

const password: string | null = null; // Optional password
const words: string[] = await mnemonicNew(24, password);
const valid: boolean = await mnemonicValidate(words, password);
const keyPair: KeyPair = await mnemonicToPrivateKey(words, password);
const walletKeyPair: KeyPair = await mnemonicToWalletKey(words, password);
const seed: Buffer = await mnemonicToSeed(words, 'Seed text', password); // 64 bytes
const hdSeed: Buffer = await mnemonicToHDSeed(words, password); // 64 bytes
const mlDsa44Seed: Buffer = await tep911.mnemonicToMlDsa44Seed(words, password); // 32 bytes
const slhDsaSha2_192sSeed: Buffer = await tep911.mnemonicToSlhDsaSha2_192sSeed(words, password); // 72 bytes
const wordlist = mnemonicWordList.slice(); // Editable copy
```

## Post-quantum reserve keys (TEP-911)

[TEP-911](https://github.com/ton-blockchain/TEPs/blob/master/text/0911-post-quantum-backup-commitments.md)
defines post-quantum backup commitments for TON wallets using ML-DSA-44 and SLH-DSA-SHA2-192s.

> [!NOTE]
> TEP-911 covers reserve keys only. A separate standard for deriving primary
> post-quantum signing keys for new wallets is currently under development.

Starting with `@ton/crypto` 4.0.2, use the `tep911` namespace for reserve key derivation.
The original top-level functions remain available as deprecated aliases.

| Scheme | Native TON mnemonic | BIP-39 seed | Seed size |
| --- | --- | --- | ---: |
| ML-DSA-44 | `tep911.mnemonicToMlDsa44Seed(words)` | `tep911.deriveMlDsa44Seed(root, index)` | 32 bytes |
| SLH-DSA-SHA2-192s | `tep911.mnemonicToSlhDsaSha2_192sSeed(words)` | `tep911.deriveSlhDsaSha2_192sSeed(root, index)` | 72 bytes |

For BIP-39, use the 64-byte seed before HD derivation. The optional TON account index
is recommended to prevent reserve key reuse across accounts.

The separate ESM entry point for public key generation, signing and verification
requires `@noble/post-quantum`. npm installs it by default as an optional dependency.
If you skipped optional dependencies (for example, with `--omit=optional`), run
`npm install @noble/post-quantum@0.8.0`.

On Node.js 20.19.0 or later, save this example as `reserve.mjs` and run `node reserve.mjs`.
For TypeScript 4.7 or later, use `reserve.mts` with `module` and `moduleResolution`
set to `NodeNext` and `target` set to `ES2022`. Keep the `.mjs` extension in the import.

```js
import { mnemonicNew, tep911 } from '@ton/crypto';
import { mlDsa44 } from '@ton/crypto/post-quantum.mjs';

const words = await mnemonicNew(24);
const message = new TextEncoder().encode('Hello');
const seed = await tep911.mnemonicToMlDsa44Seed(words);
try {
    const publicKey = mlDsa44.publicKeyFromSeed(seed);
    const signature = mlDsa44.sign(message, seed);
    const valid = mlDsa44.verify(message, signature, publicKey);
    console.log(valid); // true
} finally {
    seed.fill(0);
}
```

`slhDsaSha2_192s` provides the same API. Both schemes support an optional signing
context of up to 255 bytes. In browsers, run these synchronous operations in a worker.

## NaCl-compatible Ed25519 signing
Ed25519 is used by TON in contracts to check signatures.

```ts
import { getSecureRandomBytes, keyPairFromSeed, keyPairFromSecretKey, sign, signVerify } from '@ton/crypto';
import type { KeyPair } from '@ton/crypto';

const data = Buffer.from('Hello world!');

// Create a key pair
const seed: Buffer = await getSecureRandomBytes(32); // Seed is always 32 bytes
const keypair: KeyPair = keyPairFromSeed(seed);
const keypair2: KeyPair = keyPairFromSecretKey(keypair.secretKey); // Restore the same key pair

// Sign
const signature: Buffer = sign(data, keypair.secretKey);

// Verify
const valid: boolean = signVerify(data, signature, keypair.publicKey);
```

## NaCl-compatible symmetric encryption

```ts
import { sealBox, openBox, getSecureRandomBytes } from '@ton/crypto';

const data = Buffer.from('Hello world!');

// Encryption
const key: Buffer = await getSecureRandomBytes(32); // Key is always 32 bytes and secret
const nonce: Buffer = await getSecureRandomBytes(24); // Nonce is always 24 bytes and public
const sealed: Buffer = sealBox(data, nonce, key); // Sealed box

// Decryption
const decrypted: Buffer | null = openBox(sealed, nonce, key); // Decrypted with integrity check. null if failed.
```

## SLIP-10 Ed25519 HD Keys

`deriveEd25519Path` returns a 32-byte seed for an Ed25519 key pair.
Pass each index as an integer from 0 to `2 ** 31 - 1`. The function hardens every step.

```ts
import { mnemonicNew, mnemonicToHDSeed, deriveEd25519Path, keyPairFromSeed } from '@ton/crypto';
import type { KeyPair } from '@ton/crypto';

const mnemonics: string[] = await mnemonicNew();
const seed: Buffer = await mnemonicToHDSeed(mnemonics);

// Path: m/0'/1'/2'/3'
const derivedSeed: Buffer = await deriveEd25519Path(seed, [0, 1, 2, 3]);
const keyPair: KeyPair = keyPairFromSeed(derivedSeed);
```

## SLIP-21 Symmetric HD Keys

`deriveSymmetricPath` returns a 32-byte symmetric key. Pass the path as an ordered
array of string labels, one per level.

```ts
import { mnemonicNew, mnemonicToHDSeed, deriveSymmetricPath } from '@ton/crypto';

const mnemonics: string[] = await mnemonicNew();
const seed: Buffer = await mnemonicToHDSeed(mnemonics);

// Path: m/"ton-seed"/"some-key"/"some-key2"
const derivedKey: Buffer = await deriveSymmetricPath(seed, ['ton-seed', 'some-key', 'some-key2']);
```

# License

MIT
