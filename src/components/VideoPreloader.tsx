/**
 * Hidden players that start loading the next film clips while the current shot plays, so a cut to a clip does not
 * wait for the clip to load. The browser keeps what they fetch, and the viewer's own player then starts from it.
 */
export function VideoPreloader({ srcs }: { srcs: readonly string[] }) {
  if (srcs.length === 0) return null;
  return (
    <div
      aria-hidden="true"
      data-testid="video-preloader"
      style={{ position: "fixed", left: -8, top: -8, width: 1, height: 1, overflow: "hidden", opacity: 0, pointerEvents: "none" }}
    >
      {srcs.map((src) => (
        <video key={src} src={src} muted playsInline preload="auto" />
      ))}
    </div>
  );
}
