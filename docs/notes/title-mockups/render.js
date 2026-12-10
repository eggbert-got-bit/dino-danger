// Generates title_A.html, title_B.html, title_C.html and renders 1280x720 PNGs via headless Edge.
// node docs/notes/title-mockups/render.js
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const ROOT = path.resolve(__dirname, "../../..").replace(/\\/g, "/");
const OUT = __dirname.replace(/\\/g, "/");
const EDGE = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";

const BG_URL = `file:///${ROOT}/assets/ui/bg/bg_sheet.png`;
const LOGO_URL = `file:///${ROOT}/assets/ui/title/logo.png`;
const FONT_URL = `file:///${ROOT}/assets/fonts/Jersey10-Regular.ttf`;

// Crisp pixel-art stone speckle SVG data URI (no smoothing, matches ui_fossil.js sand stone)
const STONE_TEX = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' shape-rendering='crispEdges'%3E%3Crect width='24' height='24' fill='%23d6c08a'/%3E%3Crect x='3' y='3' width='3' height='3' fill='%23e6d4a4'/%3E%3Crect x='15' y='6' width='3' height='3' fill='%23c0a870'/%3E%3Crect x='9' y='15' width='3' height='3' fill='%23c0a870'/%3E%3Crect x='18' y='18' width='3' height='3' fill='%23e6d4a4'/%3E%3C/svg%3E")`;
const CLAY_TEX = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' shape-rendering='crispEdges'%3E%3Crect width='24' height='24' fill='%23cc8e5e'/%3E%3Crect x='3' y='6' width='3' height='3' fill='%23dca274'/%3E%3Crect x='15' y='15' width='3' height='3' fill='%23b57848'/%3E%3C/svg%3E")`;
// Crisp pixel-art play arrow (no antialiasing)
const PLAY_ICON = `<svg width="32" height="36" viewBox="0 0 8 9" shape-rendering="crispEdges" style="display:block;"><path d="M0 0h2v1h2v1h2v1h2v3H6v1H4v1H2v1H0z" fill="#17120d"/></svg>`;

