# PML redundant-branch rename helper
# PowerShell 5.1+; requires GitHub CLI (gh) authenticated for Jozzpoly/planet-matter-lab.
#
# Guarded rename:
#   1. verifies each source still has the audited SHA;
#   2. creates DELETE/<old-name> at that same SHA;
#   3. verifies ALL replacement refs;
#   4. only then deletes the old names.
#
# No commits are rewritten. The three retained refs are never moved.
# If a step fails, the script stops. Any already-created DELETE refs are safe
# duplicates; rerun after resolving the reported issue.

$ErrorActionPreference = 'Stop'
$Repo = 'Jozzpoly/planet-matter-lab'
$DeletePrefix = 'DELETE/'

$Plan = @(
    @{ Old = 'archive/first-research-run-2026-08-03'; Sha = '3fae5b4a46189e5d36e42f5bcda6e07de20208d3'; ReachableFrom = 'revival' },
    @{ Old = 'feature/plane-crease-certificate-v0'; Sha = '3fae5b4a46189e5d36e42f5bcda6e07de20208d3'; ReachableFrom = 'revival' },
    @{ Old = 'foundation/grounding-v0'; Sha = 'f029b330b09a593356740d914fc769829dba40a2'; ReachableFrom = 'revival' },
    @{ Old = 'lab/cartesian-baseline-v0'; Sha = 'dede6ac254e380216c9ba58658d9aada6d64a499'; ReachableFrom = 'revival' },
    @{ Old = 'lab/chunk-publication-v0'; Sha = 'd4b89f61546ee97820e6a80a70c8eb8c7194400d'; ReachableFrom = 'revival' },
    @{ Old = 'lab/chunk-revision-race-v0'; Sha = 'f421c7ff51ad62b1c5bce50aaf2a97c287723ba1'; ReachableFrom = 'revival' },
    @{ Old = 'lab/coarse-fine-baseline-v0'; Sha = 'b6a9f38885cf43d72c64158199fd596dbe665811'; ReachableFrom = 'revival' },
    @{ Old = 'lab/coarse-fine-strategies-v0'; Sha = 'e4fbbac7c693b447c805761243cb0839d782bda6'; ReachableFrom = 'revival' },
    @{ Old = 'lab/independent-chunks-v0'; Sha = 'f5fd677e506dba0cb9bc8bd1069c62a621b45905'; ReachableFrom = 'revival' },
    @{ Old = 'lab/partial-publication-v0'; Sha = 'be25c3f490c0346f579e37c72e9077b98b627461'; ReachableFrom = 'revival' },
    @{ Old = 'lab/scaffold-v0'; Sha = 'ab89c2aae7b8c5df8c010a1565bfe9365c6abd7d'; ReachableFrom = 'revival' },
    @{ Old = 'lab/sdf-locality-v0'; Sha = '6ac327561f19f4fb4b01ff8a69d5025d74f700e3'; ReachableFrom = 'revival' },
    @{ Old = 'lab/surface-reconstruction-v0'; Sha = 'a514bd43bebae7a31a029127b012062be76798db'; ReachableFrom = 'revival' },
    @{ Old = 'lab/topology-boundaries-v0'; Sha = '33b5d63b2e84d0212268dcb760140212cdb899fe'; ReachableFrom = 'revival' },
    @{ Old = 'lab/transition-slab-v0'; Sha = 'c40fc18eaac9dd133e24bdd74fa6cc6421ecb330'; ReachableFrom = 'revival' },
    @{ Old = 'lab/transition-stress-v0'; Sha = 'f47fbad32a8474d11e21d32d9c7ae893b05842da'; ReachableFrom = 'revival' },
    @{ Old = 'research/foundation-v0'; Sha = 'df4ad586fbb1c9b4f3beb548620254770ecd160f'; ReachableFrom = 'revival' },
    @{ Old = 'research/tournament-0-foundation'; Sha = '53001c19e55575f21f90e2a97c351185614414dc'; ReachableFrom = 'main' }
)

function Invoke-Gh {
    param([Parameter(Mandatory = $true)][string[]]$Arguments)
    $output = & gh @Arguments
    if ($LASTEXITCODE -ne 0) {
        throw "GitHub CLI failed (exit $LASTEXITCODE): gh $($Arguments -join ' ')"
    }
    return $output
}

function Get-BranchMap {
    $raw = Invoke-Gh -Arguments @('api', "repos/$Repo/branches?per_page=100")
    $items = ConvertFrom-Json -InputObject ($raw | Out-String)
    $map = @{}
    foreach ($item in $items) {
        $map[[string]$item.name] = [pscustomobject]@{
            Sha = [string]$item.commit.sha
            Protected = [bool]$item.protected
        }
    }
    return $map
}

