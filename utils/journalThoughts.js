import ACTION_VERBS from './rippleVerbs.js';

const newIntent = /,?\s+(?:and|but|also)\s+(?=(?:i|we)\s+(?:still\s+)?(?:need|have|must|want|should)\b|remind me to\b|remember to\b|(?:we|i)['’](?:re|m) out of\b)/i;
const lead = /^((?:(?:today|tomorrow|tonight),?\s+)?(?:(?:i|we)\s+(?:still\s+|really\s+)?(?:(?:need|have)\s+to|must)|need to|remind me to|remember to|don['’]t forget to|gotta|todo:)\s+)(.+)$/i;
const actionStart = new RegExp('^(?:' + ACTION_VERBS.join('|') + ')\\s+\\S', 'i');

function expandActions(thought) {
  // Share only an explicit intent. "Call Mom and Dad" stays together.
  const match = thought.match(lead);
  if (!match || !actionStart.test(match[2]) || /\b(?:if|unless|maybe|because|already|not)\b/i.test(match[2])) {
    return [thought];
  }
  const parts = match[2].split(/,?\s+(?:and(?: then)?|then)\s+|,\s+/i);
  if (parts.length < 2 || !parts.every(part => actionStart.test(part))) return [thought];
  return parts.map(part => match[1] + part);
}

export function journalThoughts(text) {
  const clauses = String(text || '')
    .split(/[\r\n;]+|(?<=[.!?])\s+/)
    .flatMap(sentence => sentence.replace(/[ \t]+/g, ' ').split(newIntent))
    .map(part => part.trim().replace(/^(?:[-*•]|\d+\))\s+/, ''))
    .filter(Boolean);
  // A stand-alone correction refers only to the immediately preceding clause.
  const correction = /^(?:(?:oh|wait|actually|no)[,\s]+)?(?:scratch that|never\s*mind|(?:i |we )?already did(?: that| it)?)[.!]*$/i;
  return clauses.filter((part, i) => !correction.test(clauses[i + 1] || ''))
    .flatMap(expandActions);
}

export function uncertainAction(text) {
  text = text.replace(/\b(?:check|see|find out|ask) if\b/gi, 'check whether')
    .replace(/^could you (?:please )?(?=remind me to\b)/i, '');
  return /\b(?:maybe|perhaps|if|unless|might|could|someday|considering|wondering whether)\b/i.test(text) ||
    /\b(?:already (?:did|done|bought|got|called|paid|finished)|never\s*mind|scratch that|no longer|not anymore)\b/i.test(text) ||
    (/\?$/.test(text) && !/\bremind me to\b/i.test(text));
}
