export const serializeReport = (report) => JSON.stringify({
  ...report,
  evidence: {
    ...report.evidence,
    samplePositions: Array.from(report.evidence.samplePositions),
    sampleSignedDistances: Array.from(report.evidence.sampleSignedDistances),
    normalSegments: Array.from(report.evidence.normalSegments),
  },
}, null, 2);
