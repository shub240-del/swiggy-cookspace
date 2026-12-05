import { writeFileSync, mkdirSync } from 'node:fs';

mkdirSync('public/images', { recursive: true });

const dishes = [
  { f: 'dish-chicken-curry-rice', bg: ['#2A1206', '#5A2409'], gravy: '#C2500F', accent: '#F0A63C', rice: '#FBF3E4', garnish: '#2F7A43' },
  { f: 'dish-kala-mutton', bg: ['#140B06', '#3A1A0C'], gravy: '#4A2412', accent: '#8E4A1E', rice: '#F6EEDD', garnish: '#2E6B3C' },
  { f: 'dish-dalma', bg: ['#1E1703', '#4A3A08'], gravy: '#D9A520', accent: '#F0C94B', rice: '#FBF4E2', garnish: '#357A3F' },
  { f: 'dish-chole-jeera-rice', bg: ['#1C1205', '#4A2C0B'], gravy: '#8A5A22', accent: '#C08A3E', rice: '#FAF2E1', garnish: '#2F7540' },
  { f: 'dish-sambar-rice', bg: ['#2A1004', '#55230A'], gravy: '#C9561B', accent: '#EE9A3A', rice: '#FCF5E7', garnish: '#2D7238' },
  { f: 'dish-poha', bg: ['#231A04', '#4F3B08'], gravy: '#E8C65A', accent: '#F6DE92', rice: '#FFF8E2', garnish: '#30773C' },
];

const seeded = (s) => { let x = s; return () => (x = (x * 1103515245 + 12345) % 2147483648) / 2147483648; };

