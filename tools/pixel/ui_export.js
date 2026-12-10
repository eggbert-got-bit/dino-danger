// Single entry point to export the fossil UI kit into assets/ui/.
// Usage: node tools/pixel/ui_export.js [outDir]
const fs = require("fs");
const path = require("path");
const { STONE, write: writeTile } = require("./ui_fossil.js");
const { footprint } = require("./ui_footprint.js");
const { dig } = require("./ui_dig.js");
const { pngSheet: digSheet } = require("./ui_dig_anim.js");
const { sheet: digPickSheet } = require("./ui_dig_pick.js");
const { panel9, write: writePanel } = require("./ui_slabpanel.js");

const out = process.argv[2] || "assets/ui";
fs.mkdirSync(out, { recursive: true });

// 1. Footprint letter tiles (33x33 art px @ 3x = 99x99)
for (const st of Object.keys(STONE)) {
  writeTile(out, `footprint_${st}`, footprint(st, 5, false));
}
writeTile(out, "footprint_hot", footprint("sand", 5, true));

// 2. Used-letter dig tile (33x33 art px @ 3x = 99x99) + idle sheet (32 frames @ 1x = 1056x33)
writeTile(out, "dig", dig());
digSheet(path.join(out, "dig_sheet.png"));

// 3. Pickaxe break transition sheet (37 frames of 65x65 @ 1x = 2405x65, iron head design A)
digPickSheet(path.join(out, "dig_pick_sheet.png"));

// 4. 9-slice friendly slab panels (written @ 3x, speckle-free stretchable centres)
writePanel(out, "slab_header", panel9(24, 28, "sand", false, [6, 6, 12, 16]));
writePanel(out, "slab_team", panel9(24, 32, "sand", false, [6, 12, 12, 14]));
writePanel(out, "slab_team_hot", panel9(24, 32, "sand", true, [6, 12, 12, 14]));
writePanel(out, "slab_btn", panel9(24, 24, "clay", false));
writePanel(out, "slab_btn_hot", panel9(24, 24, "clay", true));

console.log("Exported fossil UI assets to", out);