Write-Host 'PML branch rename preflight' -ForegroundColor Cyan
if (-not (Get-Command gh -ErrorAction SilentlyContinue)) {
    throw 'GitHub CLI (gh) is not installed. Install GitHub CLI and authenticate, then rerun this script.'
}
Invoke-Gh -Arguments @('auth', 'status', '--hostname', 'github.com') | Out-Null

$repoInfo = ConvertFrom-Json -InputObject ((Invoke-Gh -Arguments @('api', "repos/$Repo")) | Out-String)
if ($repoInfo.default_branch -ne 'main') {
    throw "Unexpected default branch '$($repoInfo.default_branch)'; expected 'main'. No changes made."
}

$before = Get-BranchMap
$requiredRetained = @{
    'main' = '0d19a54f80af3a8e7212fc4246cd767fa5ec4820'
    'research/track-c-c0' = 'bd413f90079f0ff274f9d47164aa819a73025b81'
}
foreach ($name in $requiredRetained.Keys) {
    if (-not $before.ContainsKey($name)) { throw "Required retained branch '$name' is missing. No changes made." }
    if ($before[$name].Sha -ne $requiredRetained[$name]) {
        throw "Retained branch '$name' moved from the audited SHA. No changes made."
    }
    if ($before[$name].Protected) {
        throw "Retained branch '$name' has unexpected protection state. No changes made."
    }
}
if (-not $before.ContainsKey('revival/boot-to-planet-v0')) {
    throw 'The writable synthesis branch is missing. No changes made.'
}
$revivalHeadAtStart = $before['revival/boot-to-planet-v0'].Sha

# Independently re-prove ancestry by commit SHA, not by branch-name route parsing.
# The compare endpoint receives two SHAs, so branch names with slashes are irrelevant.
foreach ($item in $Plan) {
    $baseSha = if ($item.ReachableFrom -eq 'main') {
        $requiredRetained['main']
    } else {
        $revivalHeadAtStart
    }
    $comparisonRaw = Invoke-Gh -Arguments @('api', "repos/$Repo/compare/${baseSha}...$($item.Sha)")
    $comparison = ConvertFrom-Json -InputObject ($comparisonRaw | Out-String)
    if ($comparison.ahead_by -ne 0 -or $comparison.status -notin @('behind', 'identical')) {
        throw "Ancestry check failed for '$($item.Old)' against '$($item.ReachableFrom)': status=$($comparison.status), ahead_by=$($comparison.ahead_by). No refs will be created or deleted."
    }
}

# Only the audited branch set and its explicitly named DELETE replacements are allowed.
# This also makes a partially completed run resumable without touching unrelated refs.
$allowedNames = @{
    'main' = $true
    'revival/boot-to-planet-v0' = $true
    'research/track-c-c0' = $true
}
foreach ($item in $Plan) {
    $allowedNames[$item.Old] = $true
    $allowedNames[$DeletePrefix + $item.Old] = $true
}
$unexpected = @($before.Keys | Where-Object { -not $allowedNames.ContainsKey($_) })
if ($unexpected.Count -gt 0) {
    throw "Unexpected branch refs exist outside the audited cleanup set: $($unexpected -join ', '). Re-audit before proceeding."
}

# Stop if any open pull request uses a source or destination branch.
$openPulls = Invoke-Gh -Arguments @('api', "repos/$Repo/pulls?state=open&per_page=100")
$pullList = ConvertFrom-Json -InputObject ($openPulls | Out-String)
$candidateNames = @{}
foreach ($item in $Plan) {
    $candidateNames[$item.Old] = $true
    $candidateNames[$DeletePrefix + $item.Old] = $true
}
foreach ($pull in $pullList) {
    if ($candidateNames.ContainsKey([string]$pull.head.ref)) {
        throw "Open PR #$($pull.number) uses candidate branch '$($pull.head.ref)'. No changes made."
    }
}

# Validate all source refs and destination names before creating anything.
foreach ($item in $Plan) {
    $newName = $DeletePrefix + $item.Old
    $sourceExists = $before.ContainsKey($item.Old)
    $targetExists = $before.ContainsKey($newName)

    if ($sourceExists) {
        if ($before[$item.Old].Sha -ne $item.Sha) {
            throw "Source '$($item.Old)' moved. Expected $($item.Sha), found $($before[$item.Old].Sha). No changes made."
        }
        if ($before[$item.Old].Protected) {
            throw "Source '$($item.Old)' is protected. No changes made."
        }
    }

    if ($targetExists -and $before[$newName].Sha -ne $item.Sha) {
        throw "Destination '$newName' already exists at a different SHA. No changes made."
    }
    if (-not $sourceExists -and -not $targetExists) {
        throw "Both source '$($item.Old)' and destination '$newName' are missing. No changes made."
    }
}

