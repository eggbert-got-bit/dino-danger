// Generates Layout A mockups (4 teams, 2 teams, 6 teams) via headless Edge
// plus 6x zoom crops of the logo's dino head, egg, and full logo.
// node docs/notes/title-mockups/render.js
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const { png, hex } = require("../../../tools/pixel/ui_fossil.js");
const logo = require("../../../tools/pixel/ui_logo.js");

const ROOT = path.resolve(__dirname, "../../..").replace(/\\/g, "/");
const OUT = __dirname.replace(/\\/g, "/");
const EDGE = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";

const BG_URL = `file:///${ROOT}/assets/ui/bg/bg_sheet.png`;
const LOGO_URL = `file:///${ROOT}/assets/ui/title/logo.png`;
const FONT_URL = `file:///${ROOT}/assets/fonts/Jersey10-Regular.ttf`;

const STONE_TEX = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' shape-rendering='crispEdges'%3E%3Crect width='24' height='24' fill='%23d6c08a'/%3E%3Crect x='3' y='3' width='3' height='3' fill='%23e6d4a4'/%3E%3Crect x='15' y='6' width='3' height='3' fill='%23c0a870'/%3E%3Crect x='9' y='15' width='3' height='3' fill='%23c0a870'/%3E%3Crect x='18' y='18' width='3' height='3' fill='%23e6d4a4'/%3E%3C/svg%3E")`;
const CLAY_TEX = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' shape-rendering='crispEdges'%3E%3Crect width='24' height='24' fill='%23cc8e5e'/%3E%3Crect x='3' y='6' width='3' height='3' fill='%23dca274'/%3E%3Crect x='15' y='15' width='3' height='3' fill='%23b57848'/%3E%3C/svg%3E")`;
const PLAY_ICON = `<svg width="32" height="36" viewBox="0 0 8 9" shape-rendering="crispEdges" style="display:block;"><path d="M0 0h2v1h2v1h2v1h2v3H6v1H4v1H2v1H0z" fill="#17120d"/></svg>`;

const TEAM_DEFAULTS = [
  { name: "T-Rex", cls: "t1" },
  { name: "Raptors", cls: "t2" },
  { name: "Stegos", cls: "t3" },
  { name: "Trikes", cls: "t4" },
  { name: "Pteros", cls: "t5" },
  { name: "Ankylos", cls: "t6" },
];

