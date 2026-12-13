import {build} from 'esbuild';
import {mkdirSync, readFileSync, writeFileSync, copyFileSync} from 'node:fs';

const config = {bundle:true, minify:true, target:'es2020', format:'esm', legalComments:'eof'};
await build({...config,entryPoints:['src/quiz.js'],format:'iife',minify:false,outfile:'branches/portfolio-quiz.js'});
copyFileSync('node_modules/@fontsource-variable/montserrat/LICENSE','assets/montserrat-LICENSE.txt');
copyFileSync('node_modules/@fontsource-variable/montserrat/files/montserrat-latin-wght-normal.woff2','assets/montserrat.woff2');
await build({...config, entryPoints:['src/entry.tsx'], jsx:'automatic', outfile:'assets/site.js'});
const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Crystalline — Human × Snowflake</title>
  <meta name="description" content="An interactive study of individuality and connection. Same structure. Different paths. Different individuals.">
  <link rel="icon" href="/favicon.svg">
  <link rel="stylesheet" href="/global.css">
  <style>@font-face{font-family:Montserrat;src:url(/assets/montserrat.woff2) format("woff2");font-weight:100 900;font-display:swap}</style>
  <link rel="stylesheet" href="/assets/site.css?v=33">
  <script type="module" src="/assets/site.js?v=34"></script>
  <script>
    if (!location.pathname.startsWith('/result')) {
      const params = new URLSearchParams(location.search);
      const gallery = params.get('chapter') === 'observations' || location.hash === '#observations';
      const index = Math.min(5, Math.max(0, parseInt(params.get('index'),10)||0));
      const preload = document.createElement('link');
      preload.rel = 'preload';
      preload.as = 'image';
      preload.type = 'image/avif';
      preload.fetchPriority = 'high';
      preload.href = gallery ? '/fast/observations/story-0'+(index+1)+'.avif' : '/fast/snowflakes/snowflake_gradient.avif';
      document.head.append(preload);
    }
  </script>
</head>
<body><div id="root"></div></body>
</html>`;
for (const dir of ['.', 'dimensions', 'result', 'snowflake-switcher']) {
  mkdirSync(dir, {recursive:true});
  writeFileSync(dir+'/index.html', html);
}
const tech = readFileSync('src/technology.html','utf8');
const moduleTag = /<script type="module">([\s\S]*?)<\/script>/;
await build({...config, stdin:{contents:tech.match(moduleTag)[1],resolveDir:process.cwd()}, outfile:'assets/technology.js'});
copyFileSync('node_modules/three/LICENSE','assets/three-LICENSE.txt');
copyFileSync('node_modules/@fontsource-variable/inter/LICENSE','assets/inter-LICENSE.txt');
copyFileSync('node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2','assets/inter.woff2');
writeFileSync('branches/05/index.html',tech
  .replace(/<script type="importmap">[\s\S]*?<\/script>/,'')
  .replace(/<link [^>]*fonts\.(?:googleapis|gstatic)\.com[^>]*>/g,'')
  .replace('</head>',`<style>@font-face{font-family:Inter;src:url(/assets/inter.woff2) format("woff2");font-weight:100 900;font-display:swap}</style></head>`)
  .replace(moduleTag,'<script type="module" src="/assets/technology.js?v=33"></script>'));

// Include the reset inline so it runs even on a slow connection. Rebuilds replace the same block.
const reset = '<script data-restart>\n' + readFileSync('src/restart.js','utf8').trim() + '\n</script>';
const routes = ['.', 'dimensions', 'result', 'snowflake-switcher',
  ...Array.from({length:6}, (_, i) => 'branches/0' + (i+1))];
for (const dir of routes) {
  const file = dir + '/index.html';
  const source = readFileSync(file,'utf8').replace(/\n<script data-restart>[\s\S]*?<\/script>/, '');
  const page = source.replace(/<meta charset=[^>]+>/i, tag => tag + '\n' + reset);
  if (page === source) throw new Error('Missing charset in ' + file);
  writeFileSync(file, page);
}

