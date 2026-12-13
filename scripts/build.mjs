import { cp, mkdir, rm } from 'node:fs/promises';

await rm('dist', { recursive: true, force: true });
await mkdir('dist', { recursive: true });
await cp('index.html', 'dist/index.html');
await cp('favicon.svg', 'dist/favicon.svg');
await cp('agent-capabilities.json', 'dist/agent-capabilities.json');
await cp('evidence', 'dist/evidence', { recursive: true });
await cp('transition-slab.html', 'dist/transition-slab.html');
await cp('transition-slab-control.html', 'dist/transition-slab-control.html');
await cp('transition-stress.html', 'dist/transition-stress.html');
await cp('foundation-grounding.html', 'dist/foundation-grounding.html');
await cp('feature-projection.html', 'dist/feature-projection.html');
await cp('planet-viewer.html', 'dist/planet-viewer.html');
await cp('pml-build.json', 'dist/pml-build.json');
await cp('src', 'dist/src', { recursive: true });
console.log('Built the research laboratory, agent capability map, existing instruments, and standalone Planet Specimen 001.');
