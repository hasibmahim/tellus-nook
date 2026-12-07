import React, { useState } from 'react';
import { Sparkles, Mail, CheckCircle2, Glasses, Headphones, X } from 'lucide-react';
import { AvatarConfig, UserProfile } from '../types';
import { OULU_COURSE_SUGGESTIONS, OULU_FACULTIES } from '../data/rooms';
import { isFirebaseConfigured, isValidOuluEmail, sendOuluMagicLink } from '../services/firebase';
import { AvatarSvg } from './AvatarSvg';

interface OnboardingModalProps {
  initialProfile: UserProfile | null;
  canClose: boolean;
  onClose: () => void;
  onComplete: (profile: UserProfile) => void;
}

const SKIN_TONES = ['#f8dcc4', '#f2c9a5', '#d99b6c', '#b07249', '#7d4e32'];
const HAIR_COLORS = ['#1c1917', '#5c4033', '#a44a2a', '#d9a441', '#64748b'];
const OUTFIT_COLORS = ['#2d6a4f', '#1d4ed8', '#6b4f8c', '#b45309', '#be185d', '#374151'];
const HAIR_STYLES: AvatarConfig['hairStyle'][] = [
  'short',
  'long',
  'curly',
  'bun',
  'hijab',
  'beanie',
];

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  initialProfile,
  canClose,
  onClose,
  onComplete,
}) => {
  const [name, setName] = useState(initialProfile?.name || '');
  const [email, setEmail] = useState(initialProfile?.email || '');
  const [faculty, setFaculty] = useState(initialProfile?.faculty || OULU_FACULTIES[0]);
  const [courseTag, setCourseTag] = useState(
    initialProfile?.courseTag || OULU_COURSE_SUGGESTIONS[1]
  );
  const [avatar, setAvatar] = useState<AvatarConfig>(
    initialProfile?.avatar || {
      skinTone: '#f2c9a5',
      hairColor: '#1c1917',
      hairStyle: 'short',
      outfitColor: '#2d6a4f',
      glasses: false,
      accessory: 'headphones',
    }
  );
  const [error, setError] = useState('');
  const [magicLinkSent, setMagicLinkSent] = useState(false);
  const [sendingLink, setSendingLink] = useState(false);

  const handleEnterTellus = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim() || 'Oulu Student';
    const cleanEmail = email.trim().toLowerCase();

    if (cleanEmail && !isValidOuluEmail(cleanEmail)) {
      setError('Please enter a valid @student.oulu.fi or @oulu.fi email (or leave blank for Demo Mode).');
      return;
    }

    setError('');
    onComplete({
      uid: initialProfile?.uid || `oulu-${Math.random().toString(36).slice(2, 10)}`,
      name: cleanName,
      email: cleanEmail || `${cleanName.toLowerCase().replace(/\s+/g, '.')}@student.oulu.fi`,
      faculty,
      courseTag,
      avatar,
      authMode: initialProfile?.authMode || 'demo',
    });
  };

  const handleSendMagicLink = async () => {
    setError('');
    if (!isValidOuluEmail(email)) {
      setError('Enter your @student.oulu.fi or @oulu.fi email first.');
      return;
    }
    try {
      setSendingLink(true);
      await sendOuluMagicLink(email);
      setMagicLinkSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send sign-in link.');
    } finally {
      setSendingLink(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="relative w-full max-w-2xl rounded-3xl bg-[#18201d] border border-[#d8cbb8]/20 shadow-[0_30px_100px_rgba(0,0,0,0.7)] overflow-hidden my-auto">
        {canClose && (
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-xl bg-white/8 hover:bg-white/15 text-[#cbd5d0] cursor-pointer z-10"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        {/* Header */}
        <div className="px-6 pt-6 pb-4 bg-gradient-to-r from-[#112420] via-[#17282b] to-[#1a1f2d] border-b border-white/10">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-[11px] font-medium mb-2">
            <Sparkles className="w-3 h-3" /> University of Oulu · Tellus Virtual Arena
          </div>
          <h2 className="font-display text-2xl font-semibold text-[#f8f3ea]">
            {initialProfile ? 'Customize Your Tellus Profile' : 'Grab a Desk in Tellus Nook'}
          </h2>
          <p className="text-xs text-[#b5c2bc] mt-1">
            No free seats at Linnanmaa? Pick a cozy virtual desk, run a focus timer, and study
            alongside Oulu classmates under the Aurora.
          </p>
        </div>

        <form onSubmit={handleEnterTellus} className="p-6 grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Left: Live Avatar Customizer */}
          <div className="md:col-span-5 flex flex-col items-center justify-between p-4 rounded-2xl bg-black/25 border border-white/10 space-y-4">
            <div className="flex flex-col items-center">
              <div className="w-28 h-28 rounded-2xl bg-gradient-to-b from-[#1f2e28] to-[#2e241b] border border-white/12 flex items-center justify-center shadow-inner">
                <AvatarSvg avatar={avatar} size={96} />
              </div>
              <span className="mt-2 text-xs font-semibold text-[#f5efe6]">
                {name.trim() || 'Your Avatar'}
              </span>
            </div>

            <div className="w-full space-y-3 text-left">
              {/* Hair / Headwear Style */}
              <div>
                <label className="text-[10.5px] text-[#9aa6a0] uppercase tracking-wider">
                  Style / Headwear
                </label>
                <div className="grid grid-cols-3 gap-1 mt-1">
                  {HAIR_STYLES.map((style) => (
                    <button
                      key={style}
                      type="button"
                      onClick={() => setAvatar((a) => ({ ...a, hairStyle: style }))}
                      className={`py-1 rounded-lg text-[11px] capitalize border cursor-pointer ${
                        avatar.hairStyle === style
                          ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                          : 'bg-white/5 border-white/10 text-[#b5c2bc]'
                      }`}
                    >
                      {style}
                    </button>
                  ))}
                </div>
              </div>

              {/* Skin Tone + Hoodie Color */}
              <div className="flex items-center justify-between gap-2">
                <div>
                  <label className="text-[10.5px] text-[#9aa6a0] uppercase tracking-wider block">
                    Skin
                  </label>
                  <div className="flex gap-1.5 mt-1">
                    {SKIN_TONES.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setAvatar((a) => ({ ...a, skinTone: c }))}
                        className={`w-5 h-5 rounded-full border-2 cursor-pointer ${
                          avatar.skinTone === c ? 'border-emerald-300 scale-110' : 'border-transparent'
                        }`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-[10.5px] text-[#9aa6a0] uppercase tracking-wider block">
                    Hair
                  </label>
                  <div className="flex gap-1.5 mt-1">
                    {HAIR_COLORS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setAvatar((a) => ({ ...a, hairColor: c }))}
                        className={`w-5 h-5 rounded-full border-2 cursor-pointer ${
                          avatar.hairColor === c ? 'border-emerald-300 scale-110' : 'border-transparent'
                        }`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="text-[10.5px] text-[#9aa6a0] uppercase tracking-wider block">
                  Hoodie Color
                </label>
                <div className="flex gap-1.5 mt-1">
                  {OUTFIT_COLORS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setAvatar((a) => ({ ...a, outfitColor: c }))}
                      className={`w-5 h-5 rounded-full border-2 cursor-pointer ${
                        avatar.outfitColor === c ? 'border-emerald-300 scale-110' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>

              {/* Glasses & Accessories */}
              <div className="flex gap-1.5 pt-1">
                <button
                  type="button"
                  onClick={() => setAvatar((a) => ({ ...a, glasses: !a.glasses }))}
                  className={`flex-1 py-1.5 rounded-lg text-[11px] border flex items-center justify-center gap-1 cursor-pointer ${
                    avatar.glasses
                      ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                      : 'bg-white/5 border-white/10 text-[#a7b5ae]'
                  }`}
                >
                  <Glasses className="w-3.5 h-3.5" /> Glasses
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setAvatar((a) => ({
                      ...a,
                      accessory:
                        a.accessory === 'headphones'
                          ? 'scarf'
                          : a.accessory === 'scarf'
                          ? 'none'
                          : 'headphones',
                    }))
                  }
                  className="flex-1 py-1.5 rounded-lg text-[11px] border bg-white/5 border-white/10 text-[#d5ddd8] hover:border-emerald-400/40 flex items-center justify-center gap-1 cursor-pointer capitalize"
                >
                  <Headphones className="w-3.5 h-3.5" /> {avatar.accessory}
                </button>
              </div>
            </div>
          </div>

          {/* Right: Oulu Student Info */}
          <div className="md:col-span-7 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-[#d5ddd8] mb-1">
                  Display Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Salah, Aino, Mikko..."
                  className="w-full px-3.5 py-2 rounded-xl bg-black/30 border border-white/12 text-sm text-[#f8f3ea] focus:outline-none focus:border-emerald-400"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#d5ddd8] mb-1">
                  University of Oulu Email{' '}
                  <span className="text-[11px] text-[#8f9b95] font-normal">
                    (@student.oulu.fi / @oulu.fi)
                  </span>
                </label>
                <div className="flex gap-2">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="firstname.lastname@student.oulu.fi"
                    className="flex-1 px-3.5 py-2 rounded-xl bg-black/30 border border-white/12 text-sm text-[#f8f3ea] focus:outline-none focus:border-emerald-400"
                  />
                  {isFirebaseConfigured && !initialProfile && (
                    <button
                      type="button"
                      disabled={sendingLink}
                      onClick={handleSendMagicLink}
                      className="px-3 py-2 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/35 text-sky-200 text-xs font-medium flex items-center gap-1.5 cursor-pointer shrink-0"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      {sendingLink ? 'Sending...' : 'Email Link'}
                    </button>
                  )}
                </div>
                {magicLinkSent && (
                  <p className="text-[11px] text-emerald-300 mt-1 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Magic link sent! Check your Oulu inbox.
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-[#d5ddd8] mb-1">Faculty</label>
                <select
                  value={faculty}
                  onChange={(e) => setFaculty(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#111715] border border-white/12 text-sm text-[#f8f3ea] focus:outline-none focus:border-emerald-400"
                >
                  {OULU_FACULTIES.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#d5ddd8] mb-1">
                  Studying Now (Course or Goal)
                </label>
                <input
                  type="text"
                  value={courseTag}
                  onChange={(e) => setCourseTag(e.target.value)}
                  placeholder="521286A · Machine Learning"
                  className="w-full px-3.5 py-2 rounded-xl bg-black/30 border border-white/12 text-sm text-[#f8f3ea] focus:outline-none focus:border-emerald-400"
                />
              </div>

              {error && (
                <p className="text-xs text-amber-300 bg-amber-500/10 border border-amber-400/25 px-3 py-2 rounded-xl">
                  {error}
                </p>
              )}
            </div>

            <div className="space-y-2 pt-2">
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#052014] font-semibold text-sm transition-colors shadow-lg cursor-pointer"
              >
                {initialProfile
                  ? 'Save Profile & Return to Tellus'
                  : isFirebaseConfigured
                  ? 'Enter Tellus Nook'
                  : 'Enter Tellus Nook (Instant Demo Mode)'}
              </button>
              {!isFirebaseConfigured && !initialProfile && (
                <p className="text-[10.5px] text-center text-[#8f9b95]">
                  Running in local Demo Mode with simulated Oulu students &amp; cross-tab sync. Add
                  Firebase keys in <code className="text-emerald-300/80">.env</code> anytime for
                  live campus-wide auth.
                </p>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
