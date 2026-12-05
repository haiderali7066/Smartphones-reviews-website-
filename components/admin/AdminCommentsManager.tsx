'use client';

import { Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import type { CommentDTO } from '@/lib/types';

export function AdminCommentsManager() {
  const [comments, setComments] = useState<CommentDTO[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadComments = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const qs =
        statusFilter === 'all'
          ? 'scope=admin'
          : `scope=admin&status=${encodeURIComponent(statusFilter)}`;
      const res = await fetch(`/api/comments?${qs}`);
      const data = await res.json();
      if (!res.ok) setError(data.error || 'Failed to load comments.');
      else setComments(data.comments || []);
    } catch {
      setError('Network error loading comments.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadComments();
  }, [loadComments]);

  const moderate = async (
    id: string,
    status: 'pending' | 'approved' | 'rejected' | 'spam'
  ) => {
    setError(null);
    setNotice(null);
    const res = await fetch(`/api/comments/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    const data = await res.json();
    if (!res.ok) setError(data.error || 'Moderation update failed.');
    else {
      setNotice(`Comment marked as ${status}.`);
      await loadComments();
    }
  };

  const remove = async (id: string) => {
    setError(null);
    setNotice(null);
    const res = await fetch(`/api/comments/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (!res.ok) setError(data.error || 'Delete failed.');
    else {
      setNotice('Comment deleted.');
      await loadComments();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E4E4E7] pb-4">
        <div>
          <h1 className="font-editorial text-2xl font-semibold text-[#09090B]">
            Comments Moderation
          </h1>
          <p className="text-xs text-[#52525B] mt-1">
            Approve, reject, flag as spam, or permanently remove reader comments.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#F4F4F5] rounded-lg">
          {(['all', 'pending', 'approved', 'rejected', 'spam'] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md capitalize ${
                statusFilter === s
                  ? 'bg-white text-[#09090B] shadow-sm'
                  : 'text-[#52525B] hover:text-[#09090B]'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-xs text-red-800">
          {error}
        </div>
      )}
      {notice && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 text-xs text-emerald-800">
          {notice}
        </div>
      )}

      {loading ? (
        <div className="space-y-3 animate-pulse" aria-label="Loading comments">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white border border-[#E4E4E7] rounded-xl p-4 space-y-3">
              <div className="h-3 w-1/3 bg-[#E4E4E7] rounded" />
              <div className="h-4 w-5/6 bg-[#F4F4F5] rounded" />
              <div className="h-7 w-40 bg-[#F4F4F5] rounded" />
            </div>
          ))}
        </div>
      ) : comments.length === 0 ? (
        <div className="bg-white border border-[#E4E4E7] rounded-xl p-10 text-center text-sm text-[#52525B]">
          No comments match the selected moderation filter.
        </div>
      ) : (
        <div className="space-y-3">
          {comments.map((c) => (
            <div
              key={c._id}
              className="bg-white border border-[#E4E4E7] rounded-xl p-4 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#52525B]">
                <div>
                  <span className="font-semibold text-[#09090B]">{c.authorName}</span>
                  {c.authorEmail && <span> ({c.authorEmail})</span>}
                  <span aria-hidden="true"> · </span>
                  <span className="capitalize">{c.targetType}:</span>{' '}
                  <span className="font-medium text-[#09090B]">
                    {c.targetTitle || c.targetId}
                  </span>
                </div>
                <span className="font-semibold uppercase text-[11px]">{c.status}</span>
              </div>

              <p className="text-sm text-[#3F3F46] whitespace-pre-line">{c.body}</p>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#F4F4F5]">
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => moderate(c._id, 'approved')}
                    className="px-2.5 py-1 text-xs font-medium bg-emerald-50 text-emerald-800 border border-emerald-200 rounded"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => moderate(c._id, 'rejected')}
                    className="px-2.5 py-1 text-xs font-medium bg-[#F4F4F5] text-[#3F3F46] border border-[#E4E4E7] rounded"
                  >
                    Reject
                  </button>
                  <button
                    type="button"
                    onClick={() => moderate(c._id, 'spam')}
                    className="px-2.5 py-1 text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200 rounded"
                  >
                    Mark Spam
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => remove(c._id)}
                  className="inline-flex items-center gap-1 text-xs text-red-700 hover:underline"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
