import { deriveMnemonicsPath } from '../hd/mnemonics';
import { mnemonicFromRandomSeed, mnemonicNew } from './mnemonic';

describe('Mnemonic word count', () => {
    const seed = Buffer.alloc(32);
    const generators = {
        mnemonicNew,
        mnemonicFromRandomSeed: (count: number) => mnemonicFromRandomSeed(seed, count),
        deriveMnemonicsPath: (count: number) => deriveMnemonicsPath(seed, [], count),
    };

    for (const [name, generate] of Object.entries(generators)) {
        for (const count of [0, -1, NaN, 12.5, Infinity, 2 ** 32]) {
            it(`${name} rejects a word count of ${count} with RangeError`, async () => {
                const error = await generate(count).then(() => null, error => error);
                expect(error instanceof RangeError).toBe(true);
            });
        }
    }
});
