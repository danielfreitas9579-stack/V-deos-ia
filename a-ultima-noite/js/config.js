// Preferências e armazenamento local (tolerante a navegadores que bloqueiam localStorage).
const KP = 'a-ultima-noite/prefs', KS = 'a-ultima-noite/save', KF = 'a-ultima-noite/finais'; const mem = {};
const get = k => { try { return localStorage.getItem(k) ?? mem[k] ?? null; } catch (e) { return mem[k] ?? null; } }; const set = (k, v) => { mem[k] = v; try { localStorage.setItem(k, v); } catch (e) { /* sem armazenamento: vale só nesta sessão */ } }; const del = k => { delete mem[k]; try { localStorage.removeItem(k); } catch (e) { /* idem */ } };
const js = (s, d) => { try { return s ? JSON.parse(s) : d; } catch (e) { return d; } };
export const TOUCH = (navigator.maxTouchPoints > 0 && matchMedia('(pointer: coarse)').matches) || 'ontouchstart' in window && !matchMedia('(pointer: fine)').matches;
export const DEF = { q: 'auto', vol: .9, mus: .8, sfx: 1, voz: 1, leg: 1, sens: 1, inv: 0, bri: 1, fov: 70, vib: 1, bob: 1, dif: 1, fps: 0, mao: 0, flash: 1 };
export const cfg = { ...DEF, ...js(get(KP), {}) }; export const saveCfg = () => set(KP, JSON.stringify(cfg));
export const saves = { load: () => js(get(KS), null), store: s => set(KS, JSON.stringify(s)), clear: () => del(KS), has: () => !!js(get(KS), null) };
export const finais = { list: () => js(get(KF), []), add: id => { const l = finais.list(); if (!l.includes(id)) { l.push(id); set(KF, JSON.stringify(l)); } } };
export const DIF = [
  { n: 'Fácil', dmg: 26, spd: .88, see: .8, bat: .65, gap: 1.35, kit: 60, d: 'Criatura mais lenta, bateria dura mais.' }, { n: 'Normal', dmg: 38, spd: 1, see: 1, bat: 1, gap: 1, kit: 50, d: 'A experiência recomendada.' }, { n: 'Pesadelo', dmg: 58, spd: 1.08, see: 1.25, bat: 1.4, gap: .72, kit: 40, d: 'Ele ouve tudo. Dois golpes e acabou.' } ];
export const dif = () => DIF[cfg.dif] ?? DIF[1];
export function vibrate(p) { if (cfg.vib && navigator.vibrate) try { navigator.vibrate(p); } catch (e) { /* sem suporte */ } }
