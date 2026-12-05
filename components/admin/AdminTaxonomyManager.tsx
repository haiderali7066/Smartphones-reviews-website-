'use client';

import { Edit3, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import type { CategoryDTO, TagDTO } from '@/lib/types';

export function AdminTaxonomyManager() {
  const [categories, setCategories] = useState<CategoryDTO[]>([]);
  const [tags, setTags] = useState<TagDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [catEditId, setCatEditId] = useState<string | null>(null);
  const [catName, setCatName] = useState('');
  const [catSlug, setCatSlug] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catScope, setCatScope] = useState<'review' | 'news' | 'both'>('both');

  const [tagEditId, setTagEditId] = useState<string | null>(null);
  const [tagName, setTagName] = useState('');
  const [tagSlug, setTagSlug] = useState('');
  const [tagDesc, setTagDesc] = useState('');

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [catRes, tagRes] = await Promise.all([
        fetch('/api/categories'),
        fetch('/api/tags'),
      ]);
      const catData = await catRes.json();
      const tagData = await tagRes.json();
      const liveDb = catData.meta?.dbConnected;
      if (!liveDb) {
        setCategories([]);
        setTags([]);
      } else {
        setCategories(catData.categories || []);
        setTags(tagData.tags || []);
      }
    } catch {
      setError('Failed to load categories and tags.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    const url = catEditId ? `/api/categories/${catEditId}` : '/api/categories';
    const res = await fetch(url, {
      method: catEditId ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: catName,
        slug: catSlug,
        description: catDesc,
        scope: catScope,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || 'Could not save category.');
    } else {
      setNotice(catEditId ? 'Category updated.' : 'Category created.');
      setCatEditId(null);
      setCatName('');
      setCatSlug('');
      setCatDesc('');
      setCatScope('both');
      await loadAll();
    }
  };

  const handleDeleteCategory = async (id: string) => {
    setError(null);
    setNotice(null);
    const res = await fetch(`/api/categories/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (!res.ok) setError(data.error || 'Failed to delete category.');
    else {
      setNotice('Category deleted.');
      await loadAll();
    }
  };

  const handleSaveTag = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    const url = tagEditId ? `/api/tags/${tagEditId}` : '/api/tags';
    const res = await fetch(url, {
      method: tagEditId ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: tagName, slug: tagSlug, description: tagDesc }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || 'Could not save tag.');
    } else {
      setNotice(tagEditId ? 'Tag updated.' : 'Tag created.');
      setTagEditId(null);
      setTagName('');
      setTagSlug('');
      setTagDesc('');
      await loadAll();
    }
  };

  const handleDeleteTag = async (id: string) => {
    setError(null);
    setNotice(null);
    const res = await fetch(`/api/tags/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (!res.ok) setError(data.error || 'Failed to delete tag.');
    else {
      setNotice('Tag deleted and unlinked from articles.');
      await loadAll();
    }
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-[#E4E4E7] pb-4">
        <h1 className="font-editorial text-2xl font-semibold text-[#09090B]">
          Categories & Tags
        </h1>
        <p className="text-xs text-[#52525B] mt-1">
          Manage editorial categories and topic tags for reviews and news articles.
        </p>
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Categories Column */}
        <section className="space-y-4">
          <h2 className="font-editorial text-xl font-semibold text-[#09090B]">
            Categories
          </h2>

          <form
            onSubmit={handleSaveCategory}
            className="bg-white border border-[#E4E4E7] rounded-xl p-4 space-y-3"
          >
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Category name"
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                className="px-3 py-2 text-xs bg-[#FAF9F6] border border-[#E4E4E7] rounded-lg"
              />
              <select
                value={catScope}
                onChange={(e) =>
                  setCatScope(e.target.value as 'review' | 'news' | 'both')
                }
                className="px-3 py-2 text-xs bg-[#FAF9F6] border border-[#E4E4E7] rounded-lg"
              >
                <option value="both">Reviews & News</option>
                <option value="review">Reviews Only</option>
                <option value="news">News Only</option>
              </select>
            </div>
            <input
              type="text"
              placeholder="Slug (optional)"
              value={catSlug}
              onChange={(e) => setCatSlug(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-[#FAF9F6] border border-[#E4E4E7] rounded-lg"
            />
            <input
              type="text"
              placeholder="Short description"
              value={catDesc}
              onChange={(e) => setCatDesc(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-[#FAF9F6] border border-[#E4E4E7] rounded-lg"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                className="px-4 py-2 text-xs font-medium bg-[#1D4ED8] text-white rounded-lg"
              >
                {catEditId ? 'Update Category' : 'Create Category'}
              </button>
              {catEditId && (
                <button
                  type="button"
                  onClick={() => {
                    setCatEditId(null);
                    setCatName('');
                    setCatSlug('');
                    setCatDesc('');
                  }}
                  className="px-3 py-2 text-xs text-[#52525B]"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="bg-white border border-[#E4E4E7] rounded-xl divide-y divide-[#E4E4E7]">
            {loading ? (
              <div className="divide-y divide-[#E4E4E7] animate-pulse" aria-label="Loading categories">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="p-3.5 flex items-center justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="h-3.5 w-32 bg-[#E4E4E7] rounded" />
                      <div className="h-2.5 w-44 bg-[#F4F4F5] rounded" />
                    </div>
                    <div className="h-6 w-12 bg-[#F4F4F5] rounded" />
                  </div>
                ))}
              </div>
            ) : categories.length === 0 ? (
              <p className="p-4 text-xs text-[#52525B]">No categories in MongoDB yet.</p>
            ) : (
              categories.map((c) => (
                <div key={c._id} className="p-3.5 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-[#09090B]">{c.name}</p>
                    <p className="text-xs text-[#52525B] tabular-spec">
                      {c.slug} · {c.scope} · {c.reviewCount || 0} reviews ·{' '}
                      {c.newsCount || 0} news
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setCatEditId(c._id);
                        setCatName(c.name);
                        setCatSlug(c.slug);
                        setCatDesc(c.description || '');
                        setCatScope(c.scope);
                      }}
                      className="p-1.5 text-[#52525B] hover:text-[#09090B]"
                      aria-label={`Edit ${c.name}`}
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteCategory(c._id)}
                      className="p-1.5 text-red-700 hover:bg-red-50 rounded"
                      aria-label={`Delete ${c.name}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Tags Column */}
        <section className="space-y-4">
          <h2 className="font-editorial text-xl font-semibold text-[#09090B]">Tags</h2>

          <form
            onSubmit={handleSaveTag}
            className="bg-white border border-[#E4E4E7] rounded-xl p-4 space-y-3"
          >
            <input
              type="text"
              required
              placeholder="Tag name (e.g. Periscope 5x)"
              value={tagName}
              onChange={(e) => setTagName(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-[#FAF9F6] border border-[#E4E4E7] rounded-lg"
            />
            <input
              type="text"
              placeholder="Slug (optional)"
              value={tagSlug}
              onChange={(e) => setTagSlug(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-[#FAF9F6] border border-[#E4E4E7] rounded-lg"
            />
            <input
              type="text"
              placeholder="Short description"
              value={tagDesc}
              onChange={(e) => setTagDesc(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-[#FAF9F6] border border-[#E4E4E7] rounded-lg"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                className="px-4 py-2 text-xs font-medium bg-[#09090B] text-white rounded-lg"
              >
                {tagEditId ? 'Update Tag' : 'Create Tag'}
              </button>
              {tagEditId && (
                <button
                  type="button"
                  onClick={() => {
                    setTagEditId(null);
                    setTagName('');
                    setTagSlug('');
                    setTagDesc('');
                  }}
                  className="px-3 py-2 text-xs text-[#52525B]"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="bg-white border border-[#E4E4E7] rounded-xl divide-y divide-[#E4E4E7]">
            {loading ? (
              <div className="divide-y divide-[#E4E4E7] animate-pulse" aria-label="Loading tags">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="p-3.5 flex items-center justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="h-3.5 w-28 bg-[#E4E4E7] rounded" />
                      <div className="h-2.5 w-20 bg-[#F4F4F5] rounded" />
                    </div>
                    <div className="h-6 w-12 bg-[#F4F4F5] rounded" />
                  </div>
                ))}
              </div>
            ) : tags.length === 0 ? (
              <p className="p-4 text-xs text-[#52525B]">No tags in MongoDB yet.</p>
            ) : (
              tags.map((t) => (
                <div key={t._id} className="p-3.5 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-[#09090B]">{t.name}</p>
                    <p className="text-xs text-[#52525B]">{t.slug}</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setTagEditId(t._id);
                        setTagName(t.name);
                        setTagSlug(t.slug);
                        setTagDesc(t.description || '');
                      }}
                      className="p-1.5 text-[#52525B] hover:text-[#09090B]"
                      aria-label={`Edit ${t.name}`}
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteTag(t._id)}
                      className="p-1.5 text-red-700 hover:bg-red-50 rounded"
                      aria-label={`Delete ${t.name}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
