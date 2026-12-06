# C0-S0b.4 recovered package — archive reconstruction

The original 2026-12-06 package was checked locally against its SHA256SUMS and its focused tests were rerun with Node v22.16.0: **49/49 passed**. This is an isolated package receipt, not a full-repository test/check/build receipt.

The original gzip tar archive is stored losslessly as eight UTF-8 base64 shards in this directory. Reconstruct it before extracting:

```powershell
$shardDir = "research-archives/c0-s0b4-review-2026-12-06.tar.gz.b64"
$parts = Get-ChildItem $shardDir -Filter "part-*.txt" | Sort-Object Name | ForEach-Object {
  (Get-Content -Raw $_.FullName).Trim()
}
$base64 = $parts -join ""
$archive = "research-archives/c0-s0b4-review-2026-12-06.tar.gz"
[IO.File]::WriteAllBytes($archive, [Convert]::FromBase64String($base64))
Get-FileHash $archive -Algorithm SHA256
```

The SHA-256 of the reconstructed archive must be:

`8ea46edf53cd804126a218791bb8f2c11299e05a9e96118e8fc853c628456d08`

Then extract it:

```powershell
tar -xzf research-archives/c0-s0b4-review-2026-12-06.tar.gz -C .
```

Do not confuse archive preservation with integration. The archived root-identity bridge tests use synthetic contract reports; a true event-order ↔ saddle ↔ bridge test remains open. See [Active Direction and Continuation Protocol](../../docs/ACTIVE_DIRECTION_AND_CONTINUATION_PROTOCOL_2026-12-06.md).
