import { LabApp } from './app/LabApp.js';

const root = document.querySelector('#app');
if (!(root instanceof HTMLElement)) {
  throw new Error('Planet Matter Lab root element was not found.');
}

const app = new LabApp(root);
app.mount();
