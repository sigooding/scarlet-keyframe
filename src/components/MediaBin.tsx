import { useEffect, useMemo, useRef, useState, type DragEvent } from "react";
import type { BrowserAsset } from "./AssetBrowser";
import { MediaBinStills } from "./MediaBinScene";
import type { SceneFrameLite } from "../core/sceneImages";
import { proxyFor, useVideoCopies } from "../core/videoProxies";

export const ASSET_DRAG_MIME = "application/x-frame24-asset";

export interface DraggedMediaAsset {
  kind: "image" | "video" | "audio";
  ref: string;
  name: string;
}

export function encodeDraggedAsset(
  event: DragEvent<HTMLElement>,
  payload: DraggedMediaAsset,
): void {
  const json = JSON.stringify(payload);
  event.dataTransfer.setData(ASSET_DRAG_MIME, json);
  event.dataTransfer.setData("text/plain", payload.ref);
  event.dataTransfer.effectAllowed = "copy";
}

export function decodeDraggedAsset(
  event: DragEvent<HTMLElement>,
): DraggedMediaAsset | null {
  try {
    const raw = event.dataTransfer.getData(ASSET_DRAG_MIME);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<DraggedMediaAsset>;
    if (
      (parsed.kind === "image" || parsed.kind === "video" || parsed.kind === "audio") &&
      typeof parsed.ref === "string" &&
      parsed.ref
    ) {
      return {
        kind: parsed.kind,
        ref: parsed.ref,
        name: String(parsed.name || parsed.ref),
      };
    }
  } catch {
    // Ignore malformed drag data
  }
  return null;
}

export type MediaBinTab = "image" | "video" | "audio";

export interface MediaBinProps {
  open: boolean;
  onClose: () => void;
  imageAssets: BrowserAsset[];
  videoAssets?: BrowserAsset[];
  audioAssets: BrowserAsset[];
  onApplyImageToSelection?: (ref: string) => void;
  onApplyVideoToSelection?: (ref: string) => void;
  onAddToOverlayAtPlayhead?: (ref: string) => void;
  onInsertAudioAtPlayhead?: (ref: string) => void;
  /** Keyframes (id, scene, number, picture) for the scene view of the Stills tab. */
  frames?: SceneFrameLite[];
  selectedSceneId?: string;
  onSelectFrame?: (frameId: string) => void;
  initialTab?: MediaBinTab;
}

