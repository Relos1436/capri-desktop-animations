// Run with Node to build a single local HTML file. No bundler or web server needed.
import {readFile, writeFile} from 'node:fs/promises';
const read = file => readFile(new URL(file, import.meta.url), 'utf8');
const [html, demo, gaze, license, zap, teleport] = await Promise.all([
  'index.html', 'demo.mjs', '../eye-tracking/gaze.mjs', '../eye-tracking/LICENSE',
  'redline.mjs', 'diagonal-shatter.mjs'
].map(read));
const script = [
  '/* License for gazeOffset only\n' + license + '\n*/', gaze, zap, teleport,
  demo.replace(/^import .*;$/gm, '')
].join('\n');
if (/<\/script/i.test(script)) throw new Error('Unexpected script end in module');
const marker = '<script type="module" src="./demo.mjs"></script>';
if (!html.includes(marker)) throw new Error('Missing demo script');
const packed = html.replace(marker, () => '<script type="module">\n' + script + '\n</script>');
await writeFile(process.argv[2] ?? 'Capri-Motion-Lab.html', packed, {flag:'wx'});
