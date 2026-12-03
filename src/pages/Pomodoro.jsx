import { useCallback, useEffect, useRef, useState } from "react";

const FOCUS_SECONDS = 25 * 60;
const SHORT_BREAK_SECONDS = 5 * 60;
const CYCLES_PER_SET = 3;

function useBell() {
  const playBell = useCallback((long = false) => {
    try {
      const bell = new Audio("/sounds/bell.mp3");
      bell.volume = long ? 0.35 : 0.25;
      bell.play()?.catch(() => {});
    } catch {
      // Sound is optional; timer transitions should always continue.
    }
  }, []);

  return playBell;
}

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60).toString().padStart(2, "0");
  const remainder = (seconds % 60).toString().padStart(2, "0");
  return `${minutes}:${remainder}`;
}

function TimerControls({ isRunning, onStart, onPause, onReset }) {
  return (
    <div className="flex flex-wrap justify-center gap-3">
      {isRunning ? (
        <button
          type="button"
          onClick={onPause}
          className="rounded-xl bg-amber-500 px-7 py-3 font-semibold text-white transition hover:bg-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2"
        >
          Pause
        </button>
      ) : (
        <button
          type="button"
          onClick={onStart}
          className="rounded-xl bg-blue-600 px-7 py-3 font-semibold text-white transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          Start focus
        </button>
      )}
      <button
        type="button"
        onClick={onReset}
        className="rounded-xl border border-slate-300 px-7 py-3 font-semibold text-slate-700 transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
      >
        Reset
      </button>
    </div>
  );
}

export default function Pomodoro() {
  const playBell = useBell();
  const [mode, setMode] = useState("focus");
  const [cycle, setCycle] = useState(1);
  const [isRunning, setIsRunning] = useState(false);
  const [longBreakMinutes, setLongBreakMinutes] = useState(30);
  const [timeLeft, setTimeLeft] = useState(FOCUS_SECONDS);
  const endTimeRef = useRef(null);
  const lastBellSecondRef = useRef(null);

  const startTimer = useCallback((seconds) => {
    endTimeRef.current = Date.now() + seconds * 1000;
    lastBellSecondRef.current = null;
    setTimeLeft(seconds);
    setIsRunning(true);
  }, []);

  useEffect(() => {
    if (!isRunning) return undefined;

    const interval = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((endTimeRef.current - Date.now()) / 1000));
      setTimeLeft(remaining);

      if ((remaining === 3 || remaining === 2 || remaining === 1) && lastBellSecondRef.current !== remaining) {
        lastBellSecondRef.current = remaining;
        playBell(false);
      }
      if (remaining === 0) {
        window.clearInterval(interval);
        playBell(true);
        if (mode === "focus") {
          if (cycle === CYCLES_PER_SET) {
            setMode("longBreak");
            startTimer(longBreakMinutes * 60);
          } else {
            setMode("shortBreak");
            startTimer(SHORT_BREAK_SECONDS);
          }
        } else if (mode === "shortBreak") {
          setCycle((current) => current + 1);
          setMode("focus");
          startTimer(FOCUS_SECONDS);
        } else {
          setCycle(1);
          setMode("focus");
          startTimer(FOCUS_SECONDS);
        }
      }
    }, 250);

    return () => window.clearInterval(interval);
  }, [cycle, isRunning, longBreakMinutes, mode, playBell, startTimer]);

  const title = mode === "focus" ? "Focus session" : mode === "shortBreak" ? "Short break" : "Long break";
  const description = mode === "focus"
    ? "One thing at a time. You’ve got this."
    : mode === "shortBreak"
      ? "Step away and recharge for a few minutes."
      : "You completed a set. Enjoy a longer rest.";

  function resetTimer() {
    setIsRunning(false);
    setMode("focus");
    setCycle(1);
    setTimeLeft(FOCUS_SECONDS);
    endTimeRef.current = null;
  }

  function adjustLongBreak(delta) {
    const next = Math.max(5, longBreakMinutes + delta);
    const appliedDelta = next - longBreakMinutes;
    setLongBreakMinutes(next);
    if (mode === "longBreak" && isRunning && appliedDelta !== 0) {
      endTimeRef.current += appliedDelta * 60 * 1000;
      setTimeLeft(Math.max(0, Math.ceil((endTimeRef.current - Date.now()) / 1000)));
    }
  }

  return (
    <main className="flex-grow px-4 py-12 sm:py-16">
      <div className="mx-auto max-w-3xl">
        <header className="mb-8 text-center">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-blue-600 dark:text-blue-400">The Habitry · Focus tools</p>
          <h1 className="text-3xl font-bold sm:text-4xl">Pomodoro timer</h1>
          <p className="mx-auto mt-3 max-w-xl text-slate-600 dark:text-slate-300">Work in focused sessions, then take a proper break. Your timer keeps running accurately if the tab is in the background.</p>
        </header>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/60 dark:border-slate-700 dark:bg-slate-800 dark:shadow-black/20 sm:p-10" aria-label="Pomodoro timer">
          <div className="mb-8 flex items-center justify-center gap-2" aria-label={`Focus session ${cycle} of ${CYCLES_PER_SET}`}>
            {Array.from({ length: CYCLES_PER_SET }, (_, index) => (
              <span key={index} className={`h-2.5 w-10 rounded-full transition-colors ${index < cycle ? "bg-blue-600 dark:bg-blue-400" : "bg-slate-200 dark:bg-slate-600"}`} />
            ))}
            <span className="ml-2 text-sm text-slate-500 dark:text-slate-400">Session {cycle} of {CYCLES_PER_SET}</span>
          </div>

          <div className="text-center">
            <p className="text-lg font-semibold text-slate-700 dark:text-slate-200">{title}</p>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{description}</p>
            <p className="my-8 font-mono text-7xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-8xl" role="timer" aria-live="off">{formatTime(timeLeft)}</p>
            <TimerControls
              isRunning={isRunning}
              onStart={() => startTimer(timeLeft)}
              onPause={() => setIsRunning(false)}
              onReset={resetTimer}
            />
          </div>

          <div className="mt-9 border-t border-slate-200 pt-6 text-center dark:border-slate-700">
            <p className="mb-3 text-sm font-medium text-slate-600 dark:text-slate-300">Long break duration</p>
            <div className="flex items-center justify-center gap-4">
              <button type="button" onClick={() => adjustLongBreak(-5)} disabled={longBreakMinutes <= 5} aria-label="Decrease long break by 5 minutes" className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-300 text-lg font-semibold transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-600 dark:hover:bg-slate-700">−</button>
              <span className="min-w-20 font-semibold tabular-nums">{longBreakMinutes} min</span>
              <button type="button" onClick={() => adjustLongBreak(5)} aria-label="Increase long break by 5 minutes" className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-300 text-lg font-semibold transition hover:bg-slate-100 dark:border-slate-600 dark:hover:bg-slate-700">+</button>
            </div>
          </div>
        </section>
        <p className="mt-5 text-center text-xs text-slate-500 dark:text-slate-400">25 minutes focused · 5 minute short breaks · longer break after 3 focus sessions</p>
      </div>
    </main>
  );
}
