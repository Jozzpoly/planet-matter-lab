import { LabApp } from './app/LabApp.js';
const root = document.getElementById('app');
if (!root) throw new Error('Missing #app root.');
new LabApp(root).mount();
