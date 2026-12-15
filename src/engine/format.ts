// The one output format for every short: YouTube Shorts + Instagram Reels, 9:16 vertical.
// Design size is 1080x1920 @ 30 fps; the final render is scaled x4/3 to 1440x2560 (sharper after platform re-encode).
export const FPS = 30;
export const W = 1080;
export const H = 1920;
export const FINAL_SCALE = 1.3333333333333333; // 1440x2560 (1.3333 gives 2559.936 and Remotion rejects it)
export const MAX_SECONDS = 60; // our rule: 30-60 s

/** Areas the platform UI covers on a 1080x1920 frame (YT Shorts + IG Reels, worst case of both).
 *  Keep faces, captions and key action inside SAFE. */
export const SAFE = { top: 220, bottom: 1500, left: 60, right: 940 }; // bottom ~22% = title/caption/music bar, right = like/comment/share
/** caption band: lower-middle, above the platform UI */
export const CAPTION_Y = 1400; // centre line of the caption block
