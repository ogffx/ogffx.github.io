// Cube à trois axes, à tourner à la souris, au doigt ou avec les flèches du clavier.
const svg = document.getElementById('cube');
const S = 78, L = 2, CX = 300, CY = 200;
const AXES = [
  { nom: 'Demande', v: [1, 0, 0], couleur: 'var(--demande)' },
  { nom: 'Géographie', v: [0, 1, 0], couleur: 'var(--geographie)' },
  { nom: 'Offre', v: [0, 0, 1], couleur: 'var(--offre)' },
];
let angle = 35, hauteur = 24;

function dessiner() {
  const a = angle * Math.PI / 180, e = hauteur * Math.PI / 180;
  const droite = [Math.cos(a), 0, -Math.sin(a)];
  const haut = [-Math.sin(a) * Math.sin(e), Math.cos(e), -Math.cos(a) * Math.sin(e)];
  const oeil = [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)];
  const dot = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
  const pt = p => [CX + S * dot(p, droite), CY - S * dot(p, haut)];
  const xy = p => pt(p).map(n => n.toFixed(1)).join(' ');
  const fois = (v, t) => v.map(n => n * t);

  // Un point est caché si le cube se trouve entre lui et l'œil.
  const cache = p => {
    let t0 = 1e-6, t1 = Infinity;
    for (let i = 0; i < 3; i++) {
      if (Math.abs(oeil[i]) < 1e-9) { if (Math.abs(p[i]) > 1) return false; continue; }
      const x = (-1 - p[i]) / oeil[i], y = (1 - p[i]) / oeil[i];
      t0 = Math.max(t0, Math.min(x, y));
      t1 = Math.min(t1, Math.max(x, y));
    }
    return t1 - t0 > 1e-3;
  };

  let fond = '', faces = '', dessus = '', noms = '';
  for (let i = 0; i < 3; i++) for (const s of [-1, 1]) {
    const n = [0, 0, 0]; n[i] = s;
    const coins = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, w]) => {
      const p = [...n]; p[(i + 1) % 3] = u; p[(i + 2) % 3] = w; return xy(p);
    });
    const face = `<path d="M${coins.join('L')}Z" stroke="var(--discret)"`;
    if (dot(n, oeil) > 0) faces += `${face} fill="var(--discret)" fill-opacity=".1"/>`;
    else fond += `${face} stroke-opacity=".35" fill="none"/>`;
  }
  AXES.forEach(({ nom, v, couleur }, i) => {
    for (const s of [1, -1]) {
      let k = 1;
      while (k < L && cache(fois(v, s * (k + 0.01)))) k += 0.02;
      const trait = `stroke="${couleur}" stroke-width="2.5"`;
      const pointe = `marker-end="url(#pointe${i})"`;
      const toutCache = k >= L - 0.15;
      fond += `<path d="M${CX} ${CY}L${xy(fois(v, s * (toutCache ? L : k)))}" ${trait} stroke-dasharray="5 5" ${toutCache ? pointe : ''}/>`;
      if (!toutCache) dessus += `<path d="M${xy(fois(v, s * k))}L${xy(fois(v, s * L))}" ${trait} ${pointe}/>`;
      const [x, y] = pt(fois(v, s));
      const rond = `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.5" ${trait}`;
      if (dot(fois(v, s), oeil) > 0) dessus += `${rond} fill="${couleur}"/>`;
      else fond += `${rond} fill="var(--fond)"/>`;
    }
    const [x, y] = pt(fois(v, L));
    const dx = x - CX, dy = y - CY, d = Math.hypot(dx, dy) || 1;
    const ancre = dx / d > 0.35 ? 'start' : dx / d < -0.35 ? 'end' : 'middle';
    noms += `<text x="${(x + 14 * dx / d).toFixed(1)}" y="${(y + 18 * (d < 2 ? -1 : dy / d) + 6).toFixed(1)}" text-anchor="${ancre}">${nom}</text>`;
  });
  const pointes = AXES.map(({ couleur }, i) =>
    `<marker id="pointe${i}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="${couleur}"/></marker>`).join('');
  svg.innerHTML = `<defs>${pointes}</defs><g fill="none">${fond}${faces}${dessus}</g>${noms}`;
}

function tourner(dx, dy) {
  angle = (angle - dx) % 360;
  hauteur = Math.max(-80, Math.min(80, hauteur + dy));
  dessiner();
}

let prise = null;
svg.addEventListener('pointerdown', ev => {
  prise = [ev.clientX, ev.clientY];
  svg.setPointerCapture(ev.pointerId);
  svg.classList.add('prise');
});
svg.addEventListener('pointermove', ev => {
  if (!prise) return;
  tourner((ev.clientX - prise[0]) * 0.5, (ev.clientY - prise[1]) * 0.5);
  prise = [ev.clientX, ev.clientY];
});
for (const fin of ['pointerup', 'pointercancel']) svg.addEventListener(fin, () => {
  prise = null;
  svg.classList.remove('prise');
});
svg.addEventListener('keydown', ev => {
  const pas = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] }[ev.key];
  if (!pas) return;
  ev.preventDefault();
  tourner(...pas);
});
dessiner();
