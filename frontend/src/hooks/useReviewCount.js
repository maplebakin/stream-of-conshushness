import { useCallback, useEffect, useRef, useState } from 'react';
import { listReviewItems } from '../api/review.js';

export function useReviewCount(enabled = true, refreshKey = 0, includeEntries = false) {
  const sequence = useRef(0);
  const [pendingEntries, setPendingEntries] = useState(new Set());
  const [truncated, setTruncated] = useState(false);
  const [count, setCount] = useState(0);
  const [counts, setCounts] = useState({
    tasks: 0,
    ripples: 0,
    gather: 0,
    interests: 0,
    calendar: 0,
    total: 0,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    const request = ++sequence.current;
    if (!enabled) {
      setPendingEntries(new Set());
      setTruncated(false);
      setCount(0);
      setCounts({ tasks: 0, ripples: 0, gather: 0, interests: 0, calendar: 0, total: 0 });
      setLoading(false);
      setError('');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const data = includeEntries ? await listReviewItems() : await listReviewItems({ limit: 1 });
      if (request !== sequence.current) return;
      if (includeEntries) {
        setPendingEntries(new Set(data.items.map(item => item.sourceEntryId).filter(Boolean)));
        setTruncated(data.counts.total > data.items.length);
      }
      const nextCounts = {
        tasks: Number(data.counts?.tasks) || 0,
        ripples: Number(data.counts?.ripples) || 0,
        gather: Number(data.counts?.gather) || 0,
        interests: Number(data.counts?.interests) || 0,
        calendar: Number(data.counts?.calendar) || 0,
        total: Number(data.counts?.total) || 0,
      };
      setCounts(nextCounts);
      setCount(nextCounts.total);
    } catch (err) {
      if (request !== sequence.current) return;
      setPendingEntries(new Set());
      setTruncated(false);
      console.error('[useReviewCount] load failed:', err?.response?.data || err.message);
      setCount(0);
      setCounts({ tasks: 0, ripples: 0, gather: 0, interests: 0, calendar: 0, total: 0 });
      setError(err?.response?.data?.error || 'Could not load review count.');
    } finally {
      if (request === sequence.current) setLoading(false);
    }
  }, [enabled, includeEntries]);

  useEffect(() => {
    refresh();
  }, [refresh, refreshKey]);

  return { pendingEntries, truncated, count, counts, loading, error, refresh };
}
