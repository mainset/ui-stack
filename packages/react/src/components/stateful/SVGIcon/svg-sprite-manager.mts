// Central manager for the Dynamic Runtime SVG Sprite

const SPRITE_CONTAINER_ID = 'ms-svg-sprite';
const SVG_NS = 'http://www.w3.org/2000/svg';
const VIEW_BOX_RE = /viewBox="([^"]+)"/;
const SVG_CONTENT_RE = /<svg[^>]*>([\s\S]*?)<\/svg>/i;
const injectedIconIds = new Set<string>();

/**
 * Fast string hashing function to generate a deterministic ID from the SVG content.
 * e.g., transforms "<svg>...</svg>" -> "ms-icon-241512"
 */
const hashString = (str: string) => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    // eslint-disable-next-line no-bitwise -- `| 0` keeps the hash a 32-bit integer
    hash = (Math.imul(31, hash) + str.charCodeAt(i)) | 0;
  }

  return `ms-icon--${Math.abs(hash)}`;
};

/**
 * The `<defs>` of the sprite, an invisible `<svg>` at the end of the body (created by the first
 * icon, hidden from layout and screen readers).
 */
const getSpriteDefs = (): SVGDefsElement => {
  const existing = document
    .getElementById(SPRITE_CONTAINER_ID)
    ?.querySelector('defs');
  if (existing) return existing;

  const sprite = document.createElementNS(SVG_NS, 'svg');
  sprite.id = SPRITE_CONTAINER_ID;
  sprite.setAttribute('aria-hidden', 'true');
  sprite.style.display = 'none';

  const defs = document.createElementNS(SVG_NS, 'defs');
  sprite.append(defs);
  document.body.append(sprite);

  return defs;
};

/**
 * Parses a raw SVG string, extracts its viewBox, its inner content,
 * generates a deterministic ID, and injects it into the global Sprite.
 * Returns the generated ID so the <use> tag can reference it.
 */
const injectToSprite = (rawSvgString: string): string => {
  // Generate deterministic ID based on the exact SVG content
  const iconId = hashString(rawSvgString);

  if (typeof document === 'undefined' || injectedIconIds.has(iconId)) {
    return iconId;
  }

  // 1. Extract viewBox (default to 0 0 24 24 if missing)
  const viewBox = VIEW_BOX_RE.exec(rawSvgString)?.[1] ?? '0 0 24 24';

  // 2. Extract inner content (everything inside the <svg>...</svg> tags)
  // This automatically ignores <?xml ...?> declarations and <svg> wrapper attributes.
  const innerContent = SVG_CONTENT_RE.exec(rawSvgString)?.[1] ?? rawSvgString;

  // Create a <symbol> element for this specific icon shape
  const symbol = document.createElementNS(SVG_NS, 'symbol');
  symbol.setAttribute('id', iconId);
  symbol.setAttribute('viewBox', viewBox);

  // Inject the raw paths (e.g. <path d="..." />, <circle ... />) into the symbol
  symbol.innerHTML = innerContent;

  getSpriteDefs().appendChild(symbol);
  injectedIconIds.add(iconId);

  return iconId;
};

export { injectToSprite };
