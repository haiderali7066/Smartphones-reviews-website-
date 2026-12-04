'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { CommentDTO } from '@/lib/types';

interface CommentsSectionProps {
  targetType: 'review' | 'news' | 'phone';
  targetId: string;
  targetTitle: string;
  targetSlug: string;
  initialComments: CommentDTO[];
  commentsEnabled: boolean;
  publicRegistrationEnabled: boolean;
  dbConnected: boolean;
}

export function CommentsSection({
  targetType,
  targetId,
  targetTitle,
  targetSlug,
  initialComments,
  commentsEnabled,
  publicRegistrationEnabled,
  dbConnected,
}: CommentsSectionProps) {
  const [comments, setComments] = useState<CommentDTO[]>(initialComments);
  const [readerUser, setReaderUser] = useState<{
    id: string;
    name: string;
    email: string;
  } | null>(null);
  const [authorName, setAuthorName] = useState('');
  const [authorEmail, setAuthorEmail] = useState('');
  const [body, setBody] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'error'; text: string } | null>(
    null
  );

  useEffect(() => {
    if (!commentsEnabled || !publicRegistrationEnabled) return;
    fetch('/api/reader/session')
      .then((r) => r.json())
      .then((data) => {
        if (data?.authenticated && data.user) {
          setReaderUser(data.user);
        }
      })
      .catch(() => {});
  }, [commentsEnabled, publicRegistrationEnabled]);

  if (!commentsEnabled) {
    return (
      <section className="mt-12 pt-8 border-t border-[#E4E4E7]">
        <h2 className="font-editorial text-xl font-semibold text-[#09090B]">
          Reader Discussion
        </h2>
        <p className="text-sm text-[#52525B] mt-2">
          Comments are currently closed for this publication.
        </p>
      </section>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setSubmitting(true);

    try {
      const res = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetType,
          targetId,
          targetTitle,
          targetSlug,
          authorName: readerUser ? readerUser.name : authorName,
          authorEmail: readerUser ? readerUser.email : authorEmail,
          body,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'error', text: data.error || 'Could not post comment.' });
      } else {
        setBody('');
        if (data.moderated) {
          setFeedback({
            type: 'ok',
            text: 'Comment submitted and awaiting editorial moderation.',
          });
        } else {
          setComments((prev) => [data.comment, ...prev]);
          setFeedback({ type: 'ok', text: 'Comment published.' });
        }
      }
    } catch {
      setFeedback({ type: 'error', text: 'Network error while posting comment.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mt-12 pt-8 border-t border-[#E4E4E7] space-y-6">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="font-editorial text-2xl font-semibold text-[#09090B]">
          Reader Discussion
        </h2>
        <span className="text-xs text-[#52525B] tabular-spec">
          {comments.length} {comments.length === 1 ? 'comment' : 'comments'}
        </span>
      </div>

      {!dbConnected ? (
        <p className="text-sm text-[#52525B] bg-[#F4F4F5] border border-[#E4E4E7] rounded-lg p-4">
          Live commenting is unavailable while preview sample mode is active without MongoDB.
        </p>
      ) : publicRegistrationEnabled && !readerUser ? (
        <div className="bg-white border border-[#E4E4E7] rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-[#3F3F46]">
            Sign in or create a reader account to join the discussion.
          </p>
          <Link
            href="/account"
            className="px-4 py-2 text-xs font-medium bg-[#09090B] text-white rounded-lg hover:bg-[#1D4ED8] transition-colors"
          >
            Sign In / Register
          </Link>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-[#E4E4E7] rounded-xl p-5 space-y-4"
        >
          {!readerUser && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#3F3F46] mb-1">
                  Display Name
                </label>
                <input
                  type="text"
                  required
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E4E7] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#3F3F46] mb-1">
                  Email (Optional)
                </label>
                <input
                  type="email"
                  value={authorEmail}
                  onChange={(e) => setAuthorEmail(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E4E7] rounded-lg"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-[#3F3F46] mb-1">
              {readerUser ? `Commenting as ${readerUser.name}` : 'Your Comment'}
            </label>
            <textarea
              required
              minLength={3}
              rows={3}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Share measured feedback or hardware questions..."
              className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E4E7] rounded-lg focus:outline-none focus:border-[#1D4ED8]"
            />
          </div>

          {feedback && (
            <p
              className={`text-xs font-medium ${
                feedback.type === 'error' ? 'text-red-700' : 'text-emerald-700'
              }`}
            >
              {feedback.text}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="px-4 py-2 text-xs font-medium bg-[#1D4ED8] text-white rounded-lg hover:bg-[#1E40AF] disabled:opacity-50"
          >
            {submitting ? 'Submitting...' : 'Post Comment'}
          </button>
        </form>
      )}

      <div className="space-y-4">
        {comments.length === 0 ? (
          <p className="text-sm text-[#71717A]">No published comments yet.</p>
        ) : (
          comments.map((c) => (
            <article
              key={c._id}
              className="bg-white border border-[#E4E4E7] rounded-xl p-4"
            >
              <div className="flex items-center gap-2 text-xs text-[#52525B] mb-2">
                <span className="font-semibold text-[#09090B]">{c.authorName}</span>
                {c.createdAt && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-spec">
                      {new Date(c.createdAt).toLocaleDateString()}
                    </span>
                  </>
                )}
              </div>
              <p className="text-sm text-[#3F3F46] leading-relaxed whitespace-pre-line">
                {c.body}
              </p>
            </article>
          ))
        )}
      </div>
    </section>
  );
}
