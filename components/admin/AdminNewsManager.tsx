'use client';

import { Edit3, Plus, Trash2, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import type { CategoryDTO, NewsArticleDTO, SmartphoneDTO, TagDTO } from '@/lib/types';
import { CloudinaryImageField } from './CloudinaryImageField';

interface NewsFormState {
  _id?: string;
  title: string;
  slug: string;
  categoryId: string;
  tagIds: string[];
  linkedPhoneIds: string[];
  authorName: string;
  readTimeMinutes: number;
  coverImageUrl: string;
  coverImagePublicId: string;
  excerpt: string;
  body: string;
  featured: boolean;
  status: 'published' | 'draft';
}

const EMPTY_NEWS: NewsFormState = {
  title: '',
  slug: '',
  categoryId: '',
  tagIds: [],
  linkedPhoneIds: [],
  authorName: 'NEXARENA Desk',
  readTimeMinutes: 4,
  coverImageUrl: '',
  coverImagePublicId: '',
  excerpt: '',
  body: '',
  featured: false,
  status: 'published',
};

export function AdminNewsManager() {
  const [articles, setArticles] = useState<NewsArticleDTO[]>([]);
  const [phones, setPhones] = useState<SmartphoneDTO[]>([]);
  const [categories, setCategories] = useState<CategoryDTO[]>([]);
  const [tags, setTags] = useState<TagDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<NewsFormState>(EMPTY_NEWS);
  const [saving, setSaving] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [newsRes, phoneRes, catRes, tagRes] = await Promise.all([
        fetch('/api/news?scope=admin'),
        fetch('/api/phones?scope=admin'),
        fetch('/api/categories'),
        fetch('/api/tags'),
      ]);
      const newsData = await newsRes.json();
      if (!newsRes.ok) setError(newsData.error || 'Failed to load news.');
      else setArticles(newsData.articles || []);

      if (phoneRes.ok) setPhones((await phoneRes.json()).phones || []);
      if (catRes.ok) setCategories((await catRes.json()).categories || []);
      if (tagRes.ok) setTags((await tagRes.json()).tags || []);
    } catch {
      setError('Network error loading news articles.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const openEdit = (a: NewsArticleDTO) => {
    const categoryId =
      a.categoryId && typeof a.categoryId === 'object'
        ? (a.categoryId as unknown as { _id: string })._id
        : a.categoryId || '';
    const tagIds = Array.isArray(a.tagIds)
      ? a.tagIds.map((t) =>
          typeof t === 'object' ? (t as unknown as { _id: string })._id : String(t)
        )
      : [];
    const linkedPhoneIds = Array.isArray(a.linkedPhoneIds)
      ? a.linkedPhoneIds.map((p) =>
          typeof p === 'object' ? (p as unknown as { _id: string })._id : String(p)
        )
      : [];

    setForm({
      _id: a._id,
      title: a.title,
      slug: a.slug,
      categoryId,
      tagIds,
      linkedPhoneIds,
      authorName: a.authorName,
      readTimeMinutes: a.readTimeMinutes || 4,
      coverImageUrl: a.coverImageUrl,
      coverImagePublicId: a.coverImagePublicId || '',
      excerpt: a.excerpt,
      body: a.body,
      featured: Boolean(a.featured),
      status: a.status || 'published',
    });
    setOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);

    try {
      const url = form._id ? `/api/news/${form._id}` : '/api/news';
      const res = await fetch(url, {
        method: form._id ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          categoryId: form.categoryId || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not save news article.');
      } else {
        setOpen(false);
        setNotice(form._id ? 'Article updated.' : 'Article published.');
        await loadAll();
      }
    } catch {
      setError('Network error saving article.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setError(null);
    try {
      const res = await fetch(`/api/news/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) setError(data.error || 'Delete failed.');
      else {
        setNotice('News article deleted.');
        await loadAll();
      }
    } catch {
      setError('Network error deleting article.');
    }
  };

  const toggleId = (field: 'tagIds' | 'linkedPhoneIds', id: string) => {
    setForm((prev) => ({
      ...prev,
      [field]: prev[field].includes(id)
        ? prev[field].filter((x) => x !== id)
        : [...prev[field], id],
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E4E4E7] pb-4">
        <div>
          <h1 className="font-editorial text-2xl font-semibold text-[#09090B]">
            News Articles
          </h1>
          <p className="text-xs text-[#52525B] mt-1">
            Publish hardware announcements, silicon updates, and camera bench dispatches.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setForm(EMPTY_NEWS);
            setOpen(true);
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#1D4ED8] text-white rounded-lg hover:bg-[#1E40AF]"
        >
          <Plus className="w-4 h-4" />
          <span>New Article</span>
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
          <div className="divide-y divide-[#E4E4E7] animate-pulse" aria-label="Loading news articles">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="p-4 flex items-center justify-between gap-4">
                <div className="space-y-2 flex-1">
                  <div className="h-3.5 w-3/5 bg-[#E4E4E7] rounded" />
                  <div className="h-2.5 w-1/3 bg-[#F4F4F5] rounded" />
                </div>
                <div className="h-7 w-20 bg-[#F4F4F5] rounded" />
              </div>
            ))}
          </div>
        ) : articles.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#52525B]">
            No news articles in MongoDB yet.
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#FAF9F6] border-b border-[#E4E4E7] text-xs font-semibold text-[#52525B]">
                <th className="p-3.5">Headline</th>
                <th className="p-3.5">Author</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E4E7] text-sm">
              {articles.map((a) => (
                <tr key={a._id} className="hover:bg-[#FAF9F6]">
                  <td className="p-3.5">
                    <p className="font-medium text-[#09090B]">{a.title}</p>
                    <p className="text-xs text-[#52525B]">{a.slug}</p>
                  </td>
                  <td className="p-3.5 text-xs text-[#3F3F46]">{a.authorName}</td>
                  <td className="p-3.5 text-xs">
                    <span
                      className={
                        a.status === 'published'
                          ? 'text-emerald-700 font-medium'
                          : 'text-amber-700 font-medium'
                      }
                    >
                      {a.status}
                    </span>
                  </td>
                  <td className="p-3.5 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => openEdit(a)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs border border-[#E4E4E7] rounded-md"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(a._id)}
                      className="p-1.5 text-red-700 hover:bg-red-50 rounded-md"
                      aria-label={`Delete ${a.title}`}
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
          <div className="bg-white border border-[#E4E4E7] rounded-xl max-w-3xl w-full max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 border-b border-[#E4E4E7] flex items-center justify-between">
              <h2 className="font-editorial text-xl font-semibold text-[#09090B]">
                {form._id ? 'Edit News Article' : 'Create News Article'}
              </h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-1.5 text-[#52525B]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 overflow-y-auto space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#3F3F46] mb-1">
                    Headline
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
              </div>

              <CloudinaryImageField
                label="Cover Image"
                value={form.coverImageUrl}
                publicId={form.coverImagePublicId}
                folder="nexarena/news"
                aspectRatio="16:9"
                imageFit="cover"
                recommendedSize="Recommended: 1600 × 900 px (16:9 widescreen) — min 1200 × 675 px. Fits Homepage Lead News, News Cards & Article Hero cleanly without cropping key subjects."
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
                  Excerpt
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
                  Article Body
                </label>
                <textarea
                  required
                  rows={7}
                  value={form.body}
                  onChange={(e) => setForm({ ...form, body: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E4E7] rounded-lg"
                />
              </div>

              {tags.filter((t) => !t._id.startsWith('preview-')).length > 0 && (
                <div>
                  <span className="block text-xs font-semibold text-[#3F3F46] mb-1.5">
                    Tags
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {tags
                      .filter((t) => !t._id.startsWith('preview-'))
                      .map((t) => (
                        <button
                          key={t._id}
                          type="button"
                          onClick={() => toggleId('tagIds', t._id)}
                          className={`px-3 py-1 text-xs rounded-lg border ${
                            form.tagIds.includes(t._id)
                              ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white'
                              : 'bg-[#FAF9F6] border-[#E4E4E7] text-[#3F3F46]'
                          }`}
                        >
                          {t.name}
                        </button>
                      ))}
                  </div>
                </div>
              )}

              {phones.length > 0 && (
                <div>
                  <span className="block text-xs font-semibold text-[#3F3F46] mb-1.5">
                    Linked Smartphones
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {phones.map((p) => (
                      <button
                        key={p._id}
                        type="button"
                        onClick={() => toggleId('linkedPhoneIds', p._id)}
                        className={`px-3 py-1 text-xs rounded-lg border ${
                          form.linkedPhoneIds.includes(p._id)
                            ? 'bg-[#09090B] border-[#09090B] text-white'
                            : 'bg-[#FAF9F6] border-[#E4E4E7] text-[#3F3F46]'
                        }`}
                      >
                        {p.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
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
                  {saving ? 'Saving...' : 'Save Article'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
