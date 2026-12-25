import { expect, test } from 'vitest';
import examples from '../../docs/language-examples.json';
import { extractRipplesFromEntry } from '../rippleExtractor.js';
import { sieveRipples } from '../rippleSieve.js';
import { extractGatherItems } from '../gatherExtractor.js';
import { extractInterests } from '../interestExtractor.js';

test.each(examples)('$text', ({ text, tasks = [], gather = [], interests = [] }) => {
  const { ripples } = extractRipplesFromEntry({ text, entryDate: '2026-12-31' });
  expect(sieveRipples(ripples).map(item => [item.extractedText, item.meta.dueDate ?? null])).toEqual(tasks);
  expect(extractGatherItems(text).map(item => item.title)).toEqual(gather);
  expect(extractInterests(text).map(item => item.title)).toEqual(interests);
});
