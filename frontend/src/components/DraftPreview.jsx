import { useState } from 'react';
import { extractRipplesFromEntry } from '../../../utils/rippleExtractor.js';
import { sieveRipples } from '../../../utils/rippleSieve.js';
import { extractGatherItems } from '../../../utils/gatherExtractor.js';
import { extractInterests } from '../../../utils/interestExtractor.js';
import './DraftPreview.css';

function interpret(text, entryDate) {
  const { ripples } = extractRipplesFromEntry({ text, entryDate });
  return [
    ...sieveRipples(ripples).map(({ extractedText, meta }) => [
      'Task', extractedText, meta.dueDate || meta.recurrenceLabel || 'No due date',
    ]),
    ...extractGatherItems(text).map(item => ['Gather', item.title, item.list]),
    ...extractInterests(text).map(item => ['Interest', item.title, item.category]),
  ];
}

export default function DraftPreview({ text, getDate }) {
  const [preview, setPreview] = useState(null);
  const visible = preview?.text === text;
  function toggle() {
    if (visible) return setPreview(null);
    const date = getDate();
    setPreview({ text, date, rows: interpret(text.trim(), date) });
  }
  return (
    <div className="draft-preview">
      <button type="button" aria-expanded={visible} onClick={toggle}>
        {visible ? 'Hide preview' : 'Preview suggestions'}
      </button>
      {visible && (
        <section aria-label="Draft suggestions" aria-live="polite">
          {preview.rows.length ? (
            <ul>
              {preview.rows.map(([kind, title, detail]) => (
                <li key={JSON.stringify([kind, title, detail])}>
                  <span>{kind}</span><strong>{title}</strong><small>{detail}</small>
                </li>
              ))}
            </ul>
          ) : <p>No tasks, supplies or interests spotted. You can still capture this as a journal entry.</p>}
          <p>Dates start from {preview.date}. Calendar checks and duplicate checks happen on capture.</p>
        </section>
      )}
    </div>
  );
}