const BASE_CSS = `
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
/* Carved sandstone tablet with stone grain + chiseled bevel */
.slab {
  position: relative;
  background: ${STONE_TEX};
  border: 5px solid #17120d;
  box-shadow:
    inset 5px 5px 0 #ecdcae,
    inset -5px -5px 0 #8d7440,
    0 7px 0 #17120d,
    0 12px 0 rgba(23, 18, 13, 0.48);
}
/* Corner stone rivets */
.rivet {
  position: absolute;
  width: 12px;
  height: 12px;
  background: #8d7440;
  border: 3px solid #17120d;
  box-shadow: inset 2px 2px 0 #ecdcae;
}
.rivet.tl { top: 10px; left: 10px; }
.rivet.tr { top: 10px; right: 10px; }
.rivet.bl { bottom: 10px; left: 10px; }
.rivet.br { bottom: 10px; right: 10px; }

.well {
  background: #b89e66;
  border: 4px solid #6e5a34;
  box-shadow: inset 4px 4px 0 #8d7440, inset -3px -3px 0 #e6d4a4;
  padding: 12px;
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
.team-input {
  background: #28180b;
  border: 4px solid #17120d;
  box-shadow: inset 3px 3px 0 #160c05, inset -2px -2px 0 #4d3218;
  color: #fff6dc;
  font-size: 32px;
  line-height: 1.1;
  padding: 6px 12px;
  letter-spacing: 1px;
  text-shadow: 2px 2px 0 #17120d;
}
.subtitle-pill {
  display: inline-block;
  background: #241911;
  border: 4px solid #17120d;
  box-shadow: inset 3px 3px 0 #4a3524, inset -3px -3px 0 #140d08, 0 5px 0 #17120d;
  padding: 5px 26px;
  font-size: 36px;
  color: #ffe27a;
  letter-spacing: 2px;
  text-shadow: 3px 3px 0 #17120d;
}
.label-stone {
  font-size: 36px;
  color: #2b1a0c;
  letter-spacing: 1.5px;
  text-shadow: 0 2px 0 #ecdcae;
}
/* Teams 2..6 stepper */
.stepper {
  display: inline-flex;
  align-items: center;
  gap: 10px;
}
.step-btn {
  width: 54px;
  height: 54px;
  background: ${CLAY_TEX};
  border: 4px solid #17120d;
  box-shadow: inset 4px 4px 0 #e8b890, inset -4px -4px 0 #7a4822, 0 4px 0 #17120d;
  color: #17120d;
  font-size: 40px;
  line-height: 44px;
  text-align: center;
}
.step-val {
  min-width: 72px;
  height: 54px;
  background: #28180b;
  border: 4px solid #17120d;
  box-shadow: inset 3px 3px 0 #160c05, inset -2px -2px 0 #4d3218;
  color: #ffe27a;
  font-size: 40px;
  line-height: 46px;
  text-align: center;
  text-shadow: 2px 2px 0 #17120d;
}
.step-dots {
  display: inline-flex;
  gap: 8px;
}
.step-dot {
  width: 48px;
  height: 50px;
  border: 4px solid #17120d;
  background: ${CLAY_TEX};
  color: #2b1a0c;
  font-size: 34px;
  line-height: 42px;
  text-align: center;
  box-shadow: inset 3px 3px 0 #e8b890, inset -3px -3px 0 #7a4822, 0 4px 0 #17120d;
}
.step-dot.active {
  background: #ffe27a;
  color: #17120d;
  box-shadow: inset 3px 3px 0 #fff9d6, inset -3px -3px 0 #c9921e, 0 4px 0 #17120d;
  transform: translateY(-2px);
}
/* Load button (clay slab) */
.btn-load {
  background: ${CLAY_TEX};
  border: 4px solid #17120d;
  box-shadow: inset 4px 4px 0 #e8b890, inset -4px -4px 0 #7a4822, 0 5px 0 #17120d;
  color: #17120d;
  font-size: 32px;
  padding: 10px 24px;
  letter-spacing: 1px;
  text-shadow: 0 2px 0 #f2cfa8;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
/* Big START button (jungle-lime carved slab with top tooth-lip highlight, >= 320x90) */
.btn-start {
  position: relative;
  min-width: 340px;
  height: 92px;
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
.bank-pill {
  background: #241911;
  border: 4px solid #17120d;
  box-shadow: inset 3px 3px 0 #3f2b1c, 0 4px 0 #17120d;
  padding: 9px 20px;
  font-size: 32px;
  color: #ecdcae;
  letter-spacing: 1px;
  text-shadow: 2px 2px 0 #17120d;
}
`;

// Variant A: Centred stack over the full animated island background
const HTML_A = `<!doctype html><html><head><meta charset="utf-8"><style>
${BASE_CSS}
.layout-a {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 6px 40px 22px;
}
.logo-a {
  width: 630px;
  height: 236px;
  margin-bottom: -10px;
  filter: drop-shadow(0 8px 0 rgba(23, 18, 13, 0.58));
}
.teams-row-a {
  display: grid;
  grid-template-columns: repeat(4, 232px);
  gap: 14px;
}
.count-bar-a {
  display: flex;
  align-items: center;
  gap: 18px;
  background: ${STONE_TEX};
  border: 4px solid #17120d;
  box-shadow: inset 4px 4px 0 #ecdcae, inset -4px -4px 0 #8d7440, 0 5px 0 #17120d;
  padding: 8px 22px;
}
.bottom-stack-a {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  margin-top: 2px;
}
.bank-row-a {
  display: flex;
  align-items: center;
  gap: 14px;
}
</style></head><body>
<div class="screen"><div class="layer layout-a">
  <img class="logo-a" src="${LOGO_URL}" alt="DINO DANGER">
  <div class="subtitle-pill">DINO ISLAND REVIEW GAME</div>

  <div class="count-bar-a">
    <span class="label-stone">TEAMS</span>
    <div class="step-dots">
      <div class="step-dot">2</div>
      <div class="step-dot">3</div>
      <div class="step-dot active">4</div>
      <div class="step-dot">5</div>
      <div class="step-dot">6</div>
    </div>
  </div>

  <div class="teams-row-a">
    <div class="team-slot"><span class="tag"><span class="pip t1"></span>TEAM 1</span><div class="team-input">T-Rex</div></div>
    <div class="team-slot"><span class="tag"><span class="pip t2"></span>TEAM 2</span><div class="team-input">Raptors</div></div>
    <div class="team-slot"><span class="tag"><span class="pip t3"></span>TEAM 3</span><div class="team-input">Stegos</div></div>
    <div class="team-slot"><span class="tag"><span class="pip t4"></span>TEAM 4</span><div class="team-input">Trikes</div></div>
  </div>

  <div class="bottom-stack-a">
    <div class="bank-row-a">
      <div class="bank-pill">Bank: 40 questions</div>
      <div class="btn-load">LOAD BANK...</div>
    </div>
    <div class="btn-start" style="min-width:360px;height:90px;">${PLAY_ICON} START</div>
  </div>
</div></div>
</body></html>`;

