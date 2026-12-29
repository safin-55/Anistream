'use client';

import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent
} from 'react';

import type { Playback } from '@/lib/types';
import { clientApi } from '@/lib/api';
import { formatTime } from '@/lib/format';
import { toast } from '@/components/toast';

const LOAD_ERROR = 'The playback source could not be loaded.';
const AUTOSAVE_MS = 15_000;
const SKIP_SECONDS = 5;
// The same steps as Chrome's own speed menu.
const SPEEDS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];

const SHORTCUTS = [
  ['Space', 'Play or pause'],
  ['← →', 'Skip 5 seconds'],
  ['< >', 'Change speed'],
  ['M', 'Mute'],
  ['F', 'Full screen'],
  ['P', 'Floating video'],
  ['?', 'Show or hide this list']
];

export function VideoPlayer({
  playback,
  episodeId,
  duration,
  initialPosition,
  signedIn
}: {
  playback: Playback;
  episodeId: string;
  duration: number;
  initialPosition: number;
  signedIn: boolean;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [resumed, setResumed] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [canFloat, setCanFloat] = useState(false);
  const [showKeys, setShowKeys] = useState(false);
  const keysId = useId();
  const lastSave = useRef(0);

  const canSave = signedIn && Boolean(episodeId);

  const source =
    playback.type === 'upload' &&
    playback.url.startsWith('/api/v1/uploads/')
      ? `/api/media/${playback.url.split('/')[4]}`
      : playback.url;

  async function save(video = ref.current) {
    if (!canSave || !video) {
      return;
    }

    lastSave.current = performance.now();

    // The API rejects positions past the episode duration.
    const position = video.ended
      ? duration
      : Math.min(duration, Math.floor(video.currentTime));

    try {
      await clientApi(`/me/progress/${episodeId}`, {
        method: 'PUT',
        body: JSON.stringify({
          lastPositionSeconds: position
        }),
        keepalive: true
      });

      setError('');
      setSaved(true);
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : 'Unable to save your position'
      );
    }
  }

  function resume(video: HTMLVideoElement) {
    if (
      initialPosition > 0 &&
      initialPosition < Math.floor(video.duration)
    ) {
      video.currentTime = initialPosition;
      setResumed(true);
    }
  }

  function startOver() {
    if (ref.current) {
      ref.current.currentTime = 0;
      void ref.current.play();
    }

    setResumed(false);
  }

  function changeSpeed(value: number) {
    // The video's ratechange event then updates the menu.
    if (ref.current) {
      ref.current.playbackRate = value;
    }
  }

  function stepSpeed(step: number) {
    // Read from the video, so quick key presses all count.
    const now = ref.current?.playbackRate ?? 1;
    const next = SPEEDS[SPEEDS.indexOf(now) + step];

    if (next) {
      changeSpeed(next);
    }
  }

  async function toggleFloating() {
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else {
        await ref.current?.requestPictureInPicture();
      }
    } catch {
      toast('The floating video could not be opened', 'error');
    }
  }

  function shortcut(event: KeyboardEvent) {
    const video = ref.current;

    if (
      !video ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      event.target instanceof HTMLSelectElement ||
      // Space presses the focused button instead.
      (event.key === ' ' &&
        event.target instanceof HTMLButtonElement)
    ) {
      return;
    }

    switch (event.key.toLowerCase()) {
      case ' ':
        if (video.paused) {
          void video.play();
        } else {
          video.pause();
        }
        break;
      case 'arrowleft':
        video.currentTime -= SKIP_SECONDS;
        break;
      case 'arrowright':
        video.currentTime += SKIP_SECONDS;
        break;
      case 'm':
        video.muted = !video.muted;
        break;
      case 'f':
        if (document.fullscreenElement) {
          void document.exitFullscreen();
        } else {
          void video.requestFullscreen();
        }
        break;
      case '<':
        stepSpeed(-1);
        break;
      case '>':
        stepSpeed(1);
        break;
      case 'p':
        if (canFloat) {
          void toggleFloating();
        }
        break;
      case '?':
        setShowKeys((shown) => !shown);
        break;
      default:
        return;
    }

    // Stops the page scrolling and the browser's own video shortcuts.
    event.preventDefault();
  }

  useLayoutEffect(() => {
    const video = ref.current;

    if (!video) {
      return;
    }

    // Not every browser can float a video.
    setCanFloat(Boolean(document.pictureInPictureEnabled));

    // The browser can load or fail before React attaches its handlers.
    if (video.error) {
      setError(LOAD_ERROR);
    } else if (video.readyState >= video.HAVE_METADATA) {
      resume(video);
    }

    // Leaving mid-playback fires no pause event, so save here.
    const leave = () => {
      if (!video.paused) {
        void save(video);
      }
    };

    window.addEventListener('pagehide', leave);

    return () => {
      window.removeEventListener('pagehide', leave);
      leave();
    };
  }, [source, episodeId]);

  return (
    <div
      role="region"
      aria-label="Video player"
      tabIndex={0}
      // Capture runs before Chrome's own video keys, so each key acts once.
      onKeyDownCapture={shortcut}
      className="overflow-hidden rounded-2xl border border-[var(--line)] bg-black focus-visible:border-[var(--lime)]"
    >
      <video
        ref={ref}
        className="aspect-video w-full"
        controls
        playsInline
        preload="metadata"
        src={source}
        onLoadedMetadata={(event) =>
          resume(event.currentTarget)
        }
        onRateChange={(event) =>
          setSpeed(event.currentTarget.playbackRate)
        }
        onPlay={() => {
          lastSave.current = performance.now();
        }}
        onTimeUpdate={(event) => {
          setSaved(false);

          if (
            !event.currentTarget.paused &&
            performance.now() - lastSave.current >= AUTOSAVE_MS
          ) {
            void save();
          }
        }}
        onPause={(event) => {
          // Finishing fires pause and then ended; only save once.
          if (!event.currentTarget.ended) {
            void save();
          }
        }}
        onEnded={() => void save()}
        onError={() => setError(LOAD_ERROR)}
      />

      {error && (
        <p className="p-3 text-sm text-red-300">{error}</p>
      )}

      {resumed && (
        <p className="flex flex-wrap items-center gap-3 bg-[#101612] px-3 pt-3 text-sm">
          Resumed from {formatTime(initialPosition)}
          <button
            className="text-[var(--lime)]"
            onClick={startOver}
          >
            Start over
          </button>
        </p>
      )}

      <div className="muted flex flex-wrap items-center justify-between gap-3 bg-[#101612] p-3 text-xs">
        <span>Authorized {playback.type} source</span>

        <label className="flex items-center gap-2">
          Speed
          <select
            className="rounded-lg border border-[var(--line)] bg-transparent px-2 py-1 text-white"
            value={speed}
            onChange={(event) =>
              changeSpeed(Number(event.target.value))
            }
          >
            {SPEEDS.map((value) => (
              <option key={value} value={value}>
                {value}×
              </option>
            ))}
          </select>
        </label>

        {canFloat && (
          <button
            className="text-[var(--lime)]"
            onClick={() => void toggleFloating()}
          >
            Floating video
          </button>
        )}

        <button
          className="text-[var(--lime)]"
          aria-expanded={showKeys}
          aria-controls={keysId}
          onClick={() => setShowKeys(!showKeys)}
        >
          ? Shortcuts
        </button>

        {canSave && (
          <button
            className="text-[var(--lime)]"
            onClick={() => void save()}
          >
            {saved ? 'Position saved' : 'Save position'}
          </button>
        )}

        {duration > 0 && (
          <span>{formatTime(duration)}</span>
        )}
      </div>

      <dl
        id={keysId}
        hidden={!showKeys}
        className="grid gap-2 border-t border-[var(--line)] bg-[#101612] p-4 text-sm sm:grid-cols-2"
      >
        {SHORTCUTS.map(([keys, action]) => (
          <div key={keys} className="flex gap-3">
            <dt className="w-14 shrink-0 font-bold text-[var(--lime)]">
              {keys}
            </dt>
            <dd>{action}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
