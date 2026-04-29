export const THEMES = {
  A: { c1: '#56CCF2', c2: '#2DBFAD', bg: '#F0FFFE', border: '#D4F2F0', muted: '#D8F8F7', text: '#0F3635', subtext: '#6ABAB7', shadow: '45,191,173', name: 'A. 스카이 → 아쿠아' },
  B: { c1: '#FF8A80', c2: '#FFB347', bg: '#FFF5F2', border: '#FFE0D4', muted: '#FFE8DC', text: '#3D1A18', subtext: '#C4857A', shadow: '255,138,128', name: 'B. 코랄 → 피치' },
  C: { c1: '#00D2D3', c2: '#55EFC4', bg: '#F0FFF9', border: '#C8F5E8', muted: '#CCFAEF', text: '#0A3028', subtext: '#5BBFAA', shadow: '0,210,211', name: 'C. 아쿠아 → 민트' },
  D: { c1: '#FFCBA4', c2: '#FF8A80', bg: '#FFF6F2', border: '#FFE0D4', muted: '#FFE8DC', text: '#3D1A18', subtext: '#C4857A', shadow: '255,138,128', name: 'D. 피치 → 로즈' },
  E: { c1: '#74D7F7', c2: '#A89BF8', bg: '#F6F3FF', border: '#DDD8FA', muted: '#EAE8FF', text: '#2A2060', subtext: '#8B82CC', shadow: '168,155,248', name: 'E. 스카이 → 라벤더' },
  F: { c1: '#FF9A9E', c2: '#a8edea', bg: '#F5FFFE', border: '#D4F2F0', muted: '#D8F8F7', text: '#1A3635', subtext: '#6ABAB7', shadow: '168,237,234', name: 'F. 로즈 → 아쿠아' },
};

export function applyTheme(key) {
  const t = THEMES[key];
  if (!t) return;
  const r = document.documentElement.style;
  r.setProperty('--c1', t.c1);
  r.setProperty('--c2', t.c2);
  r.setProperty('--bg', t.bg);
  r.setProperty('--border', t.border);
  r.setProperty('--muted', t.muted);
  r.setProperty('--text', t.text);
  r.setProperty('--subtext', t.subtext);
  r.setProperty('--shadow-sm', `0 2px 8px rgba(${t.shadow},0.10)`);
  r.setProperty('--shadow-md', `0 4px 16px rgba(${t.shadow},0.16)`);
  r.setProperty('--shadow-lg', `0 8px 32px rgba(${t.shadow},0.20)`);
}
