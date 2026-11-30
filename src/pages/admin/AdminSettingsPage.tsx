import React, { useState } from 'react';
import { Download, RotateCcw } from 'lucide-react';
import { useStudio } from '../../context/StudioContext';
import { VERIFIED_PUBLIC_FACTS } from '../../data/seedData';
import { StudioConfig } from '../../types/studio';

export function AdminSettingsPage() {
  const { state, updateConfig, resetDemoData, exportStateJson } = useStudio();
  const [form, setForm] = useState<StudioConfig>(state.config);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const digits = form.phoneDisplay.replace(/\D/g, '');
    updateConfig({
      ...form,
      phoneHref: digits ? `tel:+1${digits.slice(-10)}` : form.phoneHref,
    });
  };

  const handleExport = () => {
    const json = exportStateJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'gaslight-studio-demo-config.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E2DDD4] dark:border-[#1E1E1E]">
        <div>
          <p className="text-xs font-medium text-[#8C6A34] dark:text-[#C8A468]">
            Single Content Layer
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl mt-1">
            Studio Settings &amp; Technical Handover
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium border border-[#CFC8BC] dark:border-[#2A2A2A]"
          >
            <Download className="w-3.5 h-3.5" />
            Export JSON
          </button>
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium border border-[#A4243B] text-[#A4243B] dark:border-[#F28482] dark:text-[#F28482]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Demo Data
            </button>
          ) : (
            <div className="inline-flex items-center gap-2">
              <button
                type="button"
                onClick={async () => {
                  await resetDemoData();
                  setConfirmReset(false);
                }}
                className="px-3 py-2 text-xs font-medium bg-[#A4243B] text-white"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-2 text-xs border border-[#CFC8BC] dark:border-[#2A2A2A]"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Configurable Business Profile Form */}
      <form
        onSubmit={handleSave}
        className="p-6 sm:p-8 border border-[#E2DDD4] dark:border-[#1E1E1E] bg-white dark:bg-[#121212] space-y-5"
      >
        <h2 className="font-serif text-2xl sm:text-3xl">Business Details &amp; Contact Layer</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium mb-1">Studio Name</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-[#F8F6F2] dark:bg-[#0D0D0D] border border-[#D8D2C7] dark:border-[#262626]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Telephone</label>
            <input
              type="text"
              value={form.phoneDisplay}
              onChange={(e) => setForm({ ...form, phoneDisplay: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-[#F8F6F2] dark:bg-[#0D0D0D] border border-[#D8D2C7] dark:border-[#262626]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Public Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-[#F8F6F2] dark:bg-[#0D0D0D] border border-[#D8D2C7] dark:border-[#262626]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Street Address</label>
            <input
              type="text"
              value={form.streetAddress}
              onChange={(e) => setForm({ ...form, streetAddress: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-[#F8F6F2] dark:bg-[#0D0D0D] border border-[#D8D2C7] dark:border-[#262626]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Instagram URL</label>
            <input
              type="url"
              value={form.instagramUrl}
              onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-[#F8F6F2] dark:bg-[#0D0D0D] border border-[#D8D2C7] dark:border-[#262626]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Facebook URL</label>
            <input
              type="url"
              value={form.facebookUrl}
              onChange={(e) => setForm({ ...form, facebookUrl: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-[#F8F6F2] dark:bg-[#0D0D0D] border border-[#D8D2C7] dark:border-[#262626]"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium mb-1">Homepage Headline</label>
            <input
              type="text"
              value={form.heroHeadline}
              onChange={(e) => setForm({ ...form, heroHeadline: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-[#F8F6F2] dark:bg-[#0D0D0D] border border-[#D8D2C7] dark:border-[#262626]"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium mb-1">Walk-In Policy Note</label>
            <textarea
              rows={2}
              value={form.walkInNote}
              onChange={(e) => setForm({ ...form, walkInNote: e.target.value })}
              className="w-full px-3 py-2 text-sm bg-[#F8F6F2] dark:bg-[#0D0D0D] border border-[#D8D2C7] dark:border-[#262626]"
            />
          </div>
        </div>

        <button
          type="submit"
          className="px-6 py-2.5 text-sm font-medium bg-[#141311] text-[#F6F4F0] dark:bg-[#F3F1EC] dark:text-[#0A0A0A]"
        >
          Save Business Configuration
        </button>
      </form>

      {/* Verified Facts Log */}
      <section className="p-6 sm:p-8 border border-[#E2DDD4] dark:border-[#1E1E1E] bg-white dark:bg-[#121212] space-y-4">
        <h2 className="font-serif text-2xl sm:text-3xl">Verified Business Facts &amp; Sources</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#E2DDD4] dark:border-[#242424] text-[#6E675D] dark:text-[#8E877C]">
                <th className="py-2.5 pr-4 font-medium">Fact</th>
                <th className="py-2.5 pr-4 font-medium">Value</th>
                <th className="py-2.5 pr-4 font-medium">Source</th>
                <th className="py-2.5 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECE7DE] dark:divide-[#1E1E1E]">
              {VERIFIED_PUBLIC_FACTS.map((f) => (
                <tr key={f.id}>
                  <td className="py-3 pr-4 font-medium whitespace-nowrap">{f.fact}</td>
                  <td className="py-3 pr-4">{f.value}</td>
                  <td className="py-3 pr-4 text-[#5C564D] dark:text-[#A39C91]">{f.source}</td>
                  <td className="py-3 whitespace-nowrap font-medium">{f.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Asset Inventory Table */}
      <section className="p-6 sm:p-8 border border-[#E2DDD4] dark:border-[#1E1E1E] bg-white dark:bg-[#121212] space-y-4">
        <h2 className="font-serif text-2xl sm:text-3xl">
          Portfolio Asset Inventory &amp; Attribution
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#E2DDD4] dark:border-[#242424] text-[#6E675D] dark:text-[#8E877C]">
                <th className="py-2.5 pr-4 font-medium">Title / File</th>
                <th className="py-2.5 pr-4 font-medium">Dimensions</th>
                <th className="py-2.5 pr-4 font-medium">Category</th>
                <th className="py-2.5 pr-4 font-medium">Attribution / Source</th>
                <th className="py-2.5 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECE7DE] dark:divide-[#1E1E1E]">
              {state.artworks.map((a) => (
                <tr key={a.id}>
                  <td className="py-3 pr-4">
                    <p className="font-medium">{a.title}</p>
                    <p className="font-mono text-[11px] text-[#6E675D]">{a.fileName}</p>
                  </td>
                  <td className="py-3 pr-4 font-mono tabular-nums whitespace-nowrap">
                    {a.width}×{a.height} ({a.aspectHint})
                  </td>
                  <td className="py-3 pr-4 whitespace-nowrap">{a.category}</td>
                  <td className="py-3 pr-4 text-[#5C564D] dark:text-[#A39C91]">
                    {a.sourceAttribution}
                  </td>
                  <td className="py-3 whitespace-nowrap">{a.assetStatus}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Static Local-First Publishing Notes */}
      <section className="p-6 sm:p-8 border border-[#E2DDD4] dark:border-[#1E1E1E] bg-white dark:bg-[#121212] space-y-3 text-sm">
        <h2 className="font-serif text-2xl sm:text-3xl">Local-First Static Publishing Workflow</h2>
        <p className="text-[#544E45] dark:text-[#A8A196] leading-relaxed">
          This client demonstration runs 100% statically with zero external databases, authentication servers, or paid services. Edits made inside Studio Admin persist only in this browser via{' '}
          <code>localStorage</code> and <code>IndexedDB</code> and do not automatically update the live site for other visitors.
        </p>
        <ul className="list-disc pl-5 space-y-1.5 text-[#544E45] dark:text-[#A8A196]">
          <li>
            <strong>Permanent public updates:</strong> Export your JSON configuration, place approved images into <code>src/assets/images/</code>, update <code>src/data/seedData.ts</code>, rebuild, and push to GitHub Pages.
          </li>
          <li>
            <strong>No embedded passwords:</strong> Admin tools intentionally omit hardcoded client-side passwords, which cannot protect public static bundles.
          </li>
          <li>
            <strong>Optional future upgrade:</strong> Only after client approval, <code>StudioStorageAdapter</code> in <code>src/services/storageAdapter.ts</code> can be connected to a dedicated backend for online multi-user publishing, cloud media storage, and server-side email delivery.
          </li>
        </ul>
      </section>
    </div>
  );
}
