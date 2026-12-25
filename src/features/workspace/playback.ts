import { useEffect, useState } from "react";

/**
 * A clock from 0 to `length` seconds that can play, pause and be moved.
 * Another `run` starts it again from the time that was set.
 */
export function usePlayback(
  length: number,
  loop: boolean,
  auto: boolean,
  run = 0,
) {
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(auto);
  useEffect(() => {
    if (!playing) return;
    let request = 0;
    let last: number | undefined;
    let now = time >= length ? 0 : time;
    const draw = (clock: number) => {
      now += (clock - (last ?? clock)) / 1000;
      last = clock;
      if (now >= length && !loop) {
        setTime(length);
        setPlaying(false);
        return;
      }
      now %= length;
      setTime(now);
      request = requestAnimationFrame(draw);
    };
    request = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(request);
    // Playing goes on from the time that was shown when it began.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, loop, length, run]);
  return { time: Math.min(time, length), setTime, playing, setPlaying };
}
