// Deterministic ridgelines keep the same scenery across renders.
let seed = 93;
function random() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
function ridge(points, color, roughness, trees = 0, bottom = 240) {
  let line = "",
    forest = "";
  for (let i = 1; i < points.length; i++) {
    const [x, y] = points[i - 1],
      [end, h] = points[i];
    for (let j = x; j < end; j += 2) {
      const top = y + ((h - y) * (j - x)) / (end - x) - random() * roughness;
      line += j + "," + top.toFixed(1) + " ";
      if (trees && random() > 0.4)
        forest += pine(j, top + 4, trees * (0.2 + random()), color);
    }
  }
  return (
    '<polygon fill="' +
    color +
    '" points="' +
    line +
    "1000," +
    bottom +
    " " +
    points[0][0] +
    "," +
    bottom +
    '"/>' +
    forest
  );
}
function pine(x, y, height, color) {
  return (
    '<use href="#fir" fill="' +
    color +
    '" transform="translate(' +
    x +
    " " +
    y +
    ") scale(" +
    height / 100 +
    ')"/>'
  );
}
// A narrow patch of undergrowth follows the contour of the near bank.
const undergrowth = [16, 22, 18, 26, 23, 19, 25, 20, 28, 21, 24, 17, 20]
  .map((height, i) => {
    const x = 814 + i * 12;
    const y = 238 - Math.max(0, x - 849) * 0.26;
    return `<g transform="translate(${x} ${y}) scale(${height / 26})">
    <g class="sprig">
      <use href="#frond" transform="rotate(${(i % 3) * 8 - 9})"/>
      <use href="#frond" transform="rotate(-38) scale(.8)"/>
      <use href="#frond" transform="rotate(43) scale(.66)"/>
    </g>
  </g>`;
  })
  .join("");

export function animateUndergrowth(hero) {
  const plants = [...hero.querySelectorAll(".sprig")];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let timer;
  function rustle() {
    if (reduced.matches || document.hidden) return;
    const direction = Math.random() < 0.5 ? 1 : -1;
    let delay = 0;
    const path = direction === 1 ? plants : [...plants].reverse();
    for (const plant of path) {
      const bend = direction * (9 + Math.random() * 7);
      plant.animate(
        [
          { transform: "rotate(0deg)" },
          { transform: `rotate(${bend}deg)`, offset: 0.24 },
          { transform: `rotate(${-bend * 0.43}deg)`, offset: 0.52 },
          { transform: `rotate(${bend * 0.16}deg)`, offset: 0.78 },
          { transform: "rotate(0deg)" },
        ].map((frame) => ({ ...frame, easing: "ease-in-out" })),
        { duration: 570 + Math.random() * 190, delay },
      );
      delay += 72 + Math.random() * 65;
    }
    timer = setTimeout(rustle, 16000 + Math.random() * 20000);
  }
  function schedule() {
    clearTimeout(timer);
    for (const plant of plants)
      for (const motion of plant.getAnimations()) motion.cancel();
    if (!reduced.matches && !document.hidden) timer = setTimeout(rustle, 5200);
  }
  reduced.addEventListener("change", schedule);
  document.addEventListener("visibilitychange", schedule);
  schedule();
}

