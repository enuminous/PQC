# EFMW-PQ — Post-Quantum Cryptographic Assurance

**Monolithic LLC · EFMW research program · Matthew Chenoweth Wright**

Research on evidence-bounded authorization, cryptographic migration assurance, recursive revocation and the independence of verification evidence. This repository is not a cryptographic implementation, security certification, or replacement for NIST post-quantum standards.

## Interactive laboratory

Open [index.html](index.html) locally in a modern browser, or enable GitHub Pages for this repository from the `main` branch and root directory. The HTML is self-contained; no package installation, backend, external requests, or build step is needed. GitHub's normal file viewer displays the source rather than executing it.

- Four exploratory browser models: revocation, quorum, recursive provenance, and proposed anchored attestation.
- Adjustable deterministic seeds, system count, scenario, invalid-operation rate, and checkpoint; paired policy comparisons, evidence inspector, and JSON/CSV exports.
- Twelve executable kernel checks and a separate exact frozen PQC-003 replay using a local web worker.
- The first two historical experiments are replayable through their original Python runners, not numerically reproduced by the browser analogs.
- [Historical PQC-003 one-hop baseline correction](experiments/EFMW-PQC-003/ERRATUM-one-hop.md). The frozen artifact is preserved; the new interactive comparison uses actual immediate upstream links.

## Research registry

| Experiment | Question | Result | Frozen evidence |
|---|---|---|---|
| [PQC-001](experiments/EFMW-PQC-001) | Recursive revocation and evidence freshness | Improvement over basic graph revocation, but identical decisions to equivalent graph control; silent omissions remain | [Original publication](https://github.com/enuminous/papers/tree/e16c77cac09287753d00ff6e3ed2f5969865dbb8/EFMW-PQC-001) |
| [PQC-002](experiments/EFMW-PQC-002) | Incomplete observability and corroborating evidence | Conditional quorum correctness; no advantage over equivalent quorum; common-mode failure remains | [Original publication](https://github.com/enuminous/papers/tree/c4fecdc5d4fab4f8c5961febd43e981f0b380f82/EFMW-PQC-002) |
| [PQC-003](experiments/EFMW-PQC-003/REPORT.md) | Recursive provenance and common-mode failure | 49.94% relative reduction in unsafe authorization versus ordinary quorum, with an availability trade-off; identical conventional conflict-graph control; concealed lineage defeats both | [Frozen execution](https://github.com/enuminous/PQC/tree/a5c02e4f0fbfe4b07436a2981b43fa66e5e85060/experiments/EFMW-PQC-003) |

All three experiments are synthetic. The first two are imported as historical records, including their original manifests; the larger historical raw artifacts are not committed. No universal Lean proof, real cryptographic authentication, or post-quantum security proof has been performed.

## Reproduce PQC-003

Requires Node.js 20+ and no external packages:

```sh
node experiments/EFMW-PQC-003/run.cjs > /tmp/pqc-003-replay.json
diff -u experiments/EFMW-PQC-003/results.json /tmp/pqc-003-replay.json
```

The run uses fixed-seed deterministic synthetic inputs, reports aggregate and per-stratum data and bounded checks, and does not retain a raw per-checkpoint dataset. PQC-001 and PQC-002 use Python standard-library-only runners; see their README files and run from copies so frozen outputs are not overwritten.

## Boundaries

Evidence can be independently signed yet share a common upstream failure domain. Recursive lineage traversal can expose **declared** commonality, not establish that metadata is true or complete. Three disjoint agreeing provenance footprints are sound under the stated bound of two faulty domains, but availability depends on sufficient genuinely diverse evidence. Equivalent conventional algorithms give identical decisions in all three studies.

The project supports accelerated deployment of established post-quantum cryptography. Relevant position statement: [Monolithic statement on AI-driven cryptographic discoveries and mathematical assurance](https://github.com/enuminous/papers/blob/f4d1bff811cacb7888ca2379668ea3c6e673316b/MONOLITHIC-STATEMENT-AI-Cryptography-and-Mathematical-Assurance-2026-12-05.md).

## Next research

See [roadmap](ROADMAP.md). Contributions should state the trust model, preserve negative results, freeze protocols before execution, and use equally informed conventional controls.
