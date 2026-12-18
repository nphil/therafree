/** Geometry of the Theragun mini (2nd gen) front elevation, in the coordinates of the 1200 x 1200 reference photo it was traced from.
 *  The silhouette paths are cubic fits to the photo's outline (`dev/compare.html` measures how close they are); everything else is drawn by hand on top.
 *  Both halves are symmetric about x = `AXIS`. */

export const AXIS = 595.5;

/** The body: a rounded top with a flat edge, side flanks that run into a rounded apex. */
export const BODY_PATH =
  "M595.5 202L444.3 202C325.4 202 219.7 307.9 219.7 418.5C219.7 508.4 240 555.4 328.4 632.7L414.7 708.3C443 733.1 497.1 801.2 573.9 801.2L617.1 801.2C694.2 801.2 748.2 733.1 776.6 708.3L862.9 632.7C951.2 555.4 971.3 508.4 971.3 418.5C971.3 307.9 865.9 202 747 202Z";

/** The dampener ball: a gently convex shoulder over a rounded belly, all smooth curves. */
export const HEAD_PATH =
  "M508 851L683 851C696 869 710 891 723.5 918C723.5 982 671 1040 617 1040L574 1040C520 1040 467.5 982 467.5 918C481 891 495 869 508 851Z";

/** The narrow dark collar ring under the shaft. */
export const COLLAR_PATH = "M536 836H656Q668 836 668 844Q668 852 656 852H536Q524 852 524 844Q524 836 536 836Z";

/** The small flange that the shaft rises from. */
export const FLANGE_PATH = "M572 818H618C626 826 640 833 654 838H537C551 833 564 826 572 818Z";

/** The front face is the body outline pulled in by `rim` px (the chin facet); the wordmark area (left blank) is centred on `mark`. */
export const FACE = { rim: 66, mark: { x: AXIS, y: 432 } };

/** The raised pill on the face. */
export const PANEL = { x: 288, y: 278, width: 615, height: 302, radius: 150 };

/** Where the body ends and the shaft shows: the shaft is two rods. */
export const SHAFT = { x: 572, y: 790, width: 45, height: 50 };

/** The outline the comparison page measures: body and head parts, and the shaft rectangle between them. */
export const SILHOUETTE_PATHS = [BODY_PATH, FLANGE_PATH, COLLAR_PATH, HEAD_PATH];

/** The viewBox that frames the gun with room for the glow and the head's travel. */
export const VIEW_BOX = { x: 196, y: 186, width: 800, height: 870 };