function buildHtmlA(teamCount) {
  const isSix = teamCount === 6;
  const cols = teamCount === 2 ? 2 : isSix ? 3 : teamCount;
  const colW = teamCount === 2 ? 290 : isSix ? 260 : 232;

  const dots = [2, 3, 4, 5, 6]
    .map((n) => `<div class="step-dot${n === teamCount ? " active" : ""}">${n}</div>`)
    .join("\n      ");

  const slots = TEAM_DEFAULTS.slice(0, teamCount)
    .map(
      (t, i) =>
        `<div class="team-slot${isSix ? " compact" : ""}"><span class="tag"><span class="pip ${t.cls}"></span>TEAM ${i + 1}</span><div class="team-input">${t.name}</div></div>`
    )
    .join("\n    ");

  return `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face {
  font-family: "Jersey10";
  src: url("${FONT_URL}") format("truetype");
}
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body {
  width: 1280px;
  height: 720px;
  overflow: hidden;
  font-family: "Jersey10", monospace;
  -webkit-font-smoothing: none;
  image-rendering: pixelated;
  color: #fff6dc;
}
.screen {
  position: relative;
  width: 1280px;
  height: 720px;
  background: url("${BG_URL}") 0 0 / 61440px 720px no-repeat;
  image-rendering: pixelated;
  overflow: hidden;
}
.screen::after {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(16, 20, 28, 0.12) 0%, rgba(16, 20, 28, 0.26) 100%);
  pointer-events: none;
}
.layer {
  position: relative;
  z-index: 2;
  width: 100%;
  height: 100%;
}
.layout-a {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: ${isSix ? 8 : 12}px;
  padding: ${isSix ? "4px 40px 14px" : "6px 40px 22px"};
}
.logo-a {
  width: ${isSix ? 536 : 630}px;
  height: ${isSix ? 201 : 236}px;
  margin-bottom: ${isSix ? -12 : -10}px;
  filter: drop-shadow(0 8px 0 rgba(23, 18, 13, 0.58));
}
.subtitle-pill {
  display: inline-block;
  background: #241911;
  border: 4px solid #17120d;
  box-shadow: inset 3px 3px 0 #4a3524, inset -3px -3px 0 #140d08, 0 5px 0 #17120d;
  padding: ${isSix ? "3px 22px" : "5px 26px"};
  font-size: ${isSix ? 32 : 36}px;
  color: #ffe27a;
  letter-spacing: 2px;
  text-shadow: 3px 3px 0 #17120d;
}
.count-bar-a {
  display: flex;
  align-items: center;
  gap: 18px;
  background: ${STONE_TEX};
  border: 4px solid #17120d;
  box-shadow: inset 4px 4px 0 #ecdcae, inset -4px -4px 0 #8d7440, 0 5px 0 #17120d;
  padding: ${isSix ? "5px 18px" : "8px 22px"};
}
.label-stone {
  font-size: 36px;
  color: #2b1a0c;
  letter-spacing: 1.5px;
  text-shadow: 0 2px 0 #ecdcae;
}
.step-dots {
  display: inline-flex;
  gap: 8px;
}
.step-dot {
  width: 48px;
  height: ${isSix ? 44 : 50}px;
  border: 4px solid #17120d;
  background: ${CLAY_TEX};
  color: #2b1a0c;
  font-size: 34px;
  line-height: ${isSix ? 36 : 42}px;
  text-align: center;
  box-shadow: inset 3px 3px 0 #e8b890, inset -3px -3px 0 #7a4822, 0 4px 0 #17120d;
}
.step-dot.active {
  background: #ffe27a;
  color: #17120d;
  box-shadow: inset 3px 3px 0 #fff9d6, inset -3px -3px 0 #c9921e, 0 4px 0 #17120d;
  transform: translateY(-2px);
}
.teams-row-a {
  display: grid;
  grid-template-columns: repeat(${cols}, ${colW}px);
  gap: ${isSix ? "8px 14px" : "14px"};
  justify-content: center;
}
.team-slot {
  background: ${STONE_TEX};
  border: 4px solid #17120d;
  box-shadow:
    inset 4px 4px 0 #ecdcae,
    inset -4px -4px 0 #8d7440,
    0 5px 0 #17120d;
  padding: 6px 10px 9px;
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.team-slot.compact {
  padding: 4px 9px 6px;
  gap: 3px;
}
.team-slot .tag {
  font-size: 22px;
  letter-spacing: 1.5px;
  color: #3a2410;
  line-height: 1;
  text-shadow: 0 1px 0 #ecdcae;
  display: flex;
  align-items: center;
  gap: 8px;
}
.pip {
  width: 14px;
  height: 14px;
  border: 3px solid #17120d;
  display: inline-block;
}
.t1 { background: #ef4444 !important; }
.t2 { background: #3b82f6 !important; }
.t3 { background: #22c55e !important; }
.t4 { background: #c084fc !important; }
.t5 { background: #f59e0b !important; }
.t6 { background: #06b6d4 !important; }
.team-input {
  background: #28180b;
  border: 4px solid #17120d;
  box-shadow: inset 3px 3px 0 #160c05, inset -2px -2px 0 #4d3218;
  color: #fff6dc;
  font-size: ${isSix ? 28 : 32}px;
  line-height: 1.1;
  padding: ${isSix ? "4px 10px" : "6px 12px"};
  letter-spacing: 1px;
  text-shadow: 2px 2px 0 #17120d;
}
.bottom-stack-a {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: ${isSix ? 8 : 12}px;
  margin-top: 2px;
}
.bank-row-a {
  display: flex;
  align-items: center;
  gap: 14px;
}
.bank-pill {
  background: #241911;
  border: 4px solid #17120d;
  box-shadow: inset 3px 3px 0 #3f2b1c, 0 4px 0 #17120d;
  padding: ${isSix ? "6px 18px" : "9px 20px"};
  font-size: 32px;
  color: #ecdcae;
  letter-spacing: 1px;
  text-shadow: 2px 2px 0 #17120d;
}
.btn-load {
  background: ${CLAY_TEX};
  border: 4px solid #17120d;
  box-shadow: inset 4px 4px 0 #e8b890, inset -4px -4px 0 #7a4822, 0 5px 0 #17120d;
  color: #17120d;
  font-size: 32px;
  padding: ${isSix ? "7px 20px" : "10px 24px"};
  letter-spacing: 1px;
  text-shadow: 0 2px 0 #f2cfa8;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.btn-start {
  position: relative;
  min-width: 360px;
  height: 90px;
  background: linear-gradient(180deg, #b8f242 0%, #92d824 55%, #78be18 100%);
  border: 5px solid #17120d;
  box-shadow:
    inset 0 6px 0 #eaffad,
    inset 0 -7px 0 #4f850e,
    inset 5px 0 0 #d0fa70,
    inset -5px 0 0 #5b9612,
    0 8px 0 #17120d,
    0 12px 0 rgba(23, 18, 13, 0.48);
  color: #17120d;
  font-size: 60px;
  letter-spacing: 6px;
  text-shadow: 0 3px 0 #eaffad;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
}
</style></head><body>
<div class="screen"><div class="layer layout-a">
  <img class="logo-a" src="${LOGO_URL}" alt="DINO DANGER">
  <div class="subtitle-pill">DINO ISLAND REVIEW GAME</div>

  <div class="count-bar-a">
    <span class="label-stone">TEAMS</span>
    <div class="step-dots">
      ${dots}
    </div>
  </div>

  <div class="teams-row-a">
    ${slots}
  </div>

  <div class="bottom-stack-a">
    <div class="bank-row-a">
      <div class="bank-pill">Bank: 40 questions</div>
      <div class="btn-load">LOAD BANK...</div>
    </div>
    <div class="btn-start">${PLAY_ICON} START</div>
  </div>
</div></div>
</body></html>`;
}

