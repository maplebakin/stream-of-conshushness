// Preserve lists and date prefixes. Split run-ons at a fresh intent.
export function journalThoughts(text) {
  return String(text || '')
    .split(/[\r\n;]+|(?<=[.!?])\s+|(?:,?\s+(?:and|but|also)\s+)(?=(?:i|we)\s+(?:need|have|must|want|should)\b|remind me to\b|remember to\b|(?:we|i)['’](?:re|m) out of\b)/i)
    .map(part => part.trim())
    .filter(Boolean);
}
