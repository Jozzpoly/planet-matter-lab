import { cp, mkdir, rm } from 'node:fs/promises';

await rm('dist', { recursive: true, force: true });
await mkdir('dist', { recursive: true });
await cp('index.html', 'dist/index.html');
await cp('favicon.svg', 'dist/favicon.svg');
await cp('transition-slab.html', 'dist/transition-slab.html');
await cp('transition-slab-control.html', 'dist/transition-slab-control.html');
await cp('transition-stress.html', 'dist/transition-stress.html');
await cp('foundation-grounding.html', 'dist/foundation-grounding.html');
await cp('feature-projection.html', 'dist/feature-projection.html');
await cp('src', 'dist/src', { recursive: true });
console.log('Built dependency-free static laboratory, transition stress instruments, archived smooth control, foundation grounding lab, feature projection lab, and explicit favicon in dist/.');
