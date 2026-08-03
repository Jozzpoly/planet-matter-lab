import { readFile } from 'node:fs/promises';

const report = JSON.parse(await readFile('artifacts/feature-projection-stateful-input-diagnostic.json', 'utf8'));
const fail = (message) => { throw new Error(message); };

if (report.status !== 'stateful-diagnostic-complete') fail(`Unexpected diagnostic status: ${report.status}`);
if (!(report.after.viewRevision > report.before.viewRevision)) {
  fail(`Native orbit did not advance view revision: ${report.before.viewRevision} -> ${report.after.viewRevision}`);
}
if (report.after.lastViewAction !== 'orbit') fail(`Last native view action is ${report.after.lastViewAction}, expected orbit.`);
if (report.after.runCount !== report.before.runCount) fail(`Native orbit changed scientific run: ${report.before.runCount} -> ${report.after.runCount}`);
if (report.after.sessionStatus !== 'committed') fail(`Native orbit left session in ${report.after.sessionStatus}.`);
for (const eventType of ['pointerdown', 'pointermove', 'pointerup', 'mousedown', 'mousemove', 'mouseup']) {
  if (!(report.eventTypeCounts[eventType] > 0)) fail(`Native orbit trace is missing ${eventType}.`);
}
if (report.before.element !== 'canvas.projection-canvas' || report.before.panel !== 'scalar') {
  fail(`Native orbit started over unexpected element: ${report.before.element}, panel=${report.before.panel}`);
}

console.log(`FEATURE_PROJECTION_NATIVE_ORBIT_PASS revision=${report.before.viewRevision}->${report.after.viewRevision} events=${JSON.stringify(report.eventTypeCounts)}`);
