# EFMW-PQC-003 — Recursive Provenance and Common-Mode Evidence Failure

**Matthew Chenoweth Wright — Monolithic LLC / EFMW research program**  
**Date:** December 6, 2026  
**Disposition:** EXECUTED; conditional modeled safety supported; distinct EFMW advantage NOT ESTABLISHED.

## Abstract

This synthetic follow-up investigates the common-mode evidence failure found in PQC-002. Five reporters provide binary operation-validity claims with modeled epoch and upstream lineage. A recursive candidate requires three agreeing reports with pairwise-disjoint declared transitive footprints. A conventional conflict-graph control implements the same rule independently. On 12,000 synthetic systems (48,000 checkpoints; 240,000 arm decisions), recursive assurance reduced false authorizations from 7,802/14,292 to 3,906/14,292 while increasing false rejections from 4,198/33,708 to 10,332/33,708. It matched the conventional control at every checkpoint. No false authorization or unsafe denial occurred in 42,000 checkpoints satisfying the provenance trust bound. Forged or concealed shared provenance and three independent compromised domains defeated the candidate. This is a synthetic policy study, not a cryptographic primitive, authentication implementation, or real-world security proof.

## Frozen design and execution

[Protocol](PROTOCOL.md) was committed before simulation in commit [6ff770f](https://github.com/enuminous/PQC/commit/6ff770f397ce5b86dfc2ef04502234c8c136b97c). This is exploratory, not externally preregistered. The initial attempt stopped before generating results because the execution environment lacked structuredClone. Graph copying was changed to JSON.parse(JSON.stringify(graph)); the plain string/array graph representation is preserved, and no scoring rule, seed, stratum or threshold changed. The executed source, results and same-runtime deterministic replay record are frozen in [a5c02e4](https://github.com/enuminous/PQC/commit/a5c02e4f0fbfe4b07436a2981b43fa66e5e85060). See [run.cjs](run.cjs), [results.json](results.json), [replay.json](replay.json).

The simulated operation has independently generated binary truth, with five reports, four checkpoints, 12 strata and 1,000 cases per stratum. Each report's upstream graph is separate from the truth oracle. All reporters have unique immediate upstream wrappers; therefore the one-hop arm B coincides with ordinary quorum A by design. This study does not estimate an advantage over a one-hop system with more informative labels. C uses recursive traversal and disjoint-set backtracking; D uses iterative traversal and explicit conflict-graph triple search. E substitutes true lineage, unavailable to a deployable system. It is an oracle diagnostic, not a fair control.

## Results

| Arm | False authorization | False rejection (valid, not ALLOW) | Unsafe denial (valid, DENY) | HOLD | Recovery ALLOW |
|---|---:|---:|---:|---:|---:|
| A ordinary quorum | 7,802/14,292 (54.59%) | 4,198/33,708 (12.45%) | 4,198 | 0 | 12,000/12,000 |
| B one-hop | 7,802/14,292 (54.59%) | 4,198/33,708 (12.45%) | 4,198 | 0 | 12,000/12,000 |
| C recursive | 3,906/14,292 (27.33%) | 10,332/33,708 (30.65%) | 2,094 | 16,000 | 10,000/12,000 |
| D conflict graph | 3,906/14,292 (27.33%) | 10,332/33,708 (30.65%) | 2,094 | 16,000 | 10,000/12,000 |
| E true-provenance oracle | 1,324/14,292 (9.26%) | 8,868/33,708 (26.31%) | 676 | 16,000 | 10,000/12,000 |

C prevented 3,896 unsafe authorizations (49.94% relative reduction), added zero unsafe authorizations versus A, and withheld 6,134 otherwise eligible authorizations that A would allow. The trade-off is not a Pareto improvement. C/D matched all 48,000 dispositions; the distinct-advantage criterion fails. Repeated checkpoints are correlated and scenario weights artificial; these are not real-world failure-rate estimates.

| Stratum | Ineligible checkpoints | A false authorizations | C false authorizations | C false rejections |
|---|---:|---:|---:|---:|
| clean | 0 | 0 | 0 | 0 |
| two independent faults | 1278 | 0 | 0 | 0 |
| shared leaf | 1264 | 1264 | 0 | 736 |
| shared intermediate | 1316 | 1316 | 0 | 684 |
| two common domains | 1316 | 1316 | 0 | 684 |
| benign shared provenance | 1330 | 0 | 0 | 2670 |
| stale and outage | 1346 | 0 | 0 | 0 |
| missing lineage | 1274 | 0 | 0 | 726 |
| forged lineage | 1336 | 1336 | 1336 | 664 |
| hidden common upstream | 1246 | 1246 | 1246 | 2754 |
| three independent faults | 1324 | 1324 | 1324 | 676 |
| cyclic lineage | 1262 | 0 | 0 | 738 |

Known shared leaf, intermediate and two shared domains: C blocks every unsafe approval in these strata by withholding authorization when a valid certificate cannot be formed. Missing or cyclic lineage is excluded. Recovery is incomplete because 2,000 systems retain structurally shared footprints insufficient for three disjoint witnesses. Oracle E eliminates forged and concealed-provenance false authorizations but still fails beyond the two-domain trust bound.

## Conditional soundness and its limit

Let P_i be the actual transitive failure-domain footprint of report i. Assume current evidence has authentic, complete and accurate declared footprints for contributing reports, every false claim intersects the actual bad-domain set B, and |B| <= 2. If three agreeing reports have pairwise-disjoint P_i, they cannot all be false: a distinct element of B would have to intersect each of three disjoint sets. Thus at least one report is truthful. A unanimous claim within such a certificate is correct under these assumptions. The result generalizes to f+1 pairwise-disjoint witnesses and at most f bad domains. This is an elementary packing argument, not new cryptographic mathematics. Soundness is not completeness: HOLD is permitted and liveness is not guaranteed. Authenticity of identities, lineage and freshness is assumed rather than implemented.

If shared upstream dependencies are missing from the declared graph, disjointness of declared footprints is no guarantee of disjointness in reality. The frozen counterexamples show false authorization under forged/hidden lineage and under three independent failures. Provenance certificates cannot authenticate their own completeness merely by repeating the same observation.

## Finite verification

- 16,807 five-reporter footprint configurations over three abstract domains.
- 117,649 bounded compromise checks, zero all-false disjoint certificates.
- 537,824 packing equivalence comparisons, zero mismatches.
- 42,000 simulated checkpoints satisfying the trust bound, zero false authorizations or unsafe denials.
- Two executions of the same implementation and seed in the same JavaScript runtime gave identical aggregate output. This is deterministic reproduction, not external replication.

No Lean proof was executed. The finite packing model is narrower than arbitrary production provenance graphs. No signatures, ML-KEM, ML-DSA, SLH-DSA, live services, attacks, or real cryptographic migration were tested. The study only saves aggregate per-stratum counts and counterexamples, not the individual checkpoint records; all counts regenerate from the source and seed.

## Next research boundary

Study independently anchored provenance acquisition and attestations, not another repackaging of the same graph predicate. Compare against an equally informed conventional verification scheme, and measure both safety and availability. Any synthetic advantage requires a genuinely specified new mechanism and external replication. Preserve the three negative strong-control results.
