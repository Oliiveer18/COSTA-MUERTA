// compila el juego en un unico HTML autocontenido: dist/costa-muerta.html
import {build} from 'esbuild';
import {mkdirSync,writeFileSync} from 'node:fs';

const r=await build({entryPoints:['src/main.js'],bundle:true,minify:true,format:'iife',logLevel:'warning',write:false});
const head='<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,user-scalable=no,viewport-fit=cover"><title>Playa - prueba visual</title><meta name="apple-mobile-web-app-capable" content="yes"><style>html,body{margin:0;height:100%;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none}canvas{display:block}#j{display:none;position:fixed;width:120px;height:120px;border-radius:50%;border:2px solid #fff8;pointer-events:none}#k{position:absolute;left:36px;top:36px;width:48px;height:48px;border-radius:50%;background:#fff9}</style><body><div id="j"><div id="k"></div></div><script>';
mkdirSync('dist',{recursive:true});
writeFileSync('dist/costa-muerta.html',head+r.outputFiles[0].text.replaceAll('</script','<\\/script')+'</script></body></html>');
console.log('Listo: dist/costa-muerta.html');
