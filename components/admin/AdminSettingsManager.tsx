'use client';

import { useEffect, useState } from 'react';
import type { SiteSettingsDTO } from '@/lib/types';

export function AdminSettingsManager() {
  const [settings, setSettings] = useState<SiteSettingsDTO>({
    siteTitle: 'NEXARENA',
    tagline:
      'Independent smartphone reviews, mobile silicon news, and laboratory specifications.',
    featuredPhoneSlug: '',
    featuredReviewSlug: '',
    publicRegistrationEnabled: false,
    commentsEnabled: false,
    requireCommentModeration: true,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/settings')
      .then((r) => r.json())
      .then((data) => {
        if (data.settings) setSettings(data.settings);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error || 'Failed to save settings.');
      else setNotice('Site settings persisted to MongoDB.');
    } catch {
      setError('Network error saving site settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="border-b border-[#E4E4E7] pb-4">
        <h1 className="font-editorial text-2xl font-semibold text-[#09090B]">
          Site Settings & Community Gates
        </h1>
        <p className="text-xs text-[#52525B] mt-1">
          Control publication metadata, reader registration, and public commenting status.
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

      {loading ? (
        <div
          className="bg-white border border-[#E4E4E7] rounded-xl p-6 space-y-5 animate-pulse"
          aria-label="Loading settings"
        >
          <div className="space-y-2">
            <div className="h-3 w-28 bg-[#E4E4E7] rounded" />
            <div className="h-9 w-full bg-[#F4F4F5] rounded-lg" />
          </div>
          <div className="space-y-2">
            <div className="h-3 w-28 bg-[#E4E4E7] rounded" />
            <div className="h-16 w-full bg-[#F4F4F5] rounded-lg" />
          </div>
          <div className="space-y-3 pt-2 border-t border-[#E4E4E7]">
            <div className="h-10 w-full bg-[#F4F4F5] rounded" />
            <div className="h-10 w-full bg-[#F4F4F5] rounded" />
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSave}
          className="bg-white border border-[#E4E4E7] rounded-xl p-6 space-y-5"
        >
          <div>
            <label className="block text-xs font-semibold text-[#3F3F46] mb-1">
              Publication Title
            </label>
            <input
              type="text"
              value={settings.siteTitle}
              onChange={(e) =>
                setSettings({ ...settings, siteTitle: e.target.value })
              }
              className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E4E7] rounded-lg"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#3F3F46] mb-1">
              Editorial Tagline
            </label>
            <textarea
              rows={2}
              value={settings.tagline}
              onChange={(e) =>
                setSettings({ ...settings, tagline: e.target.value })
              }
              className="w-full px-3 py-2 text-sm bg-[#FAF9F6] border border-[#E4E4E7] rounded-lg"
            />
          </div>

          <div className="space-y-3 pt-3 border-t border-[#E4E4E7]">
            <label className="flex items-start gap-3 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={settings.publicRegistrationEnabled}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    publicRegistrationEnabled: e.target.checked,
                  })
                }
                className="mt-0.5 accent-[#1D4ED8]"
              />
              <div>
                <span className="font-semibold text-[#09090B] block">
                  Enable Public Reader Registration
                </span>
                <span className="text-[#52525B]">
                  When disabled, /account sign-up and sign-in forms remain locked.
                </span>
              </div>
            </label>

            <label className="flex items-start gap-3 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={settings.commentsEnabled}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    commentsEnabled: e.target.checked,
                  })
                }
                className="mt-0.5 accent-[#1D4ED8]"
              />
              <div>
                <span className="font-semibold text-[#09090B] block">
                  Enable Public Reader Comments
                </span>
                <span className="text-[#52525B]">
                  When disabled, comment submission boxes stay closed across reviews, news,
                  and smartphones.
                </span>
              </div>
            </label>

            <label className="flex items-start gap-3 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={settings.requireCommentModeration}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    requireCommentModeration: e.target.checked,
                  })
                }
                className="mt-0.5 accent-[#1D4ED8]"
              />
              <div>
                <span className="font-semibold text-[#09090B] block">
                  Require Moderator Approval Before Publishing Comments
                </span>
                <span className="text-[#52525B]">
                  New comments enter the Pending queue in Admin Comments until approved.
                </span>
              </div>
            </label>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 text-xs font-medium bg-[#1D4ED8] text-white rounded-lg hover:bg-[#1E40AF] disabled:opacity-50"
          >
            {saving ? 'Saving Settings...' : 'Save Settings'}
          </button>
        </form>
      )}
    </div>
  );
}
