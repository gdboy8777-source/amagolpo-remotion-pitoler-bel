import { loadFont } from "@remotion/google-fonts/HindSiliguri";

// Bengali-capable font, loaded through Remotion's delayRender → safe for rendering.
export const { fontFamily: FONT } = loadFont("normal", { weights: ["500", "600", "700"], subsets: ["bengali", "latin"] });