Write-Host ("Preflight passed: {0} candidates; 3 retained branches; no open PRs use the candidates." -f $Plan.Count) -ForegroundColor Green
Write-Host 'Creating or validating all DELETE/* refs first...' -ForegroundColor Cyan

foreach ($item in $Plan) {
    $newName = $DeletePrefix + $item.Old
    $current = Get-BranchMap

    if ($current.ContainsKey($newName)) {
        if ($current[$newName].Sha -ne $item.Sha) {
            throw "Destination '$newName' changed during execution. Stopped before deleting any old refs."
        }
        Write-Host "Already prepared: $newName"
        continue
    }

    if (-not $current.ContainsKey($item.Old) -or $current[$item.Old].Sha -ne $item.Sha) {
        throw "Source '$($item.Old)' changed or disappeared during execution. Stopped before deleting any old refs."
    }

    Invoke-Gh -Arguments @(
        'api', '--method', 'POST', "repos/$Repo/git/refs",
        '-f', "ref=refs/heads/$newName",
        '-f', "sha=$($item.Sha)"
    ) | Out-Null
    Write-Host "Created: $newName"
}

# Verify the complete replacement set before deleting any original branch.
$prepared = Get-BranchMap
foreach ($item in $Plan) {
    $newName = $DeletePrefix + $item.Old
    if (-not $prepared.ContainsKey($newName) -or $prepared[$newName].Sha -ne $item.Sha) {
        throw "Verification failed for '$newName'. No original branch has been deleted by this phase."
    }
}
if ($prepared['main'].Sha -ne $requiredRetained['main'] -or
    $prepared['research/track-c-c0'].Sha -ne $requiredRetained['research/track-c-c0'] -or
    $prepared['revival/boot-to-planet-v0'].Sha -ne $revivalHeadAtStart) {
    throw 'A retained branch moved during preparation. No original branch will be deleted.'
}

Write-Host 'All 18 DELETE/* refs verified at exact original SHAs.' -ForegroundColor Green
Write-Host 'Removing the old names; their replacement refs already exist and are verified...' -ForegroundColor Cyan

foreach ($item in $Plan) {
    $newName = $DeletePrefix + $item.Old
    $current = Get-BranchMap

    if (-not $current.ContainsKey($newName) -or $current[$newName].Sha -ne $item.Sha) {
        throw "Replacement '$newName' is no longer at the expected SHA. Stopped."
    }
    if (-not $current.ContainsKey($item.Old)) {
        Write-Host "Old name already absent: $($item.Old)"
        continue
    }
    if ($current[$item.Old].Sha -ne $item.Sha) {
        throw "Old branch '$($item.Old)' moved during execution. Stopped without deleting that ref."
    }

    Invoke-Gh -Arguments @('api', '--method', 'DELETE', "repos/$Repo/git/refs/heads/$($item.Old)") | Out-Null
    Write-Host "Renamed: $($item.Old) -> $newName"
}

$after = Get-BranchMap
foreach ($item in $Plan) {
    $newName = $DeletePrefix + $item.Old
    if (-not $after.ContainsKey($newName) -or $after[$newName].Sha -ne $item.Sha) {
        throw "Final verification failed: '$newName' is missing or moved."
    }
    if ($after.ContainsKey($item.Old)) {
        throw "Final verification failed: old name '$($item.Old)' still exists."
    }
}
if ($after['main'].Sha -ne $requiredRetained['main'] -or
    $after['research/track-c-c0'].Sha -ne $requiredRetained['research/track-c-c0'] -or
    $after['revival/boot-to-planet-v0'].Sha -ne $revivalHeadAtStart) {
    throw 'Final verification failed: a retained branch moved.'
}

Write-Host ''
Write-Host 'SUCCESS: all 18 redundant branches now have the DELETE/ prefix.' -ForegroundColor Green
Write-Host 'The three retained branches are unchanged: main, revival/boot-to-planet-v0, research/track-c-c0.'
Write-Host 'You can now delete the 18 DELETE/* branches in GitHub.'
foreach ($item in $Plan) {
    Write-Host ("  {0}" -f ($DeletePrefix + $item.Old))
}
Write-Host ("Branch count after rename: {0} (18 DELETE/* + 3 retained)." -f $after.Count)
