# EFMW-PQ research roadmap

## Completed exploratory studies

PQC-001 recursive revocation; PQC-002 quorum under incomplete observability; PQC-003 transitive provenance. In each, added evidence requirements improve some decisions over weaker baselines but match a conventional equally informed control. Keep these failures visible.

## PQC-004 (proposed, not run)

Independently anchored provenance acquisition and attestation: model separately controlled build attestations, measured deployment inventory, dependency manifests, and revocation authority. Make the trust roots and failure domains explicit. Measure provenance coverage, false authorization, availability, reconciliation latency and cost under partial observability. Compare a standard authenticated provenance graph/control against any genuinely distinct EFMW mechanism given the same inputs. Test missing, conflicting, forged and stale evidence; no hidden-truth oracle as deployable control. Freeze protocol and decision criteria before execution.

## Formal and implementation work (proposed)

1. Prove the generalized f+1 disjoint-footprint soundness lemma in Lean, with completeness and liveness separate.
2. Model canonicalized, authenticated provenance statements and epoch binding using established standardized implementations; do not invent a new primitive or claim unconditionally secure algorithms.
3. Build a migration-policy audit prototype for a toy inventory, including rollback and revocation, and independently reproduce it.
4. Seek external review and deployment evidence before any production security assertion. No certifications or commercial guarantees are implied.

For post-quantum primitives consult NIST FIPS 203 (ML-KEM), FIPS 204 (ML-DSA) and FIPS 205 (SLH-DSA). The present study concerns assurance of modeled evidence, not verification of these standards.
