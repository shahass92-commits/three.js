import {existsSync} from 'node:fs';
import {Config} from '@remotion/cli/config';

Config.setVideoImageFormat('jpeg');
// Software WebGL so the three.js scenes render on machines without a GPU.
Config.setChromiumOpenGlRenderer('swangle');

// Optional: point Remotion at a local headless Chrome (otherwise it downloads its own).
const browser = process.env.REMOTION_BROWSER;
if (browser && existsSync(browser)) {
	Config.setBrowserExecutable(browser);
}
