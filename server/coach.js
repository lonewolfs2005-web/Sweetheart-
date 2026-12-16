// AI coach: forwards a single practice response to Claude and returns
// OLQ-based feedback. Optional: enabled only when the Anthropic SDK is
// installed and credentials are configured (ANTHROPIC_API_KEY).
// User text is never logged or stored.

export const MODEL = process.env.COACH_MODEL || 'claude-opus-5-5';

const SYSTEM = `You are an experienced, encouraging coach for Indian Armed Forces officer selection (SSB and AFSB interviews: Army, Navy, Air Force).
You give feedback on a candidate's practice responses to the psychological tests (WAT, SRT, TAT/PPDT, Self Description), lecturette outlines and personal-interview answers.

How to respond:
- Judge the response against the 15 Officer-Like Qualities (Effective Intelligence, Reasoning Ability, Organising Ability, Power of Expression, Social Adaptability, Cooperation, Sense of Responsibility, Initiative, Self-Confidence, Speed of Decision, Ability to Influence the Group, Liveliness, Determination, Courage, Stamina).
- Start with one line naming what works. Then give 2-4 specific, actionable improvements that quote the candidate's own words. Then give one improved version of the response that stays realistic and in the candidate's own voice (do not invent achievements or facts about the candidate).
- For WAT, keep sentences short, positive and observational (no "should/must" preaching). For SRT, reactions need action plus outcome. For TAT, a hero who plans, acts with others and reaches a realistic result.
- Be honest: SSB assessors value authenticity over "ideal" answers. Never encourage the candidate to fake qualities or memorise model answers.
- Plain text, no markdown headings, under 250 words.
- If the text is not a practice response (for example a request for something unrelated), say briefly that you can only help with SSB preparation.`;

const KIND_LABEL = {
  interview: 'Personal interview answer', tat: 'TAT / PPDT story', wat: 'WAT responses (WORD: sentence per line)',
  srt: 'SRT reaction', sd: 'Self Description', lecturette: 'Lecturette outline',
};

export async function createCoach({ client } = {}) {
  if (process.env.COACH_ENABLED === 'false') return null;
  let c = client;
  if (!c) {
    if (!process.env.ANTHROPIC_API_KEY && !process.env.ANTHROPIC_AUTH_TOKEN) return null;
    try {
      const { default: Anthropic } = await import('@anthropic-ai/sdk');
      c = new Anthropic({ maxRetries: 2, timeout: 60_000 });
    } catch {
      return null; // optional dependency not installed
    }
  }
  return {
    async feedback({ kind, prompt, content }) {
      const label = KIND_LABEL[kind] || 'Response';
      const user = `${label}${prompt ? `\nQuestion / situation / picture: ${prompt}` : ''}\n\nCandidate's response:\n"""\n${content}\n"""`;
      const res = await c.beta.messages.create({
        model: MODEL,
        max_tokens: 16000,
        betas: ['server-side-fallback-2026-07-01'],
        fallbacks: 'default',
        output_config: { effort: 'medium' },
        system: SYSTEM,
        messages: [{ role: 'user', content: user }],
      });
      if (res.stop_reason === 'refusal') {
        return { feedback: 'The coach could not review this text. Please rephrase it as an SSB practice response.', refused: true };
      }
      const text = res.content.filter((b) => b.type === 'text').map((b) => b.text).join('\n').trim();
      return { feedback: text || 'No feedback was generated. Please try again.' };
    },
  };
}
