// Small progress analytics with no dependencies, so the Home screen can use
// them without loading the whole question bank.

export function weakTopics(attempts, limit = 5) {
  const agg = {};
  for (const at of attempts) {
    for (const [k, v] of Object.entries(at.byTopic || {})) {
      const a = (agg[k] ||= { correct: 0, wrong: 0 });
      a.correct += v.correct; a.wrong += v.wrong;
    }
  }
  return Object.entries(agg)
    .map(([k, v]) => ({ key: k, topic: k.split(' · ')[1], subject: k.split(' · ')[0], n: v.correct + v.wrong, acc: v.correct / Math.max(1, v.correct + v.wrong) }))
    .filter((x) => x.n >= 3 && x.acc < 0.6)
    .sort((a, b) => a.acc - b.acc)
    .slice(0, limit);
}

export function dueMistakes(notebook, now = Date.now()) {
  return Object.values(notebook).filter((e) => e.due <= now).map((e) => e.q);
}
