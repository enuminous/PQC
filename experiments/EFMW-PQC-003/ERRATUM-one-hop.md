# PQC-003 — One-hop baseline clarification

**December 6, 2026 · Postpublication correction**

The original frozen source labels arm B "B_one_hop", but its implemented footprint is a singleton containing the reporter root, not the reporter's immediate upstream parents:

```js
else if(arm===1)footprint=new Set([r.root]);
```

The shared-intermediate stratum explicitly gives multiple reporter roots a common immediate upstream hub. Consequently, arm B in the frozen experiment is a reporter-identity proxy for ordinary quorum, not a genuine one-hop provenance test. Its reported equality to arm A remains a correct observation of the executed code, but must not be taken as evidence about a true immediate-link policy. This also corrects the original report's overbroad description of unique immediate wrappers.

The frozen source, results and report remain unchanged. The interactive lab's separately labeled exploratory model uses the actual declared immediate upstream parents and includes tests showing that a one-hop policy detects a shared immediate hub, while it misses a shared leaf reached through distinct intermediates.

The frozen candidate-versus-equivalent-conventional-control comparison, ordinary-vote comparison and conditional packing argument do not depend on arm B. This correction does not establish any distinct EFMW advantage. A new preregistered exact comparison would be required to quantify the improvement over a genuine one-hop policy in the original synthetic population.
