/**
 * The twenty hand-drawn walk frames, bundled with the app.
 *
 * Metro resolves image imports at build time and requires a literal path, so
 * they cannot come from a computed `/art/${theme}-${frame}.png` string the way
 * they do on the web. The files are copied byte-for-byte from
 * `apps/web/public/art/` and a test keeps the two sets identical.
 */
import type { ImageSourcePropType } from "react-native";
import type { Theme } from "@ninetothree/tokens/raising";

import expecting1 from "../assets/art/expecting-1.png";
import expecting2 from "../assets/art/expecting-2.png";
import expecting3 from "../assets/art/expecting-3.png";
import expecting4 from "../assets/art/expecting-4.png";
import family1 from "../assets/art/family-1.png";
import family2 from "../assets/art/family-2.png";
import family3 from "../assets/art/family-3.png";
import family4 from "../assets/art/family-4.png";
import outing1 from "../assets/art/outing-1.png";
import outing2 from "../assets/art/outing-2.png";
import outing3 from "../assets/art/outing-3.png";
import outing4 from "../assets/art/outing-4.png";
import play1 from "../assets/art/play-1.png";
import play2 from "../assets/art/play-2.png";
import play3 from "../assets/art/play-3.png";
import play4 from "../assets/art/play-4.png";
import welcome1 from "../assets/art/welcome-1.png";
import welcome2 from "../assets/art/welcome-2.png";
import welcome3 from "../assets/art/welcome-3.png";
import welcome4 from "../assets/art/welcome-4.png";

/** Metro imports resolve to an asset id; Vitest resolves them to a URL. */
export const imageSource = (asset: unknown): ImageSourcePropType =>
  typeof asset === "number" ? asset : { uri: String(asset) };

export const ART: Record<Theme, readonly ImageSourcePropType[]> = {
  family: [family1, family2, family3, family4].map(imageSource),
  expecting: [expecting1, expecting2, expecting3, expecting4].map(imageSource),
  play: [play1, play2, play3, play4].map(imageSource),
  welcome: [welcome1, welcome2, welcome3, welcome4].map(imageSource),
  outing: [outing1, outing2, outing3, outing4].map(imageSource),
};
