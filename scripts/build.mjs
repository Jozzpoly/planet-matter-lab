import { cp, mkdir, rm } from 'node:fs/promises';

await rm('dist', { recursive: true, force: true });
await mkdir('dist', { recursive: true });
await cp('index.html', 'dist/index.html');
await cp('transition-slab.html', 'dist/transition-slab.html');
await cp('transition-stress.html', 'dist/transition-stress.html');
await cp('src', 'dist/src', { recursive: true });
console.log('Built dependency-free static laboratory, transition slab, and transition stress playgrounds in dist/.');
