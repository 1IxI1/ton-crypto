module.exports = function (config) {
    const files = ['./karma.setup.js', 'src/**/*.spec.ts'];
    if (!config.coreOnly) {
        files.push('test/post-quantum.browser.mjs');
    }

    config.set({
        plugins: [
            'karma-webpack',
            'karma-jasmine',
            'karma-chrome-launcher'
        ],

        webpack: {
            resolve: {
                fallback: { "crypto": false },
                extensions: ['.js', '.ts', '.json']
            },
            module: {
                rules: [
                    {
                        test: /\.ts$/,
                        use: 'ts-loader'
                    },
                ],
            }
        },

        basePath: '',

        frameworks: ['jasmine', 'webpack'],

        files,

        browsers: ['ChromeHeadless'],

        preprocessors: Object.fromEntries(files.map(pattern => [pattern, ['webpack']])),
    });
};
