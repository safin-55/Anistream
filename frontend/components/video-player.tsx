'use client';
import { useRef, useState } from 'react';
import type { Playback } from '@/lib/types';
import { clientApi } from '@/lib/api';

export function VideoPlayer({ playback, episodeId, duration, initialPosition, signedIn }: {
  playback: Playback; episodeId: string; duration: number; initialPosition: number; signedIn: boolean;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const lastSaved = useRef(-1);
  const saving = useRef(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const uploadMatch = playback.url.match(/\/uploads\/([^/?]+)\/stream(?:\?|$)/);
  const source = playback.type === 'upload' && uploadMatch ? '/api/backend/uploads/' + encodeURIComponent(uploadMatch[1]) + '/stream': playback.url;

  async function save(force = false) {
    if (!signedIn || !video.current || saving.current) return;
    const seconds = Math.max(0, Math.min(duration, Math.floor(video.current.currentTime)));
    if (!force && Math.abs(seconds - lastSaved.current) < 15) return;
    saving.current = true;
    try {
      await clientApi('/me/progress/' + episodeId, { method: 'PUT', body: JSON.stringify({ lastPositionSeconds: seconds }) });
      lastSaved.current = seconds;
      setNotice('Position saved');
      setError('');
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Unable to save progress.');
    } finally { saving.current = false; }
  }

  return (
    <div className="surface overflow-hidden bg-black">
      {playback.type === 'embed' ?
        <iframe className="aspect-video w-full" title="Authorized episode player" src={source} sandbox="allow-scripts allow-same-origin allow-presentation" allow="fullscreen; encrypted-media; picture-in-picture" allowFullScreen /> :
        <video key={source} ref={video} className="aspect-video w-full bg-black" src={source} controls playsInline preload="metadata"
          onLoadedMetadata={() => {
            const player = video.current;
            if (player && initialPosition > 0 && initialPosition < player.duration) player.currentTime = initialPosition;
          }}
          onTimeUpdate={() => void save()}
          onPause={() => void save(true)}
          onEnded={() => void save(true)}
          onError={() => setError('The playback source could not be loaded.')} />}
      {error && <p role="alert" className="p-3 text-sm text-red-300">{error}</p>}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#101612] p-4 text-sm muted">
        <span>Authorized {playback.type} source</span>
        {signedIn && playback.type !== 'embed' && <button className="ghost-button" type="button" onClick={() => void save(true)}>Save position</button>}
        {signedIn && playback.type === 'embed' && <span>Embedded playback does not report position.</span>}
        <span aria-live="polite">{notice || Math.round(duration / 60) + ' min'}</span>
      </div>
    </div>
  );
}
