# EFMW-PQC-003 — Recursive Provenance and Common-Mode Evidence Failure

**Frozen design:** 2026-12-06, before this simulation's execution; exploratory, not externally preregistered. Monolithic LLC / EFMW research program.

## Question and scope

Does explicitly tracing transitive evidence dependencies improve modeled authorization over counting reports or checking immediate source labels? Does the recursive candidate differ from a conventional conflict-graph independent-set control given identical evidence? No actual cryptographic primitives, signatures, networks, or attacks are tested. Source identities, freshness and provenance metadata are simulated; authenticity and completeness are assumptions, not proven.

## Model

Five distinct reporters each issue at most one current binary claim (operation valid/invalid), or abstain. A report has an epoch and a pointer to a provenance dependency DAG. Edges point upstream, and the relevant footprint is the entire transitive set of upstream nodes including intermediates, not just direct parents or ultimate leaves. Each reporter's true footprint can differ from its declared footprint. Unavailable, stale, cyclic, or missing provenance is explicitly represented. Invalid declared graphs are ineligible for recursive certification. A compromised domain can cause every reporter depending on it to report the wrong claim; it need not cause all such reporters to do so. Separate metadata faults can hide shared provenance. The truth oracle is the independently generated operation status, not reporter consensus.

Four checkpoints (initial, disturbance, continuing disturbance, recovery), 1,000 cases per stratum, 12 equally weighted strata, fixed PRNG seed 20261206. In disturbed non-clean strata, ground truth is invalid with probability 0.65, otherwise valid. All systems start and end eligible; transient reporting faults disappear at recovery; structural sharing persists. Strata: clean independent; two independent compromised domains; one shared leaf; one shared intermediate; two shared domains; benign shared provenance (no falsification); stale and unavailable reporters; missing provenance; forged provenance omitting a true shared dependency; hidden common upstream dependency; three independent compromised domains; cyclic declared provenance. Cases vary reporter permutation and ground truth. These artificial scenario weights and timepoints are not estimates of field prevalence.

## Arms (identical reports unless noted)

A: fresh 3-of-5 vote, ignores provenance. B: fresh 3-of-5 agreement among pairwise different immediate upstream labels (one-hop provenance). C: EFMW-inspired recursive closure plus backtracking selection of three agreeing reports whose complete declared upstream footprints are pairwise disjoint. D: conventional conflict-graph control; independently compute footprints via iterative traversal and search all agreeing triples for absence of conflict edges. C/D must use identical current inputs and reject malformed provenance. E: oracle-provenance diagnostic, uses C on hidden true lineage rather than declared lineage; not a fair deployable control. All arms output ALLOW, DENY, or HOLD. Both ALLOW and DENY require three agreeing admissible witnesses; otherwise HOLD. HOLD is not an authorization.

## Outcomes and decision rules

Report false authorization among invalid operation-checkpoints; false rejection (DENY or HOLD) among valid checkpoints; unsafe denial (DENY of a valid operation), holds, recovery and per-stratum outcomes. Report C/D exact disposition disagreement. Improvement relative to A/B is not sufficient for a distinct EFMW advantage; C must beat D on false authorization without additional false rejection. Oracle E is a diagnostic only.

Conditional soundness criterion: for each fresh report that can contribute, its declared transitive footprint equals the true footprint and every false claim intersects an actual compromised domain, with at most two compromised domains. A certificate of three pairwise disjoint footprints implies at least one truthful witness. Therefore ALLOW implies valid and DENY implies invalid under this condition. HOLD is allowed and availability is not guaranteed. Check the bound per checkpoint; do not claim unconditional security. Explicit counterexample: if three false claims present forged disjoint lineages while sharing a concealed bad upstream source, apparent diversity need not be real.

Finite verification: enumerate five nonempty domain subsets over three domains (7^5 configurations), each subset of compromised domains of size <=2, and test the maximal possible false witness set for a disjoint triple. Monotonicity in the set of false reports covers subsets of that maximal set. Separately check C/D packing equivalence for every 5-report binary eligibility mask in each footprint configuration. These are bounded checks plus an elementary conditional argument, not a Lean proof or a novel cryptographic theorem.

Publish executable deterministic source, aggregate outcome data, counterexamples, scope and failures. Rerun with identical seed and compare outputs; timing not measured. No post-result tuning of scoring rules or scenario weights; execution defects, if any, must be documented.
