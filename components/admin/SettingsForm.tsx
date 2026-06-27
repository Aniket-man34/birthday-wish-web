"use client";

import { useState } from "react";
import { Save } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/hooks/useToast";
import { updateSettings } from "@/actions/settings";
import type { SiteSettings } from "@/types";

const field =
  "w-full rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-sm outline-none focus:border-accent-purple/40";

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <GlassCard className="p-6">
      <h2 className="mb-4 text-sm font-medium uppercase tracking-wide text-white/40">
        {title}
      </h2>
      <div className="space-y-4">{children}</div>
    </GlassCard>
  );
}

function Text({
  label,
  value,
  onChange,
  textarea,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  textarea?: boolean;
}) {
  return (
    <div>
      <label className="mb-1 block text-xs text-white/50">{label}</label>
      {textarea ? (
        <textarea className={field} rows={2} value={value} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input className={field} value={value} onChange={(e) => onChange(e.target.value)} />
      )}
    </div>
  );
}

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex items-center justify-between">
      <span className="text-sm text-white/70">{label}</span>
      <button
        type="button"
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 rounded-full transition-colors ${
          checked ? "bg-accent-purple" : "bg-white/10"
        }`}
        role="switch"
        aria-checked={checked}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
            checked ? "translate-x-5" : "translate-x-0.5"
          }`}
        />
      </button>
    </label>
  );
}

/** Full settings/CMS editor. Every visible string + toggle + AI config + social. */
export function SettingsForm({ initial }: { initial: SiteSettings }) {
  const { toast } = useToast();
  const [s, setS] = useState(initial);
  const [saving, setSaving] = useState(false);

  function set<K extends keyof SiteSettings>(key: K, value: SiteSettings[K]) {
    setS((prev) => ({ ...prev, [key]: value }));
  }
  function setSocial(key: string, value: string) {
    setS((prev) => ({ ...prev, social_links: { ...prev.social_links, [key]: value } }));
  }

  async function save() {
    setSaving(true);
    const { id, updated_at, ...patch } = s;
    void id;
    void updated_at;
    const res = await updateSettings(patch);
    setSaving(false);
    toast(res.ok ? "Settings saved." : res.error ?? "Save failed.", res.ok ? "success" : "error");
  }

  return (
    <div className="space-y-6">
      <Section title="General & SEO">
        <Text label="Website title" value={s.site_title} onChange={(v) => set("site_title", v)} />
        <Text label="Meta description" value={s.meta_description} onChange={(v) => set("meta_description", v)} textarea />
      </Section>

      <Section title="Hero">
        <Text label="Heading" value={s.hero_title} onChange={(v) => set("hero_title", v)} />
        <Text label="Subtitle" value={s.hero_subtitle} onChange={(v) => set("hero_subtitle", v)} textarea />
        <div className="grid grid-cols-2 gap-3">
          <Text label="Primary CTA" value={s.hero_cta_primary} onChange={(v) => set("hero_cta_primary", v)} />
          <Text label="Secondary CTA" value={s.hero_cta_secondary} onChange={(v) => set("hero_cta_secondary", v)} />
        </div>
      </Section>

      <Section title="Sections">
        <div className="grid grid-cols-2 gap-3">
          <Text label="Journey title" value={s.journey_title} onChange={(v) => set("journey_title", v)} />
          <Text label="Journey subtitle" value={s.journey_subtitle} onChange={(v) => set("journey_subtitle", v)} />
          <Text label="Gallery title" value={s.gallery_title} onChange={(v) => set("gallery_title", v)} />
          <Text label="Gallery subtitle" value={s.gallery_subtitle} onChange={(v) => set("gallery_subtitle", v)} />
          <Text label="Wish title" value={s.wish_title} onChange={(v) => set("wish_title", v)} />
          <Text label="Wish subtitle" value={s.wish_subtitle} onChange={(v) => set("wish_subtitle", v)} />
          <Text label="Wish placeholder" value={s.wish_placeholder} onChange={(v) => set("wish_placeholder", v)} />
          <Text label="Wish button text" value={s.wish_button_text} onChange={(v) => set("wish_button_text", v)} />
        </div>
      </Section>

      <Section title="Footer">
        <Text label="Footer text" value={s.footer_text} onChange={(v) => set("footer_text", v)} />
        <Text label="Signature" value={s.footer_signature} onChange={(v) => set("footer_signature", v)} />
      </Section>

      <Section title="AI Reply">
        <Text label="Tone / personality" value={s.ai_tone} onChange={(v) => set("ai_tone", v)} />
        <div>
          <label className="mb-1 block text-xs text-white/50">
            Max reply length ({s.ai_max_words} words)
          </label>
          <input
            type="range"
            min={20}
            max={80}
            step={5}
            value={s.ai_max_words}
            onChange={(e) => set("ai_max_words", parseInt(e.target.value))}
            className="w-full accent-accent-purple"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-white/50">
            Custom instruction — the AI reads this first, before every reply
          </label>
          <textarea
            className={field}
            rows={5}
            placeholder="e.g. Always mention how grateful I am, keep it heartfelt, and sign off as Aniket."
            value={s.ai_custom_instruction}
            onChange={(e) => set("ai_custom_instruction", e.target.value)}
          />
          <p className="mt-1 text-[11px] text-white/30">
            Takes top priority over tone. Leave empty to use the default persona.
          </p>
        </div>
      </Section>

      <Section title="Effects">
        <Toggle label="Confetti" checked={s.enable_confetti} onChange={(v) => set("enable_confetti", v)} />
        <Toggle label="Particles" checked={s.enable_particles} onChange={(v) => set("enable_particles", v)} />
        <Toggle label="Background glow" checked={s.enable_background_glow} onChange={(v) => set("enable_background_glow", v)} />
      </Section>

      <Section title="Social links">
        <div className="grid grid-cols-2 gap-3">
          {(["instagram", "twitter", "linkedin", "github", "website"] as const).map((k) => (
            <Text
              key={k}
              label={k.charAt(0).toUpperCase() + k.slice(1)}
              value={s.social_links?.[k] ?? ""}
              onChange={(v) => setSocial(k, v)}
            />
          ))}
        </div>
      </Section>

      <div className="sticky bottom-4 flex justify-end">
        <Button loading={saving} onClick={save} magnetic>
          <Save className="h-4 w-4" /> Save settings
        </Button>
      </div>
    </div>
  );
}
