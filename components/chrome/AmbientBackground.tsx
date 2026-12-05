/**
 * Slow, warm gradient mesh with film grain, fixed behind every page.
 *
 * Pure CSS: four blurred blobs drift on long keyframe loops (transform and
 * opacity only, so it stays on the compositor), and an inline SVG noise tile
 * adds grain. It pauses when motion is off or the tab is in reduced-motion.
 */
export function AmbientBackground() {
  return (
    <div aria-hidden className="ambient pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="ambient-blob ambient-a" />
      <div className="ambient-blob ambient-b" />
      <div className="ambient-blob ambient-c" />
      <div className="ambient-blob ambient-d" />
      <div className="ambient-grain" />
    </div>
  );
}
