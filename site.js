/* BlaBlish, accueil : tunnel de mots, téléphones en 3D, ruban de mots. Sans bibliothèque. */
(() => {
const $ = i => document.getElementById(i), calme = matchMedia('(prefers-reduced-motion:reduce)').matches, borne = (v, a, b) => Math.max(a, Math.min(b, v));
const MOTS = [['Hello', 'Bonjour'], ['Milk', 'Lait'], ['See you soon', 'À bientôt'], ['Friend', 'Ami'], ['Morning', 'Matin'], ['Bus', 'Bus'], ['Moon', 'Lune'], ['Bread', 'Pain'], ['Sunday', 'Dimanche'], ['Uncle', 'Oncle'], ['Please', 'S’il te plaît'], ['Rain', 'Pluie'], ['Kitchen', 'Cuisine'], ['Teacher', 'Professeur'], ['Beach', 'Plage'], ['Thank you', 'Merci'], ['Key', 'Clé'], ['Window', 'Fenêtre'], ['Sister', 'Sœur'], ['Black', 'Noir'], ['Ticket', 'Billet'], ['Tomorrow', 'Demain'], ['Apple', 'Pomme'], ['Shoes', 'Chaussures'], ['Street', 'Rue'], ['Coffee', 'Café'], ['Winter', 'Hiver'], ['Dream', 'Rêve']];

/* ----- vitesse de défilement : elle pousse le tunnel et le ruban ----- */
let y0 = scrollY, elan = 0, px = 0, py = 0, mx = 0, my = 0;
addEventListener('scroll', () => { elan = borne(elan + (scrollY - y0) * .012, -3, 3); y0 = scrollY; }, { passive: true });
addEventListener('pointermove', e => { if (e.pointerType !== 'touch') { px = e.clientX / innerWidth * 2 - 1; py = e.clientY / innerHeight * 2 - 1; } }, { passive: true });

/* ----- le tunnel ----- */
const cv = $('tun'), cx = cv.getContext('2d'), tel = $('tel'), haut = $('haut');
let L = 0, H = 0, D = 1, X = 0, Y = 0, img = [], M = [], C = [], T = null;
const dessine = (t, c) => { const k = document.createElement('canvas'), g = k.getContext('2d'); g.font = '900 88px Outfit,sans-serif'; k.width = Math.ceil(g.measureText(t).width) + 12; k.height = 112; g.font = '900 88px Outfit,sans-serif'; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(t, 6, 58); return k; };
const neuf = (o, z) => { o.m = Math.random() * MOTS.length | 0; o.a = Math.random() * 6.283; o.r = .42 + Math.random() * 1.1; o.z = z; return o; };
function taille() {
  const b = haut.getBoundingClientRect(), t = tel.parentNode.getBoundingClientRect(); D = Math.min(devicePixelRatio || 1, 1.5); L = b.width; H = b.height; cv.width = L * D; cv.height = H * D; X = t.left + t.width / 2; Y = t.top - b.top + (t.height - 70) / 2; const q = $('txt').getBoundingClientRect(); T = [q.left - 30, q.top - b.top - 24, q.right + 20, q.bottom - b.top + 24];
  const n = L < 821 ? 46 : 92; while (M.length < n) M.push(neuf({}, .2 + Math.random() * 1.9)); M.length = n; if (!C.length) for (let i = 0; i < 11; i++) C.push(.22 + i * .18);
}
function tunnel(v) {
  cx.setTransform(D, 0, 0, D, 0, 0); cx.clearRect(0, 0, L, H); const F = Math.min(Math.max(L, 700), H * 1.25) * .46, ox = X + mx * 24, oy = Y + my * 18, ec = 1.2 + Math.min(14, Math.abs(v) * 260);
  // des écrans de téléphone qui viennent vers toi
  cx.lineWidth = 1.5; C.forEach((z, i) => { z -= v; if (z < .2) z += 1.98; if (z > 2.18) z -= 1.98; C[i] = z; const w = F * .5 / z, h = w * 2.1, a = borne((2.18 - z) / .9, 0, 1) * borne((z - .2) / .3, 0, 1) * .62; cx.save(); cx.translate(ox, oy); cx.rotate((.9 - z) * .55 + mx * .08); cx.globalAlpha = a; for (const [c, d] of [['#00e5ff', -ec], ['#ff1f6b', ec]]) { cx.strokeStyle = c; cx.beginPath(); cx.roundRect(-w / 2 + d / z * .6, -h / 2 - d / z * .6, w, h, w * .16); cx.stroke(); } cx.restore(); });
  M.sort((a, b) => b.z - a.z);
  for (const o of M) { o.z -= v * (1.1 - o.r * .2); if (o.z < .16) neuf(o, 2.1); if (o.z > 2.15) neuf(o, .2);
    const S = img[o.m], k = .3 / o.z * (L < 821 ? .7 : .95), w = S[0].width * k, h = S[0].height * k, x = ox + Math.cos(o.a) * o.r * F / o.z - w / 2, y = oy + Math.sin(o.a) * o.r * F / o.z - h / 2;
    if (x > L || y > H || x + w < 0 || y + h < 0) { if (v > 0 && o.z < 1) neuf(o, 2.1); continue; }
    const g = Math.max(T[0] - x - w, x - T[2], T[1] - y - h, y - T[3]), a = borne((2.1 - o.z) / .8, 0, 1) * borne((o.z - .16) / .3, 0, 1) * borne(g / 70, 0, 1), d = ec * .5 / o.z;
    cx.globalAlpha = a * .8; cx.drawImage(S[1], x - d, y + d * .5, w, h); cx.drawImage(S[2], x + d, y - d * .5, w, h); cx.globalAlpha = a; cx.drawImage(S[0], x, y, w, h); }
  cx.globalAlpha = 1;
}

/* ----- le téléphone du haut : il swipe seul, à la souris ou au bouton (au doigt, on laisse défiler la page) ----- */
const bande = $('bande'), dire = $('dire'), dits = ['Milk', 'See you soon', 'A film night', 'Uncle', 'Black']; let n = 0, attente = 0, pousse = 0;
const pose = (d = 0) => { bande.style.transform = `translateY(calc(${-n * 100}% + ${d}px))`; };
const va = s => { n = (n + s + dits.length) % dits.length; pose(); dire.textContent = `Écouter « ${dits[n]} »`; pousse = s > 0 ? 1 : -1; attente = performance.now() + 3000; };
$('suiv').onclick = () => { va(1); attente += 5000; };
if (!('speechSynthesis' in window)) dire.hidden = true;
dire.onclick = () => { attente = performance.now() + 7000; const u = new SpeechSynthesisUtterance(dits[n]); u.lang = 'en-GB'; u.rate = .9; speechSynthesis.cancel(); speechSynthesis.speak(u); };
{ const e = tel.querySelector('.ecr'); let d = null;
  e.onpointerdown = v => { if (v.pointerType !== 'mouse') return; d = v.clientY; e.setPointerCapture(v.pointerId); bande.classList.add('tire'); attente = Infinity; };
  e.onpointermove = v => { if (d !== null) pose(borne(v.clientY - d, n === dits.length - 1 ? -60 : -999, n ? 999 : 60)); };
  const fin = v => { if (d === null) return; const k = v.clientY - d; d = null; bande.classList.remove('tire'); va(k < -40 ? 1 : k > 40 ? n ? -1 : 0 : 0); attente += 3000; }; e.onpointerup = fin; e.onpointercancel = fin; }

/* ----- le ruban : touche un mot, il passe en français ----- */
const R = [['r1', 0, -1], ['r2', 14, 1]].map(([id, d, s]) => { const e = $(id), l = MOTS.slice(d, d + 14); for (let c = 0; c < 4; c++) for (const m of l) { const b = document.createElement('button'); b.type = 'button'; b.textContent = m[0]; b.lang = 'en'; if (c) { b.tabIndex = -1; b.ariaHidden = 'true'; } b.onclick = () => { const f = b.classList.toggle('fr'); b.textContent = m[f ? 1 : 0]; b.lang = f ? 'fr' : 'en'; }; e.append(b); } const o = { e, s, x: 0, w: 0, stop: 0 }; e.onpointerenter = () => o.stop = 1; e.onpointerleave = () => o.stop = 0; e.onfocusin = () => o.stop = 1; e.onfocusout = () => o.stop = 0; return o; });
const mesure = () => R.forEach(o => o.w = o.e.scrollWidth / 4);

/* ----- l'histoire : le téléphone change d'écran et tourne avec le défilement ----- */
const hist = $('jeux'), tel2 = $('tel2'), b2 = $('bande2'), pas = [...hist.querySelectorAll('.pas>div')]; let ou = -1, a2 = -20;
function histoire() {
  const r = hist.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; const cible = innerHeight * (innerWidth < 821 ? .78 : .5); let k = 0, best = 1e9;
  pas.forEach((p, i) => { const q = p.getBoundingClientRect(), d = Math.abs((innerWidth < 821 ? q.top + 60 : q.top + q.height / 2) - cible); if (d < best) { best = d; k = i; } });
  if (k !== ou) { ou = k; b2.style.transform = `translateY(${-k * 100}%)`; pas.forEach((p, i) => p.classList.toggle('la', i === k)); }
  const t = borne((innerHeight - r.top) / (r.height + innerHeight), 0, 1), v = calme ? -10 : Math.sin(t * 9) * 24; a2 += (v - a2) * .12; tel2.style.setProperty('--y', a2.toFixed(2) + 'deg'); tel2.style.setProperty('--x', (calme ? 0 : Math.cos(t * 7) * 6).toFixed(2) + 'deg');
}

/* ----- une bonne réponse : les lettres s'envolent ----- */
window.gerbe = b => { if (calme) return; const r = b.getBoundingClientRect(); [...b.textContent.replace(/ /g, '') + 'yes'].forEach((c, i) => { const s = document.createElement('span'), x = r.left + r.width * Math.random(), y = r.top + 10, a = -Math.PI * (.15 + Math.random() * .7), f = 140 + Math.random() * 200; s.className = 'gerbe'; s.ariaHidden = 'true'; s.textContent = c; s.style.color = ['#fff', '#00e5ff', '#ff6a9b'][i % 3]; document.body.append(s); s.animate([{ transform: `translate(${x}px,${y}px) scale(.4)`, opacity: 1 }, { transform: `translate(${x + Math.cos(a) * f}px,${y + Math.sin(a) * f}px) rotate(${Math.random() * 200 - 100}deg) scale(1.3)`, opacity: 1, offset: .55, easing: 'ease-in' }, { transform: `translate(${x + Math.cos(a) * f * 1.3}px,${y + 160}px) rotate(${Math.random() * 400 - 200}deg)`, opacity: 0 }], { duration: 1300, easing: 'cubic-bezier(.1,.8,.3,1)' }).onfinish = () => s.remove(); }); };

/* ----- une seule boucle, à l'arrêt quand rien n'est visible ----- */
let t0 = 0;
function tour(t) {
  const dt = Math.min(50, t - t0) / 16.7; t0 = t; elan *= Math.pow(.92, dt); pousse *= Math.pow(.93, dt); mx += (px - mx) * .07 * dt; my += (py - my) * .07 * dt;
  if (scrollY < haut.offsetHeight) { tunnel((.0055 + elan * .012 + pousse * .03) * dt); tel.style.setProperty('--y', (-13 + mx * 13).toFixed(2) + 'deg'); tel.style.setProperty('--x', (-my * 9 - borne(elan, -2, 2) * 4 - pousse * 5).toFixed(2) + 'deg'); if (t > attente) { if (attente) va(1); else attente = t + 2400; } }
  for (const o of R) { if (!o.stop) o.x += (1.1 + Math.abs(elan) * 7) * dt * o.s; if (o.w) { o.x = ((o.x % o.w) - o.w) % o.w; } o.e.style.transform = `translateX(${o.x.toFixed(1)}px)`; }
  histoire(); requestAnimationFrame(tour);
}
(document.fonts ? document.fonts.load('900 88px Outfit') : Promise.resolve()).catch(() => {}).then(() => {
  img = MOTS.map(m => ['#fff', '#00b8cc', '#d6175a'].map(c => dessine(m[0], c))); taille(); mesure(); addEventListener('resize', () => { taille(); mesure(); if (calme) tunnel(0); });
  if (calme) { tunnel(0); histoire(); addEventListener('scroll', histoire, { passive: true }); } else requestAnimationFrame(t => { t0 = t; tour(t); });
});
})();