// Variant B: Logo top with a wide carved stone tablet panel holding the form
const HTML_B = `<!doctype html><html><head><meta charset="utf-8"><style>
${BASE_CSS}
.layout-b {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  padding-top: 6px;
}
.logo-b {
  width: 576px;
  height: 216px;
  position: relative;
  z-index: 4;
  margin-bottom: -22px;
  filter: drop-shadow(0 8px 0 rgba(23, 18, 13, 0.58));
}
.tablet-b {
  width: 940px;
  padding: 30px 42px 24px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  position: relative;
  z-index: 3;
}
.tablet-top-b {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 4px solid #8d7440;
  padding-bottom: 10px;
}
.sub-b {
  font-size: 36px;
  color: #3a2410;
  letter-spacing: 2px;
  text-shadow: 0 2px 0 #ecdcae;
}
.teams-grid-b {
  width: 100%;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px 18px;
}
.team-row-b {
  display: flex;
  align-items: center;
  gap: 12px;
  background: ${STONE_TEX};
  border: 4px solid #17120d;
  box-shadow: inset 3px 3px 0 #ecdcae, inset -3px -3px 0 #8a7240;
  padding: 7px 10px;
}
.team-badge {
  width: 44px;
  height: 44px;
  background: #3a2410;
  border: 3px solid #17120d;
  color: #ffe27a;
  font-size: 32px;
  line-height: 38px;
  text-align: center;
  flex-shrink: 0;
}
.team-row-b .team-input {
  flex: 1;
  font-size: 32px;
  padding: 6px 14px;
}
.footer-b {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-top: 2px;
}
.bank-group-b {
  display: flex;
  align-items: center;
  gap: 12px;
}
</style></head><body>
<div class="screen"><div class="layer layout-b">
  <img class="logo-b" src="${LOGO_URL}" alt="DINO DANGER">
  <div class="slab tablet-b">
    <div class="rivet tl"></div><div class="rivet tr"></div>
    <div class="rivet bl"></div><div class="rivet br"></div>
    <div class="tablet-top-b">
      <div class="sub-b">DINO ISLAND REVIEW GAME</div>
      <div style="display:flex;align-items:center;gap:14px;">
        <span class="label-stone">TEAMS</span>
        <div class="stepper">
          <div class="step-btn">-</div>
          <div class="step-val">4</div>
          <div class="step-btn">+</div>
        </div>
      </div>
    </div>

    <div class="well" style="width:100%;">
      <div class="teams-grid-b">
        <div class="team-row-b"><div class="team-badge t1" style="color:#fff6dc;text-shadow:2px 2px 0 #17120d;">1</div><div class="team-input">T-Rex</div></div>
        <div class="team-row-b"><div class="team-badge t2" style="color:#fff6dc;text-shadow:2px 2px 0 #17120d;">2</div><div class="team-input">Raptors</div></div>
        <div class="team-row-b"><div class="team-badge t3" style="color:#17120d;">3</div><div class="team-input">Stegos</div></div>
        <div class="team-row-b"><div class="team-badge t4" style="color:#17120d;">4</div><div class="team-input">Trikes</div></div>
      </div>
    </div>

    <div class="footer-b">
      <div class="bank-group-b">
        <div class="bank-pill">Bank: 40 questions</div>
        <div class="btn-load">LOAD BANK...</div>
      </div>
      <div class="btn-start" style="min-width:340px;height:92px;">${PLAY_ICON} START</div>
    </div>
  </div>
</div></div>
</body></html>`;