// Render 6x nearest-neighbor zoom crops directly from ui_logo.js grids
function writeCropStrip(outFile, frameIndices, x0, y0, cw, ch, scale = 6) {
  const gap = 4;
  const totalW = (cw * frameIndices.length + gap * (frameIndices.length - 1)) * scale;
  const totalH = ch * scale;
  const buf = Buffer.alloc(totalW * totalH * 4);
  const bg = hex("#182230");
  for (let i = 0; i < totalW * totalH; i++) {
    buf[i * 4] = bg[0]; buf[i * 4 + 1] = bg[1]; buf[i * 4 + 2] = bg[2]; buf[i * 4 + 3] = 255;
  }
  frameIndices.forEach((fi, idx) => {
    const g = logo.renderFrame(fi);
    const ox = idx * (cw + gap);
    for (let y = 0; y < ch; y++) {
      const sy = y0 + y;
      for (let x = 0; x < cw; x++) {
        const sx = x0 + x;
        if (sy < 0 || sy >= logo.H || sx < 0 || sx >= logo.W) continue;
        const c = logo.PAL[g[sy][sx]];
        if (!c) continue;
        const v = hex(c);
        for (let dy = 0; dy < scale; dy++) {
          for (let dx = 0; dx < scale; dx++) {
            const o = ((y * scale + dy) * totalW + ((ox + x) * scale + dx)) * 4;
            buf[o] = v[0]; buf[o + 1] = v[1]; buf[o + 2] = v[2]; buf[o + 3] = 255;
          }
        }
      }
    }
  });
  fs.writeFileSync(outFile, png(totalW, totalH, buf));
}

const variants = [
  { name: "title_A", teams: 4 },
  { name: "title_A_2teams", teams: 2 },
  { name: "title_A_6teams", teams: 6 },
];

for (const v of variants) {
  const htmlPath = `${OUT}/${v.name}.html`;
  const pngPath = `${OUT}/${v.name}.png`;
  fs.writeFileSync(htmlPath, buildHtmlA(v.teams), "utf8");
  execFileSync(EDGE, [
    "--headless=new",
    "--disable-gpu",
    "--hide-scrollbars",
    "--window-size=1280,720",
    `--screenshot=${pngPath}`,
    `file:///${htmlPath}`,
  ], { stdio: "ignore" });
  console.log("rendered", pngPath);
}

// 6x zoom crops: dino head (frames 0, 15, 24), egg (frames 0, 18, 26), full logo (4x)
writeCropStrip(`${OUT}/zoom_dino.png`, [0, 15, 24], 28, 0, 48, 34, 6);
writeCropStrip(`${OUT}/zoom_egg.png`, [0, 18, 26], 152, 0, 46, 36, 6);
writeCropStrip(`${OUT}/zoom_logo.png`, [0], 0, 0, logo.W, logo.H, 4);
console.log("rendered zoom crops");
