// One home for every number the browser and the server must agree on.
export const MAX_TITLE = 140;
export const MAX_BODY = 40_000;
export const MAX_PHOTOS = 20;
export const MAX_ALT = 160;
export const MAX_CAPTION = 200;
export const MAX_COMMENT = 2000;
export const MAX_NAME = 50;
export const MAX_BIO = 240;
export const MAX_SEARCH = 100;
export const MIN_PASSWORD = 8;
/** What the browser may pick. It is shrunk before it is sent. */
export const MAX_PICKED_BYTES = 20 * 1024 * 1024;
/** What the server accepts. */
export const MAX_PHOTO_BYTES = 1024 * 1024;

/** Below this many words a story is a short read, and is set larger. */
export const SHORT = 60;
