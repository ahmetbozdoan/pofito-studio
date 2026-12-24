import {useRef, useState} from 'react';
import {type App} from '../content';

/**
 * Kartın üstüne fareyle gelince oynayan döngü videosu. Yalnız fareli cihazda ve "hareketi azalt"
 * kapalıyken; video ilk gelişte yüklenir. Dikey video kapağın ortasında telefon boyutunda açılır.
 */
export function useHoverClip(app: App) {
  const ref = useRef<HTMLVideoElement>(null);
  const [on, setOn] = useState(false);
  const can = () => !!app.clip && matchMedia('(hover: hover) and (pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const enter = () => {
    const v = ref.current;
    if (!v || !can()) return;
    if (!v.getAttribute('src')) v.src = `${app.clip!.src}.mp4`;
    v.play().catch(() => {});
  };
  const leave = () => {
    setOn(false);
    const v = ref.current;
    if (v) {
      v.pause();
      v.currentTime = 0;
    }
  };
  const video = app.clip && (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${on ? 'opacity-100' : 'opacity-0'} ${app.clip.tall ? 'bg-ink/45 backdrop-blur-md' : ''}`}>
      <video
        ref={ref}
        muted
        loop
        playsInline
        preload="none"
        onPlaying={() => setOn(true)}
        className={`absolute object-cover ${
          app.clip.tall ? 'top-1/2 left-1/2 aspect-[9/16] h-[90%] -translate-x-1/2 -translate-y-1/2 rounded-[14px] shadow-2xl ring-1 ring-white/20' : 'inset-0 size-full'
        }`}
      />
    </div>
  );
  return {enter, leave, video, on};
}
