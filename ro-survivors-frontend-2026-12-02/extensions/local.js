// Register reviewed, same-site MODs here. See docs/extensions.md.
import { p2p } from "./p2p/index.js";
import { puddingHud } from "./pudding-hud/index.js";
import { puddingAuto } from "./pudding-auto/index.js";
import { puddingRefine } from "./pudding-refine/index.js";
import { puddingGrant } from "./pudding-grant/index.js";

const mods = [p2p, puddingHud, puddingAuto, puddingRefine, puddingGrant];
const query = new URLSearchParams(globalThis.location?.search);
const disabled = new Set(query.getAll("nomod"));
if (query.has("nop2p")) disabled.add("p2p");
export const localExtensions = mods.filter(mod => !disabled.has(mod.id));
