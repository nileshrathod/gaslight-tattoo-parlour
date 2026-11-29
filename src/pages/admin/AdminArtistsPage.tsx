import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit3, Plus, Trash2, X } from 'lucide-react';
import { useStudio } from '../../context/StudioContext';
import { ALL_ARTWORK_CATEGORIES } from '../../data/seedData';
import { ArtistProfile, ArtworkCategory } from '../../types/studio';
import { ResilientImage } from '../../components/ResilientImage';

const PUBLIC_EXPO_ROSTER_REFERENCE = [
  'Richard Bandet',
  'Mac Gilchrist (Mac G)',
  'Steve Fisher',
  'Sean Treble',
  'Danae Stobbe',
  'Danny Schoenfeld',
  'Jarret Clarkson',
];

export function AdminArtistsPage() {
  const { state, addArtist, updateArtist, deleteArtist } = useStudio();
  const [editing, setEditing] = useState<ArtistProfile | null>(null);
  const [isAdding, setIsAdding] = useState(false);

  const [draftName, setDraftName] = useState('');
  const [draftRole, setDraftRole] = useState('');
  const [draftBio, setDraftBio] = useState('');
  const [draftInstagram, setDraftInstagram] = useState('');
  const [draftSpecialties, setDraftSpecialties] = useState<ArtworkCategory[]>(['Custom Work']);
  const [draftPlaceholder, setDraftPlaceholder] = useState(false);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftName.trim()) return;
    const slug = draftName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    addArtist({
      name: draftName.trim(),
      slug: slug || `artist-${Date.now()}`,
      role: draftRole.trim() || 'Tattoo Artist',
      bio: draftBio.trim() || 'Resident artist at Gaslight Tattoo Parlour.',
      specialties: draftSpecialties.length > 0 ? draftSpecialties : ['Custom Work'],
      instagramUrl: draftInstagram.trim() || undefined,
      avatarUrl: '/src/assets/images/hero_studio_craft_1795956659208.jpg',
      status: 'published',
      isPlaceholderProfile: draftPlaceholder,
      availabilityNote: 'Consultations by enquiry',
      sortOrder: state.artists.length + 1,
    });
    setDraftName('');
    setDraftRole('');
    setDraftBio('');
    setDraftInstagram('');
    setDraftSpecialties(['Custom Work']);
    setDraftPlaceholder(false);
    setIsAdding(false);
  };

  return (
    <div className="space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E2DDD4] dark:border-[#1E1E1E]">
        <div>
          <p className="text-xs font-medium text-[#8C6A34] dark:text-[#C8A468]">Roster Control</p>
          <h1 className="font-serif text-3xl sm:text-5xl mt-1">Artist Profiles</h1>
        </div>
        <button
          type="button"
          onClick={() => setIsAdding((v) => !v)}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium bg-[#141311] text-[#F6F4F0] dark:bg-[#F3F1EC] dark:text-[#0A0A0A] self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add Artist Profile
        </button>
      </div>

      {/* Reference Note on Publicly Listed Exhibitor Names */}
      <div className="p-5 border border-[#E2DDD4] dark:border-[#1E1E1E] bg-[#EFECE6]/70 dark:bg-[#121212] space-y-2 text-xs">
        <p className="font-semibold text-[#141311] dark:text-[#F3F1EC]">
          Verification Note — Publicly Referenced Saskatoon Tattoo Expo Roster
        </p>
        <p className="text-[#5C564D] dark:text-[#A39C91] leading-relaxed">
          Regional exhibitor listings have historically associated the following names with Gaslight Tattoo Parlour:{' '}
          <strong>{PUBLIC_EXPO_ROSTER_REFERENCE.join(', ')}</strong>. Because social media accounts were not scraped and current residency has not been directly confirmed by the owner, the public demo uses neutral replaceable profiles rather than attributing placeholder artwork to named artists. Confirm active artists before publishing names.
        </p>
      </div>

      {/* Add New Artist Drawer */}
      {isAdding && (
        <form
          onSubmit={handleCreate}
          className="p-6 border border-[#E2DDD4] dark:border-[#1E1E1E] bg-white dark:bg-[#121212] space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl">Create Artist Profile</h2>
            <button type="button" onClick={() => setIsAdding(false)} aria-label="Close form">
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">Artist Name *</label>
              <input
                type="text"
                required
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#F8F6F2] dark:bg-[#0D0D0D] border border-[#D8D2C7] dark:border-[#262626]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Role / Discipline</label>
              <input
                type="text"
                value={draftRole}
                onChange={(e) => setDraftRole(e.target.value)}
                placeholder="e.g. Custom Tattooer · Black & Grey"
                className="w-full px-3 py-2 text-sm bg-[#F8F6F2] dark:bg-[#0D0D0D] border border-[#D8D2C7] dark:border-[#262626]"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium mb-1">Biography</label>
              <textarea
                rows={3}
                value={draftBio}
                onChange={(e) => setDraftBio(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#F8F6F2] dark:bg-[#0D0D0D] border border-[#D8D2C7] dark:border-[#262626]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Instagram URL (Optional)</label>
              <input
                type="url"
                value={draftInstagram}
                onChange={(e) => setDraftInstagram(e.target.value)}
                placeholder="https://www.instagram.com/..."
                className="w-full px-3 py-2 text-sm bg-[#F8F6F2] dark:bg-[#0D0D0D] border border-[#D8D2C7] dark:border-[#262626]"
              />
            </div>
            <div className="flex items-end">
              <label className="inline-flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={draftPlaceholder}
                  onChange={(e) => setDraftPlaceholder(e.target.checked)}
                />
                <span>Mark internally as Demo Placeholder profile</span>
              </label>
            </div>
          </div>

          <div>
            <p className="text-xs font-medium mb-1.5">Specialties</p>
            <div className="flex flex-wrap gap-3">
              {ALL_ARTWORK_CATEGORIES.map((cat) => (
                <label key={cat} className="inline-flex items-center gap-1.5 text-xs">
                  <input
                    type="checkbox"
                    checked={draftSpecialties.includes(cat)}
                    onChange={(e) =>
                      setDraftSpecialties((prev) =>
                        e.target.checked ? [...prev, cat] : prev.filter((c) => c !== cat)
                      )
                    }
                  />
                  <span>{cat}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="px-4 py-2 text-xs font-medium border border-[#D8D2C7] dark:border-[#262626]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-medium bg-[#141311] text-[#F6F4F0] dark:bg-[#F3F1EC] dark:text-[#0A0A0A]"
            >
              Save Artist
            </button>
          </div>
        </form>
      )}

      {/* Existing Artists List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {state.artists.map((artist) => {
          const count = state.artworks.filter((a) => a.artistId === artist.id).length;
          return (
            <div
              key={artist.id}
              className="border border-[#E2DDD4] dark:border-[#1E1E1E] bg-white dark:bg-[#121212] flex flex-col"
            >
              <div className="aspect-[16/10] overflow-hidden bg-[#EAE5DC] dark:bg-[#1A1A1A]">
                <ResilientImage
                  src={artist.avatarUrl}
                  mediaId={artist.avatarMediaId}
                  alt={artist.name}
                  title={artist.name}
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-1.5">
                  <p className="text-xs text-[#6E675D] dark:text-[#8E877C]">
                    {artist.isPlaceholderProfile ? 'Demo Placeholder' : 'Verified Resident'} ·{' '}
                    {artist.status === 'published' ? 'Published' : 'Draft'}
                  </p>
                  <h2 className="font-serif text-2xl">{artist.name}</h2>
                  <p className="text-xs text-[#8C6A34] dark:text-[#C8A468]">{artist.role}</p>
                  <p className="text-xs text-[#5C564D] dark:text-[#A39C91] line-clamp-3 pt-1">
                    {artist.bio}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#ECE7DE] dark:border-[#1E1E1E] flex items-center justify-between text-xs">
                  <span className="font-mono text-[#6E675D] tabular-nums">{count} works</span>
                  <div className="flex items-center gap-3">
                    <Link
                      to={`/artists/${artist.slug}`}
                      className="text-[#5C564D] dark:text-[#A39C91] hover:text-[#141311] dark:hover:text-[#F3F1EC]"
                    >
                      View
                    </Link>
                    <button
                      type="button"
                      onClick={() => setEditing(artist)}
                      aria-label={`Edit ${artist.name}`}
                      className="inline-flex items-center gap-1 font-medium"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteArtist(artist.id)}
                      aria-label={`Delete ${artist.name}`}
                      className="text-[#A4243B] dark:text-[#F28482]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Edit Artist Modal */}
      {editing && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Edit artist profile"
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto"
        >
          <div className="max-w-lg w-full bg-white dark:bg-[#141414] border border-[#DDD7CC] dark:border-[#262626] p-6 space-y-4 my-auto">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-2xl">Edit Artist Profile</h3>
              <button type="button" onClick={() => setEditing(null)} aria-label="Close modal">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium mb-1">Name</label>
                <input
                  type="text"
                  value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-[#F8F6F2] dark:bg-[#0D0D0D] border border-[#D8D2C7] dark:border-[#262626]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Role</label>
                <input
                  type="text"
                  value={editing.role}
                  onChange={(e) => setEditing({ ...editing, role: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-[#F8F6F2] dark:bg-[#0D0D0D] border border-[#D8D2C7] dark:border-[#262626]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Biography</label>
                <textarea
                  rows={3}
                  value={editing.bio}
                  onChange={(e) => setEditing({ ...editing, bio: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-[#F8F6F2] dark:bg-[#0D0D0D] border border-[#D8D2C7] dark:border-[#262626]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Instagram URL</label>
                <input
                  type="url"
                  value={editing.instagramUrl || ''}
                  onChange={(e) => setEditing({ ...editing, instagramUrl: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-[#F8F6F2] dark:bg-[#0D0D0D] border border-[#D8D2C7] dark:border-[#262626]"
                />
              </div>
              <div className="flex flex-wrap items-center gap-4 pt-1">
                <label className="inline-flex items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={editing.isPlaceholderProfile}
                    onChange={(e) =>
                      setEditing({ ...editing, isPlaceholderProfile: e.target.checked })
                    }
                  />
                  <span>Demo Placeholder</span>
                </label>
                <label className="inline-flex items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={editing.status === 'published'}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        status: e.target.checked ? 'published' : 'draft',
                      })
                    }
                  />
                  <span>Published on Public Site</span>
                </label>
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 text-xs font-medium border border-[#D8D2C7] dark:border-[#262626]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  updateArtist(editing.id, editing);
                  setEditing(null);
                }}
                className="px-4 py-2 text-xs font-medium bg-[#141311] text-[#F6F4F0] dark:bg-[#F3F1EC] dark:text-[#0A0A0A]"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
