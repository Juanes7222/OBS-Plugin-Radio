const esbuild = require('esbuild');
const { copyFileSync, mkdirSync } = require('node:fs');

const isWatch = process.argv.includes('--watch');

// OBS can open the panel offline, without a font CDN or node_modules.
mkdirSync('dist', { recursive: true });
const manrope = 'node_modules/@fontsource-variable/manrope';
const dseg = 'node_modules/dseg';
copyFileSync(`${manrope}/files/manrope-latin-wght-normal.woff2`, 'dist/manrope.woff2');
copyFileSync(`${manrope}/LICENSE`, 'dist/manrope-license.txt');
copyFileSync(`${dseg}/fonts/DSEG7-Classic/DSEG7Classic-Bold.woff2`, 'dist/dseg.woff2');
copyFileSync(`${dseg}/DSEG-LICENSE.txt`, 'dist/dseg-license.txt');
copyFileSync('assets/transmitter.svg', 'dist/transmitter.svg');

/** @type {import('esbuild').BuildOptions} */
const options = {
    entryPoints: ['js/main.js'],
    outfile: 'dist/bundle.js',
    bundle: true,
    format: 'iife',
    // OBS loads this file from disk; minifying cuts parse time for free.
    minify: !isWatch,
    sourcemap: isWatch ? 'inline' : false,
    legalComments: 'none',
};

if (isWatch) {
    esbuild.context(options)
        .then(async context => {
            await context.watch();
            console.log('Watching js/main.js for changes...');
        })
        .catch(() => process.exit(1));
} else {
    esbuild.build(options).catch(() => process.exit(1));
}
