export interface FlySource {
  rect: DOMRect;
  imageUrl: string;
}

/**
 * Fly one or more drink thumbnails along a 3-keyframe arc into the nav basket chip.
 */
export function flyDrinksToCart(
  sources: FlySource[],
  basketEl: HTMLElement | null,
  reducedMotion: boolean,
  onEachLand: () => void,
  onComplete: () => void
): void {
  if (reducedMotion || !basketEl || sources.length === 0) {
    for (let i = 0; i < sources.length; i++) onEachLand();
    onComplete();
    return;
  }

  const basketRect = basketEl.getBoundingClientRect();
  const bx = basketRect.left + basketRect.width / 2;
  const by = basketRect.top + basketRect.height / 2;

  let finished = 0;

  sources.forEach((src, index) => {
    const { rect, imageUrl } = src;
    const sx = rect.left + rect.width / 2;
    const sy = rect.top + rect.height / 2;
    const dx = bx - sx;
    const dy = by - sy;

    const clone = document.createElement('img');
    clone.src = imageUrl;
    clone.alt = '';
    clone.style.position = 'fixed';
    clone.style.left = `${rect.left}px`;
    clone.style.top = `${rect.top}px`;
    clone.style.width = `${rect.width}px`;
    clone.style.height = `${rect.height}px`;
    clone.style.objectFit = 'cover';
    clone.style.borderRadius = '10px';
    clone.style.zIndex = '70';
    clone.style.pointerEvents = 'none';
    clone.style.filter = 'drop-shadow(0 10px 14px rgba(0,0,0,0.25))';
    document.body.appendChild(clone);

    const k = Math.min(0.2, 30 / Math.max(1, rect.height));
    const lift = Math.min(160, 0.35 * Math.abs(dy) + 60);

    const anim = clone.animate(
      [
        {
          transform: 'translate3d(0, 0, 0) scale(1) rotate(0deg)',
          opacity: 1,
        },
        {
          offset: 0.45,
          transform: `translate3d(${dx * 0.4}px, ${dy * 0.4 - lift}px, 0) scale(${0.45 + k}) rotate(-10deg)`,
          opacity: 1,
        },
        {
          transform: `translate3d(${dx}px, ${dy}px, 0) scale(${k}) rotate(-18deg)`,
          opacity: 0.15,
        },
      ],
      {
        duration: 900,
        delay: index * 120,
        easing: 'cubic-bezier(0.5, 0, 0.2, 1)',
        fill: 'forwards',
      }
    );

    anim.onfinish = () => {
      clone.remove();
      onEachLand();
      finished += 1;
      if (finished === sources.length) {
        onComplete();
      }
    };
  });
}
