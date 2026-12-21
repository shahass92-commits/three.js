import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';

export const INTER = 'Inter';
export const MONO = 'JetBrains Mono';
export const MINT = '#8fe3c4';

for (const w of ['500', '600', '700', '800']) {
	loadFont({family: INTER, url: staticFile(`fonts/inter-latin-${w}-normal.woff2`), weight: w});
}
for (const w of ['400', '500']) {
	loadFont({family: MONO, url: staticFile(`fonts/jetbrains-mono-latin-${w}-normal.woff2`), weight: w});
}
