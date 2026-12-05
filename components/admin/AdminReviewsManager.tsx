'use client';

import { Edit3, Plus, Trash2, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import type { CategoryDTO, ReviewDTO, SmartphoneDTO, TagDTO } from '@/lib/types';
import { CloudinaryImageField } from './CloudinaryImageField';

interface ReviewFormState {
  _id?: string;
  title: string;
  slug: string;
  subtitle: string;
  smartphoneId: string;
  categoryId: string;
  tagIds: string[];
  authorName: string;
  readTimeMinutes: number;
  coverImageUrl: string;
  coverImagePublicId: string;
  excerpt: string;
  bodyText: string;
  scores: {
    display: number;
    performance: number;
    camera: number;
    battery: number;
    design: number;
    software: number;
  };
  prosText: string;
  consText: string;
  verdict: string;
  featured: boolean;
  status: 'published' | 'draft';
}

const EMPTY_REVIEW: ReviewFormState = {
  title: '',
  slug: '',
  subtitle: '',
  smartphoneId: '',
  categoryId: '',
  tagIds: [],
  authorName: 'NEXARENA Lab',
  readTimeMinutes: 9,
  coverImageUrl: '',
  coverImagePublicId: '',
  excerpt: '',
  bodyText: '## Design & Display\n\nWrite your evaluation here.',
  scores: {
    display: 9.0,
    performance: 9.0,
    camera: 9.0,
    battery: 9.0,
    design: 9.0,
    software: 8.8,
  },
  prosText: 'Bright anti-reflective OLED panel\nReliable multi-day battery life',
  consText: 'No microSD expansion',
  verdict: '',
  featured: false,
  status: 'published',
};

function sectionsToText(sections: Array<{ heading: string; content: string }>): string {
  return sections.map((s) => `## ${s.heading}\n\n${s.content}`).join('\n\n');
}

function textToSections(text: string): Array<{ heading: string; content: string }> {
  const blocks = text.split(/^##\s+/m).filter((b) => b.trim().length > 0);
  if (blocks.length === 0) {
    return [{ heading: 'Editorial Evaluation', content: text.trim() || 'Review body' }];
  }
  return blocks.map((block) => {
    const lines = block.split('\n');
    const heading = lines[0]?.trim() || 'Section';
    const content = lines.slice(1).join('\n').trim() || heading;
    return { heading, content };
  });
}

export function AdminReviewsManager() {
  const [reviews, setReviews] = useState<ReviewDTO[]>([]);
  const [phones, setPhones] = useState<SmartphoneDTO[]>([]);
  const [categories, setCategories] = useState<CategoryDTO[]>([]);
  const [tags, setTags] = useState<TagDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<ReviewFormState>(EMPTY_REVIEW);
  const [saving, setSaving] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [revRes, phoneRes, catRes, tagRes] = await Promise.all([
        fetch('/api/reviews?scope=admin'),
        fetch('/api/phones?scope=admin'),
        fetch('/api/categories'),
        fetch('/api/tags'),
      ]);
      const revData = await revRes.json();
      if (!revRes.ok) {
        setError(revData.error || 'Failed to load reviews.');
      } else {
        setReviews(revData.reviews || []);
      }
      if (phoneRes.ok) setPhones((await phoneRes.json()).phones || []);
      if (catRes.ok) setCategories((await catRes.json()).categories || []);
      if (tagRes.ok) setTags((await tagRes.json()).tags || []);
    } catch {
      setError('Network error loading reviews.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const openEdit = (r: ReviewDTO) => {
    const smartphoneId =
      r.smartphoneId && typeof r.smartphoneId === 'object'
        ? (r.smartphoneId as unknown as { _id: string })._id
        : r.smartphoneId || '';
    const categoryId =
      r.categoryId && typeof r.categoryId === 'object'
        ? (r.categoryId as unknown as { _id: string })._id
        : r.categoryId || '';
    const tagIds = Array.isArray(r.tagIds)
      ? r.tagIds.map((t) =>
          typeof t === 'object' ? (t as unknown as { _id: string })._id : String(t)
        )
      : [];

    setForm({
      _id: r._id,
      title: r.title,
      slug: r.slug,
      subtitle: r.subtitle || '',
      smartphoneId,
      categoryId,
      tagIds,
      authorName: r.authorName,
      readTimeMinutes: r.readTimeMinutes || 8,
      coverImageUrl: r.coverImageUrl,
      coverImagePublicId: r.coverImagePublicId || '',
      excerpt: r.excerpt,
      bodyText: sectionsToText(r.sections || []),
      scores: r.scores || EMPTY_REVIEW.scores,
      prosText: (r.pros || []).join('\n'),
      consText: (r.cons || []).join('\n'),
      verdict: r.verdict,
      featured: Boolean(r.featured),
      status: r.status || 'published',
    });
    setOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);

    const payload = {
      title: form.title,
      slug: form.slug,
      subtitle: form.subtitle,
      smartphoneId: form.smartphoneId || null,
      categoryId: form.categoryId || null,
      tagIds: form.tagIds,
      authorName: form.authorName,
      readTimeMinutes: Number(form.readTimeMinutes),
      coverImageUrl: form.coverImageUrl,
      coverImagePublicId: form.coverImagePublicId,
      excerpt: form.excerpt,
      sections: textToSections(form.bodyText),
      scores: form.scores,
      pros: form.prosText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      cons: form.consText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      verdict: form.verdict,
      featured: form.featured,
      status: form.status,
    };

    try {
      const url = form._id ? `/api/reviews/${form._id}` : '/api/reviews';
      const res = await fetch(url, {
        method: form._id ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not save review.');
      } else {
        setOpen(false);
        setNotice(form._id ? 'Review updated.' : 'Review created.');
        await loadAll();
      }
    } catch {
      setError('Network error saving review.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setError(null);
    try {
      const res = await fetch(`/api/reviews/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) setError(data.error || 'Failed to delete review.');
      else {
        setNotice('Review deleted.');
        await loadAll();
      }
    } catch {
      setError('Network error deleting review.');
    }
  };

  const toggleTag = (id: string) => {
    setForm((prev) => ({
      ...prev,
      tagIds: prev.tagIds.includes(id)
        ? prev.tagIds.filter((t) => t !== id)
        : [...prev.tagIds, id],
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E4E4E7] pb-4">
        <div>
          <h1 className="font-editorial text-2xl font-semibold text-[#09090B]">
            Smartphone Reviews
          </h1>
          <p className="text-xs text-[#52525B] mt-1">
            Author structured reviews with category/tag taxonomy and 6-axis lab scores.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setForm(EMPTY_REVIEW);
            setOpen(true);
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#1D4ED8] text-white rounded-lg hover:bg-[#1E40AF]"
        >
          <Plus className="w-4 h-4" />
          <span>New Review</span>
        </button>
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

      <div className="bg-white border border-[#E4E4E7] rounded-xl overflow-hidden">
        {loading ? (
          <div className="divide-y divide-[#E4E4E7] animate-pulse" aria-label="Loading reviews">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="p-4 flex items-center justify-between gap-4">
                <div className="space-y-2 flex-1">
                  <div className="h-3.5 w-3/5 bg-[#E4E4E7] rounded" />
                  <div className="h-2.5 w-1/3 bg-[#F4F4F5] rounded" />
                </div>
                <div className="h-7 w-24 bg-[#F4F4F5] rounded" />
              </div>
            ))}
          </div>
        ) : reviews.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#52525B]">
            No reviews in MongoDB yet.
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#FAF9F6] border-b border-[#E4E4E7] text-xs font-semibold text-[#52525B]">
                <th className="p-3.5">Title</th>
                <th className="p-3.5">Score</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E4E7] text-sm">
              {reviews.map((r) => (
                <tr key={r._id} className="hover:bg-[#FAF9F6]">
                  <td className="p-3.5">
                    <p className="font-medium text-[#09090B]">{r.title}</p>
                    <p className="text-xs text-[#52525B]">
                      {r.authorName} · {r.slug}
                    </p>
                  </td>
                  <td className="p-3.5 tabular-spec text-xs font-semibold text-[#1D4ED8]">
                    {r.overallScore?.toFixed(1)}/10
                  </td>
                  <td className="p-3.5 text-xs">
                    <span
                      className={
                        r.status === 'published'
                          ? 'text-emerald-700 font-medium'
                          : 'text-amber-700 font-medium'
                      }
                    >
                      {r.status}
                    </span>
                  </td>
                  <td className="p-3.5 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => openEdit(r)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs border border-[#E4E4E7] rounded-md"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(r._id)}
                      className="p-1.5 text-red-700 hover:bg-red-50 rounded-md"
                      aria-label={`Delete ${r.title}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {open && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E4E4E7] rounded-xl max-w-4xl w-full max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 border-b border-[#E4E4E7] flex items-center justify-between">
              <h2 className="font-editorial text-xl font-semibold text-[#09090B]">
                {form._id ? 'Edit Review' : 'Create Review'}
              </h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-1.5 text-[#52525B]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 overflow-y-auto space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#3F3F46] mb-1">
                    Review Title
                  </label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E4E7] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3F3F46] mb-1">
                    Linked Smartphone
                  </label>
                  <select
                    value={form.smartphoneId}
                    onChange={(e) => setForm({ ...form, smartphoneId: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E4E7] rounded-lg"
                  >
                    <option value="">None</option>
                    {phones.map((p) => (
                      <option key={p._id} value={p._id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#3F3F46] mb-1">
                    Category
                  </label>
                  <select
                    value={form.categoryId}
                    onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E4E7] rounded-lg"
                  >
                    <option value="">Uncategorized</option>
                    {categories
                      .filter((c) => !c._id.startsWith('preview-'))
                      .map((c) => (
                        <option key={c._id} value={c._id}>
                          {c.name}
                        </option>
                      ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#3F3F46] mb-1">
                      Author
                    </label>
                    <input
                      type="text"
                      value={form.authorName}
                      onChange={(e) => setForm({ ...form, authorName: e.target.value })}
                      className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E4E7] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#3F3F46] mb-1">
                      Status
                    </label>
                    <select
                      value={form.status}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          status: e.target.value as 'published' | 'draft',
                        })
                      }
                      className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E4E7] rounded-lg"
                    >
                      <option value="published">Published</option>
                      <option value="draft">Draft</option>
                    </select>
                  </div>
                </div>
              </div>

              {tags.filter((t) => !t._id.startsWith('preview-')).length > 0 && (
                <div>
                  <span className="block text-xs font-semibold text-[#3F3F46] mb-2">
                    Tags
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {tags
                      .filter((t) => !t._id.startsWith('preview-'))
                      .map((t) => {
                        const active = form.tagIds.includes(t._id);
                        return (
                          <button
                            key={t._id}
                            type="button"
                            onClick={() => toggleTag(t._id)}
                            className={`px-3 py-1 text-xs rounded-lg border ${
                              active
                                ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white'
                                : 'bg-[#FAF9F6] border-[#E4E4E7] text-[#3F3F46]'
                            }`}
                          >
                            {t.name}
                          </button>
                        );
                      })}
                  </div>
                </div>
              )}

              <CloudinaryImageField
                label="Review Cover Image"
                value={form.coverImageUrl}
                publicId={form.coverImagePublicId}
                folder="nexarena/reviews"
                aspectRatio="16:9"
                imageFit="cover"
                recommendedSize="Recommended: 1600 × 900 px (16:9 widescreen) — min 1200 × 675 px. Fits Featured Reviews cards & Review Hero banner cleanly."
                onChange={({ url, publicId }) =>
                  setForm({
                    ...form,
                    coverImageUrl: url,
                    coverImagePublicId: publicId || '',
                  })
                }
              />

              <div>
                <label className="block text-xs font-semibold text-[#3F3F46] mb-1">
                  Editorial Excerpt
                </label>
                <textarea
                  required
                  rows={2}
                  value={form.excerpt}
                  onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E4E7] rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3F3F46] mb-1">
                  Sections (use ## Heading to separate chapters)
                </label>
                <textarea
                  rows={6}
                  value={form.bodyText}
                  onChange={(e) => setForm({ ...form, bodyText: e.target.value })}
                  className="w-full px-3 py-2 text-xs font-mono bg-[#FAF9F6] border border-[#E4E4E7] rounded-lg"
                />
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
                {(['display', 'performance', 'camera', 'battery', 'design', 'software'] as const).map(
                  (axis) => (
                    <div key={axis}>
                      <label className="block text-[11px] font-medium capitalize text-[#3F3F46] mb-1">
                        {axis}
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        min="1"
                        max="10"
                        value={form.scores[axis]}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            scores: { ...form.scores, [axis]: Number(e.target.value) },
                          })
                        }
                        className="w-full px-2 py-1.5 text-xs tabular-spec bg-[#FAF9F6] border border-[#E4E4E7] rounded"
                      />
                    </div>
                  )
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#3F3F46] mb-1">
                    Pros (one per line)
                  </label>
                  <textarea
                    rows={3}
                    value={form.prosText}
                    onChange={(e) => setForm({ ...form, prosText: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-[#FAF9F6] border border-[#E4E4E7] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3F3F46] mb-1">
                    Cons (one per line)
                  </label>
                  <textarea
                    rows={3}
                    value={form.consText}
                    onChange={(e) => setForm({ ...form, consText: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-[#FAF9F6] border border-[#E4E4E7] rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3F3F46] mb-1">
                  Final Verdict
                </label>
                <textarea
                  required
                  rows={2}
                  value={form.verdict}
                  onChange={(e) => setForm({ ...form, verdict: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E4E7] rounded-lg"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-[#E4E4E7]">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-[#52525B]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 text-xs font-medium bg-[#1D4ED8] text-white rounded-lg hover:bg-[#1E40AF] disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Review'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
