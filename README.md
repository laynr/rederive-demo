# rederive-demo

The canonical example repo for the [rederive.json spec](https://laynr.github.io/rederive/spec.html):
a repository whose committed data can be **re-derived in your browser,
byte-for-byte**.

- `sources/raw.csv` — local input, pinned by this repo's own commit
- `rederive.json` — declares the inputs (including one upstream file pinned to
  an immutable commit + sha256), the pure transform, and the outputs
- `scripts/transform.mjs` — pure deterministic ES module, shared between Node
  and the browser sandbox
- `data/report.json` — the derived output

Check it: [grade this repo on rederive](https://laynr.github.io/rederive/?repo=laynr/rederive-demo).

Regenerate locally with `node scripts/build.mjs`.