// Variant C: Logo left + chunky pixel dino mascot, form right on a tall stone tablet
const HTML_C = `<!doctype html><html><head><meta charset="utf-8"><style>
${BASE_CSS}
.layout-c {
  display: grid;
  grid-template-columns: 520px 1fr;
  gap: 30px;
  padding: 24px 44px;
  align-items: center;
}
.left-c {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  height: 100%;
  padding: 18px 0 6px;
}
.logo-c {
  width: 504px;
  height: 189px;
  filter: drop-shadow(0 8px 0 rgba(23, 18, 13, 0.58));
}
.mascot-wrap {
  position: relative;
  width: 340px;
  height: 330px;
  display: flex;
  align-items: flex-end;
  justify-content: center;
}
.mascot-shadow {
  position: absolute;
  bottom: 10px;
  width: 220px;
  height: 28px;
  background: rgba(15, 10, 6, 0.55);
  border-radius: 50%;
}
.mascot-canvas {
  position: relative;
  z-index: 2;
  width: 320px;
  height: 320px;
  image-rendering: pixelated;
}
.tablet-c {
  padding: 24px 30px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.tablet-head-c {
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 4px solid #8d7440;
  padding-bottom: 10px;
}
.teams-stack-c {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.team-line-c {
  display: flex;
  align-items: center;
  gap: 12px;
}
.team-num-c {
  width: 48px;
  height: 48px;
  background: #3a2410;
  border: 4px solid #17120d;
  color: #ffe27a;
  font-size: 32px;
  line-height: 40px;
  text-align: center;
  flex-shrink: 0;
}
.team-line-c .team-input {
  flex: 1;
  font-size: 32px;
  padding: 6px 14px;
}
.bank-row-c {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
</style></head><body>
<div class="screen"><div class="layer layout-c">
  <div class="left-c">
    <div style="display:flex;flex-direction:column;align-items:center;gap:12px;">
      <img class="logo-c" src="${LOGO_URL}" alt="DINO DANGER">
      <div class="subtitle-pill">DINO ISLAND REVIEW GAME</div>
    </div>
    <div class="mascot-wrap">
      <div class="mascot-shadow"></div>
      <canvas id="mascot" class="mascot-canvas" width="64" height="64"></canvas>
    </div>
  </div>

  <div class="slab tablet-c">
    <div class="rivet tl"></div><div class="rivet tr"></div>
    <div class="rivet bl"></div><div class="rivet br"></div>
    <div class="tablet-head-c">
      <span class="label-stone" style="font-size:38px;">TEAMS (2-6)</span>
      <div class="stepper">
        <div class="step-btn">-</div>
        <div class="step-val">4</div>
        <div class="step-btn">+</div>
      </div>
    </div>

    <div class="well">
      <div class="teams-stack-c">
        <div class="team-line-c"><div class="team-num-c t1" style="color:#fff6dc;text-shadow:2px 2px 0 #17120d;">1</div><div class="team-input">T-Rex</div></div>
        <div class="team-line-c"><div class="team-num-c t2" style="color:#fff6dc;text-shadow:2px 2px 0 #17120d;">2</div><div class="team-input">Raptors</div></div>
        <div class="team-line-c"><div class="team-num-c t3" style="color:#17120d;">3</div><div class="team-input">Stegos</div></div>
        <div class="team-line-c"><div class="team-num-c t4" style="color:#17120d;">4</div><div class="team-input">Trikes</div></div>
      </div>
    </div>

    <div class="bank-row-c">
      <div class="bank-pill" style="flex:1;text-align:center;">Bank: 40 questions</div>
      <div class="btn-load">LOAD BANK</div>
    </div>

    <div class="btn-start" style="width:100%;height:94px;">${PLAY_ICON} START</div>
  </div>
</div></div>
<script>
// Procedural pixel-art friendly T-Rex mascot (64x64 art px, crisp nearest-neighbor)
(function() {
  const c = document.getElementById("mascot"), ctx = c.getContext("2d");
  const W = 64, H = 64;
  const g = Array.from({ length: H }, () => Array(W).fill(null));
  const px = (x, y, col) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && x < W && y >= 0 && y < H) g[y][x] = col; };
  const ell = (cx, cy, rx, ry, fn) => {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) px(x, y, fn(nx, ny));
      }
  };
  const green = (nx, ny) => { const l = -(nx * 0.45 + ny * 0.55); return l > 0.45 ? "#b8f0c8" : l > 0.05 ? "#6dc48a" : l > -0.35 ? "#3a8454" : "#1d4f30"; };
  const belly = (nx, ny) => ny > 0.35 ? "#c4b58e" : "#efe5c8";
  // Tail
  for (let i = 0; i < 18; i++) {
    const t = i / 17;
    ell(22 - i * 0.9, 44 + Math.sin(t * 1.4) * 4, 6 - t * 4.5, 5 - t * 3.8, green);
  }
  // Back leg
  ell(26, 52, 5, 7, () => "#1d4f30");
  // Body
  ell(31, 41, 13, 14, green);
  // Belly patch
  ell(36, 43, 7, 10, belly);
  // Front leg + claws
  ell(34, 53, 5.5, 7, green);
  for (let i = 0; i < 3; i++) { px(37 + i * 2, 59, "#fffdf2"); px(37 + i * 2, 58, "#efe5c8"); }
  // Tiny arm
  ell(43, 39, 4.5, 2.5, green);
  px(47, 39, "#fffdf2"); px(47, 40, "#fffdf2");
  // Neck + Big T-Rex Head
  ell(34, 28, 7, 8, green);
  ell(40, 20, 12, 9, green);
  ell(47, 19, 9, 6, green);
  // Grinning mouth + teeth
  for (let x = 40; x <= 55; x++) { px(x, 23, "#11301d"); px(x, 24, "#11301d"); }
  for (let i = 0; i < 4; i++) { px(42 + i * 3, 23, "#fffdf2"); px(43 + i * 3, 23, "#efe5c8"); px(42 + i * 3, 24, "#fffdf2"); }
  ell(46, 26, 8, 2.5, green);
  // Eye + nostril
  px(52, 16, "#11301d");
  for (let dy = -2; dy <= 1; dy++) for (let dx = -1; dx <= 2; dx++) px(41 + dx, 17 + dy, "#ffbb22");
  px(41, 16, "#fff7a0"); px(42, 17, "#17120d"); px(42, 18, "#17120d");
  // Orange dorsal spikes down back
  const spikes = [[32, 11], [28, 15], [25, 20], [22, 26], [19, 33], [16, 40]];
  for (const [sx, sy] of spikes) {
    px(sx, sy, "#ffab2e"); px(sx - 1, sy + 1, "#e85d1a"); px(sx, sy + 1, "#ffab2e"); px(sx + 1, sy + 1, "#e85d1a");
  }
  // Dark outline
  const out = g.map((r) => r.slice());
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (g[y][x]) continue;
    for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      if (g[y+dy] && g[y+dy][x+dx]) { out[y][x] = "#17120d"; break; }
    }
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (out[y][x]) { ctx.fillStyle = out[y][x]; ctx.fillRect(x, y, 1, 1); }
  }
})();
</script>
</body></html>`;

const variants = [
  { name: "title_A", html: HTML_A },
  { name: "title_B", html: HTML_B },
  { name: "title_C", html: HTML_C },
];

for (const v of variants) {
  const htmlPath = `${OUT}/${v.name}.html`;
  const pngPath = `${OUT}/${v.name}.png`;
  fs.writeFileSync(htmlPath, v.html, "utf8");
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
