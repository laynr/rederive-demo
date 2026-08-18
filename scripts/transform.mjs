/**
 * Pure, deterministic transform: same input bytes always produce the same
 * output bytes. No wall clock, no randomness — the "generated" stamp comes
 * from the pinned upstream metadata, never from Date.now().
 *
 * Runs identically in Node (node scripts/build.mjs) and in the rederive
 * browser sandbox (https://laynr.github.io/rederive/).
 */

export async function derive(inputs) {
  const csv = new TextDecoder().decode(inputs.raw);
  const upstream = JSON.parse(new TextDecoder().decode(inputs.upstream));

  const [header, ...rows] = csv.trim().split('\n');
  const cols = header.split(',');
  const years = rows.map((row) => {
    const values = row.split(',');
    return Object.fromEntries(cols.map((c, i) => [c, c === 'year' ? values[i] : Number(values[i])]));
  });

  const totals = {
    fires: years.reduce((n, y) => n + y.fires, 0),
    acres: years.reduce((n, y) => n + y.acres, 0),
  };
  const worst = years.reduce((a, b) => (b.acres > a.acres ? b : a));

  const report = {
    generated: upstream.generated,
    upstreamSources: Object.keys(upstream.sources).sort(),
    years,
    totals,
    worstYear: worst.year,
  };
  return { 'data/report.json': JSON.stringify(report, null, 2) + '\n' };
}