function dishSvg(d, i) {
  const rnd = seeded(i * 97 + 13);
  const blobs = Array.from({ length: 14 }, () => {
    const a = rnd() * Math.PI * 2;
    const r = 40 + rnd() * 105;
    return `<circle cx="${(300 + Math.cos(a) * r).toFixed(1)}" cy="${(300 + Math.sin(a) * r * 0.62).toFixed(1)}" r="${(10 + rnd() * 26).toFixed(1)}" fill="${rnd() > 0.55 ? d.accent : d.gravy}" opacity="${(0.55 + rnd() * 0.4).toFixed(2)}"/>`;
  }).join('');
  const seeds = Array.from({ length: 26 }, () => {
    const a = rnd() * Math.PI * 2;
    const r = 30 + rnd() * 120;
    return `<circle cx="${(300 + Math.cos(a) * r).toFixed(1)}" cy="${(300 + Math.sin(a) * r * 0.62).toFixed(1)}" r="${(1.5 + rnd() * 3).toFixed(1)}" fill="#FFF3E0" opacity="${(0.25 + rnd() * 0.4).toFixed(2)}"/>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="600" height="600" role="img" aria-label="Illustrated plate">
<defs>
<radialGradient id="bg${i}" cx="50%" cy="38%" r="72%"><stop offset="0" stop-color="${d.bg[1]}"/><stop offset="1" stop-color="${d.bg[0]}"/></radialGradient>
<radialGradient id="plate${i}" cx="46%" cy="40%" r="62%"><stop offset="0" stop-color="#FFFDF8"/><stop offset="0.72" stop-color="#F2E4D2"/><stop offset="1" stop-color="#D8C4AC"/></radialGradient>
<radialGradient id="gravy${i}" cx="48%" cy="42%" r="60%"><stop offset="0" stop-color="${d.accent}"/><stop offset="1" stop-color="${d.gravy}"/></radialGradient>
<filter id="soft${i}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="9"/></filter>
</defs>
<rect width="600" height="600" fill="url(#bg${i})"/>
<ellipse cx="300" cy="330" rx="250" ry="160" fill="#000" opacity="0.35" filter="url(#soft${i})"/>
<ellipse cx="300" cy="305" rx="238" ry="150" fill="url(#plate${i})"/>
<ellipse cx="300" cy="305" rx="196" ry="120" fill="#EAD9C2" opacity="0.55"/>
<ellipse cx="300" cy="303" rx="172" ry="104" fill="url(#gravy${i})"/>
<g>${blobs}</g>
<ellipse cx="196" cy="296" rx="68" ry="42" fill="${d.rice}" opacity="0.95"/>
<ellipse cx="196" cy="290" rx="54" ry="32" fill="#FFFDF6" opacity="0.8"/>
<g>${seeds}</g>
<path d="M258 196c16-26-12-42 4-66" stroke="#FFF" stroke-opacity="0.3" stroke-width="7" fill="none" stroke-linecap="round"/>
<path d="M312 186c18-30-14-46 2-72" stroke="#FFF" stroke-opacity="0.22" stroke-width="7" fill="none" stroke-linecap="round"/>
<path d="M366 198c15-24-11-40 4-62" stroke="#FFF" stroke-opacity="0.16" stroke-width="7" fill="none" stroke-linecap="round"/>
<ellipse cx="392" cy="268" rx="26" ry="16" fill="${d.garnish}" opacity="0.85"/>
<ellipse cx="374" cy="286" rx="16" ry="10" fill="${d.garnish}" opacity="0.7"/>
</svg>`;
}

dishes.forEach((d, i) => writeFileSync(`public/images/${d.f}.svg`, dishSvg(d, i)));

const kitchens = [
  { f: 'kitchen-hostel-lane', wall: '#F3E3CF', unit: '#C9703A', burners: 1 },
  { f: 'kitchen-chaithanya', wall: '#EFE0D4', unit: '#B8541F', burners: 3 },
  { f: 'kitchen-greenleaf', wall: '#E4EFE6', unit: '#2F7A54', burners: 2 },
  { f: 'kitchen-saffron', wall: '#F6E7D2', unit: '#8A4A12', burners: 4 },
  { f: 'kitchen-krishi', wall: '#EDE7D6', unit: '#7A6A33', burners: 2 },
  { f: 'kitchen-vidya', wall: '#E8EDF4', unit: '#3A5A86', burners: 2 },
];

function kitchenSvg(k, i) {
  const hobs = Array.from({ length: k.burners }, (_, n) => {
    const x = 150 + n * (300 / Math.max(1, k.burners));
    return `<circle cx="${x}" cy="300" r="26" fill="#2A2420" opacity="0.85"/><circle cx="${x}" cy="300" r="15" fill="#FC8019" opacity="0.5"/>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400" width="600" height="400" role="img" aria-label="Illustrated kitchen">
<defs><linearGradient id="kw${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${k.wall}"/><stop offset="1" stop-color="#E2D2BE"/></linearGradient></defs>
<rect width="600" height="400" fill="url(#kw${i})"/>
<rect x="0" y="236" width="600" height="164" fill="${k.unit}" opacity="0.92"/>
<rect x="0" y="236" width="600" height="14" fill="#2A2420" opacity="0.25"/>
<rect x="40" y="60" width="150" height="104" rx="8" fill="#FFF" opacity="0.45"/>
<rect x="210" y="76" width="92" height="72" rx="6" fill="#FFF" opacity="0.3"/>
<rect x="430" y="52" width="126" height="120" rx="10" fill="#2A2420" opacity="0.14"/>
<g>${hobs}</g>
<rect x="56" y="268" width="62" height="18" rx="6" fill="#FFF" opacity="0.5"/>
<rect x="470" y="262" width="80" height="30" rx="8" fill="#FFF" opacity="0.4"/>
<path d="M120 236h360" stroke="#FFF" stroke-opacity="0.25" stroke-width="3"/>
</svg>`;
}

kitchens.forEach((k, i) => writeFileSync(`public/images/${k.f}.svg`, kitchenSvg(k, i)));

writeFileSync('public/images/README.txt', 'All images in this folder are original SVG illustrations generated by scripts/generate-images.mjs.\nThey are not photographs and are not attributed to any dish, venue, brand or photographer.\n');
console.log('images written');