export function MediaBin({
  open,
  onClose,
  imageAssets,
  videoAssets,
  audioAssets,
  onApplyImageToSelection,
  onApplyVideoToSelection,
  onAddToOverlayAtPlayhead,
  onInsertAudioAtPlayhead,
  frames = [],
  selectedSceneId,
  onSelectFrame,
  initialTab = "image",
}: MediaBinProps) {
  useVideoCopies();
  const [tab, setTab] = useState<MediaBinTab>(initialTab);
  const [query, setQuery] = useState("");
  const [videoFolder, setVideoFolder] = useState("All folders");
  const [hover, setHover] = useState<{ item: BrowserAsset; x: number; y: number } | null>(null);

  useEffect(() => {
    setHover(null);
  }, [tab, query, videoFolder]);

  // Keep stills strictly stills when the Videos tab has its own list.
  const onlyStillAssets = useMemo(
    () => (videoAssets ? imageAssets.filter((item) => item.kind !== "video") : imageAssets),
    [imageAssets, videoAssets],
  );
  const allVideoAssets = useMemo(
    () => videoAssets ?? imageAssets.filter((item) => item.kind === "video"),
    [imageAssets, videoAssets],
  );

  const videoFolders = useMemo(
    () => ["All folders", ...new Set(allVideoAssets.map((item) => item.folder || "Project").sort())],
    [allVideoAssets],
  );

  const filteredVideos = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allVideoAssets.filter((item) => {
      if (item.missing) return false;
      if (videoFolder !== "All folders" && (item.folder || "Project") !== videoFolder) return false;
      if (!q) return true;
      return `${item.name} ${item.folder} ${item.ref}`.toLowerCase().includes(q);
    });
  }, [allVideoAssets, query, videoFolder]);

  const filteredAudio = useMemo(() => {
    const q = query.trim().toLowerCase();
    return audioAssets.filter(
      (item) =>
        !item.missing &&
        (!q || `${item.name} ${item.folder} ${item.ref}`.toLowerCase().includes(q)),
    );
  }, [audioAssets, query]);

  if (!open) return null;

  const applyVideo = onApplyVideoToSelection ?? onApplyImageToSelection;

  return (
    <aside className="media-bin-panel" data-testid="media-bin" aria-label="Media bin">
      <div className="media-bin-head">
        <div>
          <span className="eyebrow">PROJECT BIN</span>
          <h3>Media Bin</h3>
        </div>
        <button
          type="button"
          className="small-icon-button"
          onClick={onClose}
          title="Close media bin"
          aria-label="Close media bin"
        >
          ×
        </button>
      </div>

      <div className="media-bin-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "image"}
          className={`media-bin-tab ${tab === "image" ? "is-active" : ""}`}
          data-testid="media-bin-tab-image"
          onClick={() => setTab("image")}
        >
          <span className="media-bin-tab-name">▣ Stills</span><small className="media-bin-tab-count">{onlyStillAssets.length}</small>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "video"}
          className={`media-bin-tab ${tab === "video" ? "is-active" : ""}`}
          data-testid="media-bin-tab-video"
          onClick={() => setTab("video")}
        >
          <span className="media-bin-tab-name">▶ Videos</span><small className="media-bin-tab-count">{allVideoAssets.length}</small>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "audio"}
          className={`media-bin-tab ${tab === "audio" ? "is-active" : ""}`}
          data-testid="media-bin-tab-audio"
          onClick={() => setTab("audio")}
        >
          <span className="media-bin-tab-name">♫ Sounds</span><small className="media-bin-tab-count">{audioAssets.length}</small>
        </button>
      </div>

      <div className="media-bin-search-wrap">
        <input
          type="search"
          className="text-control media-bin-search"
          data-testid="media-bin-search"
          placeholder={
            tab === "image"
              ? "Filter stills…"
              : tab === "video"
                ? "Filter videos…"
                : "Filter sounds…"
          }
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {tab === "video" && videoFolders.length > 2 && (
          <select
            className="text-control media-bin-folder-select"
            data-testid="media-bin-video-folder"
            aria-label="Filter video folder"
            value={videoFolder}
            onChange={(e) => setVideoFolder(e.target.value)}
          >
            {videoFolders.map((folder) => (
              <option key={folder} value={folder}>
                {folder}
              </option>
            ))}
          </select>
        )}
      </div>

      <p className="media-bin-hint">
        {tab === "image"
          ? "Pictures of the selected keyframe's scene: in use, earlier versions, alternatives. Drag onto a shot, gap, or V2 Fill row, or double-click to fill selected."
          : tab === "video"
            ? "Drag a video straight onto a shot, the viewer, or the V2 Fill row (plays in gaps). Double-click to replace the selected shot."
            : "Drag a sound onto Voice, SFX, Music, or Ambience lane."}
      </p>

      {tab === "image" ? (
        <MediaBinStills
          assets={onlyStillAssets}
          frames={frames}
          selectedSceneId={selectedSceneId}
          query={query}
          onApply={onApplyImageToSelection}
          onAddToOverlay={onAddToOverlayAtPlayhead}
          onSelectFrame={onSelectFrame}
          onHover={(item, x, y) => setHover({ item, x, y })}
          onHoverEnd={(item) => setHover((prev) => (prev?.item.id === item.id ? null : prev))}
        />
      ) : tab === "video" ? (
        <MediaBinVideos
          assets={filteredVideos}
          onApply={applyVideo}
          onAddToOverlay={onAddToOverlayAtPlayhead}
          onHover={(item, x, y) => setHover({ item, x, y })}
          onHoverEnd={(item) => setHover((prev) => (prev?.item.id === item.id ? null : prev))}
        />
      ) : (
        <div className="media-bin-list" data-testid="media-bin-list">
          {filteredAudio.map((item) => (
            <div
              key={item.id}
              className="media-bin-item is-audio"
              data-testid={`media-bin-item-${item.name}`}
              data-asset-ref={item.ref}
              draggable
              onDragStart={(e) =>
                encodeDraggedAsset(e, {
                  kind: "audio",
                  ref: item.ref,
                  name: item.name,
                })
              }
              onMouseEnter={(e) => setHover({ item, x: e.clientX, y: e.clientY })}
              onMouseMove={(e) => setHover({ item, x: e.clientX, y: e.clientY })}
              onMouseLeave={() =>
                setHover((prev) => (prev?.item.id === item.id ? null : prev))
              }
              onDoubleClick={() => {
                onInsertAudioAtPlayhead?.(item.ref);
              }}
              title={`${item.name} (${item.folder || "Project"}) — drag onto timeline`}
            >
              <span className="media-bin-audio-badge">♫</span>
              <span className="media-bin-meta">
                <strong>{item.name}</strong>
                <small>{item.folder || item.source}</small>
              </span>
            </div>
          ))}
          {filteredAudio.length === 0 && (
            <div className="media-bin-empty">No matching media items.</div>
          )}
        </div>
      )}

      {/* Hover preview: large roll-over preview for stills & looping muted preview for videos */}
      {hover && tab === "image" && hover.item.src && (
        <div
          className="media-bin-hover-preview"
          data-testid="media-bin-hover-preview"
          aria-hidden="true"
          style={{
            left: Math.max(
              8,
              Math.min(
                hover.x + 18,
                (typeof window !== "undefined" ? window.innerWidth : 1600) - 272,
              ),
            ),
            top: Math.max(
              8,
              Math.min(
                hover.y + 18,
                (typeof window !== "undefined" ? window.innerHeight : 900) - 216,
              ),
            ),
          }}
        >
          <img src={hover.item.src} alt={hover.item.name} />
          <span className="media-bin-hover-preview-name">{hover.item.name}</span>
        </div>
      )}
      {hover && tab === "video" && (hover.item.mediaSrc || hover.item.src) && (
        <div
          className="media-bin-hover-preview is-video"
          data-testid="media-bin-hover-preview-video"
          aria-hidden="true"
          style={{
            left: Math.max(
              8,
              Math.min(
                hover.x + 18,
                (typeof window !== "undefined" ? window.innerWidth : 1600) - 272,
              ),
            ),
            top: Math.max(
              8,
              Math.min(
                hover.y + 18,
                (typeof window !== "undefined" ? window.innerHeight : 900) - 216,
              ),
            ),
          }}
        >
          {hover.item.mediaSrc ? (
            <video
              key={hover.item.ref}
              src={proxyFor(hover.item.mediaSrc)}
              poster={hover.item.src}
              muted
              autoPlay
              loop
              playsInline
            />
          ) : (
            hover.item.src && <img src={hover.item.src} alt={hover.item.name} />
          )}
          <span className="media-bin-hover-preview-name">{hover.item.name}</span>
        </div>
      )}
    </aside>
  );
}

