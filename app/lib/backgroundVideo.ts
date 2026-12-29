export type BackgroundPlaybackState = 'loading' | 'playing' | 'fallback';

/** Track real playback progress, including autoplay that predates hydration. */
export function attachBackgroundVideo(
  video: HTMLVideoElement,
  onState: (state: BackgroundPlaybackState) => void,
) {
  let disposed = false;
  let active = false;
  let state: BackgroundPlaybackState = 'loading';
  let timer: ReturnType<typeof setInterval> | undefined;
  let lastTime = video.currentTime;
  let lastProgress = Date.now();
  let lastAttempt = -Infinity;
  let recoveries = 0;
  const update = (next: BackgroundPlaybackState) => {
    if (disposed || state === next) return;
    state = next;
    onState(next);
  };
  const play = () => {
    if (disposed || !active || Date.now() - lastAttempt < 700) return;
    lastAttempt = Date.now();
    video.muted = true;
    void video.play().catch((error: DOMException) => {
      if (!disposed && active && error.name !== 'AbortError') update('fallback');
    });
  };
  const checkProgress = () => {
    if (disposed || !active) return;
    const now = Date.now();
    if (Math.abs(video.currentTime - lastTime) > .001) {
      lastTime = video.currentTime;
      lastProgress = now;
      recoveries = 0;
      update('playing');
      return;
    }
    const stalledFor = now - lastProgress;
    // paused=false also occurs while waiting for media; it is not proof of motion.
    if (stalledFor >= 1200) update('fallback');
    if (video.paused) play();
    else if (stalledFor >= 2500 && video.readyState >= 2 && recoveries < 2 && now - lastAttempt >= 2000) {
      // Abort a stuck play promise without re-downloading a slow connection.
      recoveries++;
      video.pause();
      play();
    }
  };
  const failed = () => update('fallback');
  video.addEventListener('loadeddata', play);
  video.addEventListener('canplay', play);
  video.addEventListener('timeupdate', checkProgress);
  video.addEventListener('playing', checkProgress);
  video.addEventListener('error', failed);
  return {
    setActive(next: boolean) {
      if (disposed || active === next) return;
      active = next;
      if (timer !== undefined) clearInterval(timer);
      timer = undefined;
      if (active) {
        lastProgress = Date.now();
        timer = setInterval(checkProgress, 250);
        // This detects a video that was already playing before listeners attached.
        checkProgress();
        play();
      } else video.pause();
    },
    retry: play,
    dispose() {
      disposed = true;
      if (timer !== undefined) clearInterval(timer);
      video.removeEventListener('loadeddata', play);
      video.removeEventListener('canplay', play);
      video.removeEventListener('timeupdate', checkProgress);
      video.removeEventListener('playing', checkProgress);
      video.removeEventListener('error', failed);
      video.pause();
    },
  };
}
