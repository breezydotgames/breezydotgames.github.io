// One call gives a new game saving, analytics, ads, purchases, achievements, sound and vibration.
import { Save } from './save.js';
import { Analytics, Ads, Billing, Achievements } from './services.js';
import { Feel } from './feel.js';

const BASE = { epoch: 0, at: 0, settings: { sound: true, haptics: true, motion: true, analytics: false }, owned: {}, ads: { played: 0, since: 0, last: 0, day: '', today: 0 }, earned: {} };
export function createPlatform({ id, version, defaults, migrations, merge, achievements = [], events = {}, products = {}, providers = {}, adRules, store }) {
  const base = structuredClone(BASE), all = { ...base, ...defaults, settings: { ...base.settings, ...defaults.settings } };
  const save = new Save({ key: 'game.' + id, version, defaults: all, migrations, merge, store });
  const billing = new Billing({ owned: () => save.data.owned, products, provider: providers.billing, onChange: () => save.flush() });
  const p = {
    id, save, billing, get data() { return save.data; },
    analytics: new Analytics({ schema: events, allowed: () => save.data.settings.analytics, provider: providers.analytics }),
    ads: new Ads({ state: () => save.data.ads, adFree: () => billing.has('remove_ads'), provider: providers.ads, rules: adRules }),
    achievements: new Achievements({ list: achievements, earned: () => save.data.earned }),
    feel: new Feel(() => save.data.settings),
  };
  if (typeof document !== 'undefined') {
    const out = () => { if (document.visibilityState === 'hidden') { save.flush(); p.analytics.flush(); } };
    document.addEventListener('visibilitychange', out); addEventListener('pagehide', () => save.flush());
  }
  return p;
}