export const art = `<svg viewBox="0 0 1000 240" preserveAspectRatio="none" aria-hidden="true">
<defs>
<linearGradient id="trail"><stop stop-color="#fff"/><stop offset="1" stop-color="#d5ddff" stop-opacity="0"/></linearGradient>
<radialGradient id="sky" cx=".73" cy=".58" r=".61">
<stop stop-color="#ffdbad"/><stop offset=".37" stop-color="#ffcfd4"/><stop offset=".72" stop-color="#d5c9ff"/><stop offset="1" stop-color="#eae6ff"/>
</radialGradient>
<linearGradient id="mist"><stop stop-color="#ece9ff"/><stop offset=".26" stop-color="#ece9ff" stop-opacity=".99"/><stop offset=".59" stop-color="#ebe7ff" stop-opacity="0"/></linearGradient>
<linearGradient id="lake"><stop stop-color="#bdb2f6"/><stop offset=".72" stop-color="#ffcfcd"/><stop offset="1" stop-color="#b099ea"/></linearGradient>
<path id="frond" d="M-1 0L-.7-7Q-6-9-8-15Q-3-14-.6-10L-.5-14Q-5-16-5-21Q-2-20-.4-17Q-1.6-22 0-27Q2-22 .5-16Q2-19 6-20Q5-15 .6-13L.7-9Q3-14 8-13Q6-8 .8-6L1 0Z"/>
<path id="fir" d="M0 -100L-6 -77 -3 -79 -10 -60 -5 -63 -14 -42 -8 -46 -18 -25 -11 -28 -22 -7 -2 -12 -2 0 2 0 2 -12 21 -7 11 -29 17 -25 7 -47 14 -43 5 -64 10 -60 3 -80 6 -77Z"/>
<path id="bird" d="M0 0Q6 0 10 5Q13 -1 21 -3Q14 1 11 8H9Q6 3 0 0" fill="#51478a"/>
</defs>
<path fill="url(#sky)" d="M0 0H1000V240H0Z"/>
<g class="stars" fill="#fff">${Array.from({ length: 110 }, (_, i) => `<circle style="--cycle:${2.4 + (i % 11) * 0.31}s;--phase:-${(i * 1.83) % 6}s" cx="${300 + ((i * 137.23) % 700)}" cy="${(i * i * 31.37) % 140}" r="${(i % 3) * 0.45 + 0.5}" opacity="${0.3 + (i % 6) / 10}"/>`).join("")}</g>
<path class="meteor" fill="url(#trail)" d="M0 0L135 -47 1 3Q-3 3 0 0"/>
<circle class="sun" cx="727" cy="111" r="44" fill="#fff7d9"/>
<g class="clouds" fill="#fff5ec" opacity=".65">
<path d="M402 86q27 -4 37 -4q11 -11 29 -6q20 -19 40 0q25 -2 38 7l45 3Z"/>
<path d="M771 63l29 -4q8 -6 21 -5q20 -19 42 -3q18 -2 29 6l51 6Z"/>
<path d="M571 113l41 -5q21 -15 43 -3l86 8Z"/>
</g>
<use href="#bird" transform="translate(595 62) scale(.8)"/>
<use href="#bird" transform="translate(627 47) scale(.62) rotate(12)"/>
<use href="#bird" transform="translate(646 70) scale(.46)"/>
${ridge(
  [
    [200, 146],
    [390, 112],
    [435, 130],
    [495, 94],
    [540, 119],
    [573, 107],
    [606, 121],
    [622, 116],
    [690, 151],
    [732, 139],
    [750, 144],
    [820, 105],
    [850, 119],
    [1000, 48],
  ],
  "#bfaaea",
  4,
)}
${ridge(
  [
    [210, 112],
    [330, 89],
    [392, 113],
    [442, 107],
    [475, 131],
    [512, 122],
    [565, 144],
    [590, 140],
    [665, 167],
    [720, 162],
    [784, 137],
    [810, 141],
    [882, 89],
    [900, 92],
    [1000, 53],
  ],
  "#9886da",
  4,
)}
${ridge(
  [
    [240, 137],
    [397, 120],
    [484, 151],
    [525, 150],
    [617, 181],
    [742, 181],
    [829, 154],
    [919, 98],
    [1000, 86],
  ],
  "#796ac3",
  2,
  9,
)}
<path d="M350 178H960V240H350Z" fill="url(#lake)"/>
${Array.from({ length: 45 }, () => '<rect x="' + (510 + random() * 330) + '" y="' + (180 + random() * 58) + '" width="' + random() * 70 + '" height="1.3" fill="#fff4e8" opacity=".55"/>').join("")}
${ridge(
  [
    [210, 171],
    [422, 152],
    [495, 172],
    [549, 181],
    [610, 203],
    [661, 216],
    [760, 216],
    [790, 208],
    [866, 178],
    [1000, 130],
  ],
  "#6557b3",
  2,
  9,
  211,
)}

${ridge(
  [
    [250, 177],
    [389, 170],
    [485, 213],
    [536, 218],
    [626, 244],
    [715, 241],
    [860, 190],
    [931, 166],
    [1000, 126],
  ],
  "#493f92",
  3,
  22,
)}
${[28, 50, 33, 81, 59, 94, 46, 74, 122, 89, 145, 98].map((h, i) => pine(785 + i * 19, 237 - i * 6, h, "#483d90")).join("")}
${ridge(
  [
    [750, 248],
    [850, 224],
    [934, 200],
    [1000, 170],
  ],
  "#30296e",
  3,
  22,
)}
${[58, 88, 49, 116, 94, 152].map((h, i) => pine(867 + i * 26, 235 - i * 7, h, "#30296e")).join("")}
<g class="undergrowth" fill="#28235e">
<path d="M785 240 Q820 233 849 235 L880 226 891 225 920 215 936 212 958 205 1000 190 V240Z"/>
${undergrowth}
</g>
<path fill="url(#mist)" d="M0 0H1000V240H0Z"/>
</svg>`;