const VID_PAD = 8;
const VID_GAP = 6;
const VID_COLS = 2;
const VID_LABEL_H = 34;

function MediaBinVideos({
  assets,
  onApply,
  onAddToOverlay,
  onHover,
  onHoverEnd,
}: {
  assets: BrowserAsset[];
  onApply?: (ref: string) => void;
  onAddToOverlay?: (ref: string) => void;
  onHover: (item: BrowserAsset, x: number, y: number) => void;
  onHoverEnd: (item: BrowserAsset) => void;
}) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [box, setBox] = useState({ w: 280, h: 420 });

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return undefined;
    const measure = () => setBox({ w: el.clientWidth || 280, h: el.clientHeight || 420 });
    measure();
    if (typeof ResizeObserver === "undefined") return undefined;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const tileW = Math.max(40, (box.w - VID_PAD * 2 - VID_GAP * (VID_COLS - 1)) / VID_COLS);
  const tileH = Math.round((tileW * 9) / 16) + VID_LABEL_H;
  const rowCount = Math.ceil(assets.length / VID_COLS);
  const totalHeight = rowCount * (tileH + VID_GAP) + VID_PAD * 2;
  const firstRow = Math.max(0, Math.floor((scrollTop - 200) / (tileH + VID_GAP)));
  const lastRow = Math.min(rowCount - 1, Math.ceil((scrollTop + box.h + 200) / (tileH + VID_GAP)));

  const visibleRows: Array<{ index: number; top: number; items: BrowserAsset[] }> = [];
  for (let r = firstRow; r <= lastRow; r += 1) {
    visibleRows.push({
      index: r,
      top: VID_PAD + r * (tileH + VID_GAP),
      items: assets.slice(r * VID_COLS, r * VID_COLS + VID_COLS),
    });
  }

  return (
    <div
      ref={scrollRef}
      className="media-bin-list media-bin-virtual"
      data-testid="media-bin-list"
      data-video-count={assets.length}
      onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}
    >
      {assets.length > 0 && (
        <div style={{ position: "relative", height: totalHeight }}>
          {visibleRows.map((row) => (
            <div
              key={row.index}
              className="media-bin-row"
              style={{
                position: "absolute",
                top: row.top,
                left: VID_PAD,
                right: VID_PAD,
                height: tileH,
                display: "grid",
                gridTemplateColumns: `repeat(${VID_COLS}, 1fr)`,
                gap: VID_GAP,
              }}
            >
              {row.items.map((item) => {
                const ext = item.name.split(".").pop()?.toUpperCase() || "VIDEO";
                return (
                  <div
                    key={item.id}
                    className="media-bin-tile is-video"
                    data-testid={`media-bin-video-${item.name}`}
                    data-asset-ref={item.ref}
                    data-kind="video"
                    draggable
                    onDragStart={(e) =>
                      encodeDraggedAsset(e, {
                        kind: "video",
                        ref: item.ref,
                        name: item.name,
                      })
                    }
                    onMouseEnter={(e) => onHover(item, e.clientX, e.clientY)}
                    onMouseMove={(e) => onHover(item, e.clientX, e.clientY)}
                    onMouseLeave={() => onHoverEnd(item)}
                    onDoubleClick={() => onApply?.(item.ref)}
                    title={`${item.name} (${item.folder || "Project"}) — drag onto a shot, viewer, or V2 Fill row`}
                  >
                    <span className="media-bin-tile-thumb is-video-thumb">
                      {item.src ? (
                        <img src={item.src} alt={item.name} loading="lazy" decoding="async" />
                      ) : (
                        <i className="media-bin-video-placeholder">
                          <b>▶</b>
                          <span>VIDEO</span>
                        </i>
                      )}
                      <b className="media-bin-badge is-video">▶ {ext}</b>
                      <span className="media-bin-tile-actions">
                        <button
                          type="button"
                          data-testid="media-bin-video-use"
                          onClick={(e) => {
                            e.stopPropagation();
                            onApply?.(item.ref);
                          }}
                          title="Replace the selected shot with this video"
                        >
                          Use
                        </button>
                        {onAddToOverlay && (
                          <button
                            type="button"
                            data-testid="media-bin-video-add-v2"
                            onClick={(e) => {
                              e.stopPropagation();
                              onAddToOverlay(item.ref);
                            }}
                            title="Add this video to Row 2 (V2 Fill) at the playhead"
                          >
                            + V2
                          </button>
                        )}
                      </span>
                    </span>
                    <span className="media-bin-meta">
                      <strong>{item.name}</strong>
                      <small>{item.folder || item.source}</small>
                    </span>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      )}
      {assets.length === 0 && (
        <div className="media-bin-empty">No matching video clips.</div>
      )}
    </div>
  );
}
