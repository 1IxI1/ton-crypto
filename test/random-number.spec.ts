import { getSecureRandomBytes } from '@ton/crypto-primitives';
import { getSecureRandomNumber } from '../src/primitives/getSecureRandom';

jest.mock('@ton/crypto-primitives', () => ({
    getSecureRandomBytes: jest.fn()
}));

const bytes = getSecureRandomBytes as jest.MockedFunction<typeof getSecureRandomBytes>;

describe('getSecureRandomNumber', () => {
    beforeEach(() => {
        bytes.mockReset().mockImplementation(() => {
            throw new Error('Unexpected request for random bytes');
        });
    });

    it('returns the only possible integer without requesting bytes', async () => {
        await expect(getSecureRandomNumber(-3, -2)).resolves.toBe(-3);
        expect(bytes).not.toHaveBeenCalled();
    });

    it.each([
        { min: -5, max: 251, data: [0], expected: -5 },
        { min: 0, max: 2048, data: [0xff, 0xff], expected: 2047 },
        { min: 0, max: 65536, data: [1, 2], expected: 258 },
        { min: 0, max: 2 ** 32, data: [0x80, 0, 0, 0], expected: 2 ** 31 },
        { min: 0, max: 2 ** 52 + 1, data: [0x10, 0, 0, 0, 0, 0, 0], expected: 2 ** 52 },
        { min: -1, max: Number.MAX_SAFE_INTEGER, data: Array(7).fill(0xff), expected: Number.MAX_SAFE_INTEGER - 1 }
    ])('uses the required bytes for [$min, $max)', async ({ min, max, data, expected }) => {
        bytes.mockReturnValueOnce(Buffer.from(data));
        await expect(getSecureRandomNumber(min, max)).resolves.toBe(expected);
        expect(bytes.mock.calls).toEqual([[data.length]]);
    });

    it('retries when the candidate equals the exclusive upper bound', async () => {
        bytes.mockReturnValueOnce(Buffer.from([10])).mockReturnValueOnce(Buffer.from([3]));
        await expect(getSecureRandomNumber(0, 10)).resolves.toBe(3);
        expect(bytes.mock.calls).toEqual([[1], [1]]);
    });

    it('rejects the promise if the byte provider throws', async () => {
        const error = new Error('Byte provider failed');
        bytes.mockImplementationOnce(() => { throw error; });
        await expect(getSecureRandomNumber(0, 10)).rejects.toBe(error);
    });

    it.each([
        [5, 4], [5, 5],
        [0.5, 2], [0, 1.5],
        [NaN, 1], [0, NaN],
        [-Infinity, 1], [0, Infinity],
        [-(2 ** 53), -1], [1, 2 ** 53],
        [Number.MIN_SAFE_INTEGER, Number.MAX_SAFE_INTEGER],
        [-2, Number.MAX_SAFE_INTEGER] // Width 2 ** 53 + 1 rounds down to 2 ** 53.
    ])('rejects invalid bounds [%s, %s) without requesting bytes', async (min, max) => {
        await expect(getSecureRandomNumber(min, max)).rejects.toBeInstanceOf(RangeError);
        expect(bytes).not.toHaveBeenCalled();
    });
});
