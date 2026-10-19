/** Late play promises cannot revive a stopped invitation session. */
export function createInvitationAudioTransport(audio: HTMLAudioElement, volume: number, onBlocked: () => void) {
  let generation = 0;
  let frame: number | undefined;
  let disposed = false;
  const cancelFade = () => {
    if (frame !== undefined) cancelAnimationFrame(frame);
    frame = undefined;
  };
  const stop = (rewind = false) => {
    generation++;
    cancelFade();
    audio.pause();
    if (rewind) audio.currentTime = 0;
  };
  const play = (fadeIn = true) => {
    if (disposed) return;
    const current = ++generation;
    cancelFade();
    // Audible immediately; the source export already has mobile-safe gain.
    const initial = fadeIn ? volume * .4 : volume;
    audio.volume = initial;
    void audio.play().then(() => {
      if (disposed || current !== generation || audio.paused || !fadeIn) return;
      const started = performance.now();
      const fade = (now: number) => {
        if (disposed || current !== generation || audio.paused) return;
        const progress = Math.min(1, (now - started) / 350);
        audio.volume = initial + (volume - initial) * progress;
        frame = progress < 1 ? requestAnimationFrame(fade) : undefined;
      };
      frame = requestAnimationFrame(fade);
    }).catch(error => {
      if (!disposed && current === generation && error?.name !== "AbortError") onBlocked();
    });
  };
  return {play, stop, dispose: () => {disposed = true; stop();}};
}
