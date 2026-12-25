import { expect, test } from 'vitest';
import { extractGatherItems } from '../gatherExtractor.js';
import { extractInterests } from '../interestExtractor.js';
import { extractRipplesFromEntry, extractTasks } from '../rippleExtractor.js';
import { sieveRipples } from '../rippleSieve.js';

const date = '2026-12-31';

test('separate thoughts keep their own context, dates and categories', () => {
  const text = "Maybe tomorrow. I need to call the dentist\nWe need milk, yarn and cat food; I'm curious about tap dance.";
  expect(extractTasks(text, date)).toMatchObject([{ text: 'Call the dentist', dueDate: null }]);
  expect(extractGatherItems(text).map(item => [item.title, item.list])).toEqual([
    ['Milk', 'Grocery List'], ['Yarn', 'Craft Supplies'], ['Cat food', 'Pet Supplies'],
  ]);
  expect(extractInterests(text)).toMatchObject([{ title: 'Tap dance', sourceText: "I'm curious about tap dance." }]);
});

test('shopping and a short reminder can coexist without a duplicate task', () => {
  const text = 'I need to buy milk and I need to pay rent tomorrow.';
  const { ripples } = extractRipplesFromEntry({ text, entryDate: date });
  expect(sieveRipples(ripples)).toMatchObject([{ extractedText: 'Pay rent', meta: { dueDate: '2027-01-01' } }]);
  expect(extractGatherItems(text)).toMatchObject([{ title: 'Milk' }]);
});

test('date prefixes stay attached and later imperatives are recognized', () => {
  expect(extractTasks('Tomorrow, I need to call Mom. Pay daycare fees today.', date))
    .toMatchObject([{ text: 'Call Mom', dueDate: '2027-01-01' }, { text: 'Pay daycare fees', dueDate: date }]);
});

test('a hypothetical stays quiet and a confirmed reminder survives', () => {
  expect(extractTasks('Maybe I need to clean the kitchen. Remind me to send the forms.', date))
    .toMatchObject([{ text: 'Send the forms', dueDate: null }]);
  expect(extractGatherItems('I need to send the forms.')).toEqual([]);
});

test('deduplication and caps apply across the whole entry', () => {
  const text = 'We need milk and bread.\nWe need milk, cat litter, eggs, yarn and cereal.';
  expect(extractGatherItems(text).map(item => item.title)).toEqual(['Milk', 'Bread', 'Cat litter', 'Eggs', 'Yarn']);
});
