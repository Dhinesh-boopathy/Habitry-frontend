import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { authFetch } from "../utils/authFetch";

const MAX_TASKS = 15;

const DEFAULT_SUGGESTIONS = [
  "Wake up early",
  "Study / Learn 30 minutes",
  "Avoid unnecessary spending",
  "Exercise or walk",
  "Yoga / Meditation",
  "Go for walking",
  "Read a book",
  "Save money",
  "Plan tomorrow",
  "Reflect for 5 minutes",
];

export default function CreateRoutine() {
  const navigate = useNavigate();

  const [input, setInput] = useState("");
  const [routineName, setRoutineName] = useState("");
  const [tasks, setTasks] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [saving, setSaving] = useState(false);

  const filteredSuggestions = DEFAULT_SUGGESTIONS.filter(
    (item) =>
      item.toLowerCase().includes(input.toLowerCase()) &&
      !tasks.includes(item)
  );

  function addTask(task) {
    if (!task.trim()) return;
    if (tasks.includes(task)) return;
    if (tasks.length >= MAX_TASKS) return;

    setTasks(prev => [...prev, task]);
    setInput("");
    setShowSuggestions(false);
  }

  function handleKeyDown(e) {
    if (e.key === "Enter") {
      e.preventDefault();
      addTask(input);
    }
  }

  function removeTask(index) {
    setTasks(prev => prev.filter((_, i) => i !== index));
  }

  async function saveTemplate({ setAsDefault }) {
    const title = routineName.trim();
    if (!title) {
      alert("Enter a name for this routine before saving.");
      return;
    }
    if (tasks.length === 0) return;

    try {
      setSaving(true);

      await authFetch("/routine/custom", {
        method: "POST",
        body: JSON.stringify({
          title,
          tasks: tasks.map(task => ({
            title: task,
            description: "",
          })),
          setAsDefault,
        }),
      });

      navigate(setAsDefault ? "/routine" : "/saved-templates");
    } catch (err) {
      if (err.message?.includes("Template limit")) {
        alert("You already have 3 templates. Delete one to add another.");
        navigate("/saved-templates");
        return;
      }

      if (err.message?.includes("already exists")) {
        alert("That routine name is already in use. Choose a different name.");
        return;
      }

      alert("Something went wrong. Please try again.");
    }
  }

  return (
    <div
      className="min-h-[calc(100vh-64px)] bg-slate-50 text-slate-800
                 dark:bg-slate-950 dark:text-slate-100"
    >
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="mb-7 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full
                            border border-blue-100 bg-blue-50 px-3 py-1
                            text-xs font-semibold uppercase tracking-wider text-blue-700
                            dark:border-blue-400/20 dark:bg-blue-400/10 dark:text-blue-300">
              <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4">
                <path d="M10 2.5v15M2.5 10h15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
              Build your day
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              Create your routine
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500 dark:text-slate-400">
              Turn the habits you care about into a simple daily plan.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate("/saved-templates")}
              className="inline-flex min-h-10 items-center gap-2 rounded-xl border
                         border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700
                         shadow-sm transition hover:border-blue-200 hover:text-blue-700
                         dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4">
                <path d="M5 4.5h11M5 8.5h11M5 12.5h7M3 4.5h.01M3 8.5h.01M3 12.5h.01" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
              Saved Templates
            </button>

            <button
              onClick={() => navigate(-1)}
              className="inline-flex min-h-10 items-center gap-2 rounded-xl px-3
                         text-sm font-medium text-slate-500 transition hover:bg-white
                         hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800
                         dark:hover:text-white"
            >
              <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4">
                <path d="M12.5 4.5 7 10l5.5 5.5M7.5 10h9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Back
            </button>
          </div>
        </div>

        <div className="mb-5 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
          <label htmlFor="routine-name" className="mb-2 block text-sm font-semibold text-slate-900 dark:text-white">
            Name this routine
          </label>
          <input
            id="routine-name"
            type="text"
            value={routineName}
            onChange={(event) => setRoutineName(event.target.value)}
            maxLength={50}
            placeholder="For example, Morning Routine"
            required
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-500/10 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-blue-500 dark:focus:bg-slate-950"
          />
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Use a unique name so you can tell your saved routines apart.
          </p>
        </div>

        <div
          className="relative z-10 mb-5 rounded-2xl border border-slate-200/80
                     bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6"
        >
          <div className="mb-4 flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl
                            bg-blue-50 text-blue-600 dark:bg-blue-400/10 dark:text-blue-400">
              <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-5 w-5">
                <path d="M10 3v14M3 10h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </div>
            <div>
              <label htmlFor="routine-task-input" className="block text-sm font-semibold text-slate-900 dark:text-white">
                Add a routine task
              </label>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Press Enter to add your own task, or choose a suggestion.
              </p>
            </div>
          </div>

          <div className="relative">
            <input
              id="routine-task-input"
              type="text"
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                setShowSuggestions(true);
              }}
              onFocus={() => setShowSuggestions(true)}
              onKeyDown={handleKeyDown}
              placeholder={
                tasks.length >= MAX_TASKS
                  ? "Task limit reached"
                  : "Type a habit, like ‘Read for 10 minutes’"
              }
              disabled={tasks.length >= MAX_TASKS}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3
                         text-sm text-slate-900 outline-none transition
                         placeholder:text-slate-400 focus:border-blue-400 focus:bg-white
                         focus:ring-4 focus:ring-blue-500/10 disabled:cursor-not-allowed
                         disabled:bg-slate-100 dark:border-slate-700 dark:bg-slate-950
                         dark:text-white dark:focus:border-blue-500 dark:focus:bg-slate-950
                         dark:disabled:bg-slate-800"
            />

            {showSuggestions && filteredSuggestions.length > 0 && tasks.length < MAX_TASKS && (
              <div
                className="absolute left-0 right-0 top-full z-20 mt-2 max-h-56 overflow-y-auto
                           rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl shadow-slate-900/10
                           dark:border-slate-700 dark:bg-slate-800"
              >
                <p className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Suggestions
                </p>
                {filteredSuggestions.map((item) => (
                  <button
                    type="button"
                    key={item}
                    onClick={() => addTask(item)}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left
                               text-sm text-slate-700 transition hover:bg-blue-50 hover:text-blue-700
                               dark:text-slate-200 dark:hover:bg-slate-700 dark:hover:text-blue-300"
                  >
                    <span className="flex h-6 w-6 items-center justify-center rounded-md
                                     bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-300">
                      <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-3.5 w-3.5">
                        <path d="M10 4v12M4 10h12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                      </svg>
                    </span>
                    {item}
                  </button>
                ))}
              </div>
            )}
          </div>

          {tasks.length >= MAX_TASKS && (
            <p className="mt-3 text-xs font-medium text-amber-600 dark:text-amber-400">
              You’ve reached the maximum of {MAX_TASKS} tasks for this template.
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm
                        dark:border-slate-800 dark:bg-slate-900 sm:p-6">
          <div className="mb-5 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Your routine</h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                {tasks.length === 0 ? "Your tasks will appear here." : "A little consistency goes a long way."}
              </p>
            </div>
            <span className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold tabular-nums ${
              tasks.length >= MAX_TASKS
                ? "bg-amber-50 text-amber-700 dark:bg-amber-400/10 dark:text-amber-300"
                : "bg-blue-50 text-blue-700 dark:bg-blue-400/10 dark:text-blue-300"
            }`}>
              {tasks.length} / {MAX_TASKS}
            </span>
          </div>

          <div className="mb-5 h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all"
              style={{ width: `${(tasks.length / MAX_TASKS) * 100}%` }}
            />
          </div>

          {tasks.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70
                            px-5 py-8 text-center dark:border-slate-700 dark:bg-slate-950/50">
              <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-2xl
                              bg-white text-slate-400 shadow-sm dark:bg-slate-800 dark:text-slate-500">
                <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-5 w-5">
                  <path d="M10 3v14M3 10h14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
              </div>
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">No tasks yet</p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Add your first habit using the field above.</p>
            </div>
          ) : (
            <ul className="flex flex-col gap-2.5">
              {tasks.map((task, index) => (
                <li
                  key={index}
                  className="group flex items-center gap-3 rounded-xl border border-slate-100
                             bg-slate-50/70 px-3 py-3 transition hover:border-blue-100 hover:bg-blue-50/40
                             dark:border-slate-800 dark:bg-slate-950/60 dark:hover:border-slate-700
                             dark:hover:bg-slate-800/70 sm:px-4"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg
                                   bg-white text-xs font-bold text-blue-600 shadow-sm
                                   dark:bg-slate-800 dark:text-blue-400">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="min-w-0 flex-1 break-words text-sm font-medium text-slate-800 dark:text-slate-100">
                    {task}
                  </span>

                  <button
                    type="button"
                    onClick={() => removeTask(index)}
                    aria-label={`Remove ${task}`}
                    title="Remove task"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg
                               text-slate-400 transition hover:bg-red-50 hover:text-red-600
                               dark:hover:bg-red-500/10 dark:hover:text-red-400"
                  >
                    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4">
                      <path d="M5 5l10 10M15 5 5 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                    </svg>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex min-h-11 items-center justify-center rounded-xl border
                       border-slate-200 bg-white px-5 text-sm font-semibold text-slate-600
                       transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900
                       dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={tasks.length === 0 || !routineName.trim() || saving}
            onClick={() => saveTemplate({ setAsDefault: false })}
            className={`inline-flex min-h-11 items-center justify-center rounded-xl px-5 text-sm font-semibold transition ${
              tasks.length === 0 || !routineName.trim() || saving
                ? "cursor-not-allowed bg-slate-200 text-slate-400 dark:bg-slate-800 dark:text-slate-500"
                : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            }`}
          >
            Save Template
          </button>

          <button
            type="button"
            disabled={tasks.length === 0 || !routineName.trim() || saving}
            onClick={() => saveTemplate({ setAsDefault: true })}
            className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold text-white shadow-sm transition ${
              tasks.length === 0 || !routineName.trim() || saving
                ? "cursor-not-allowed bg-slate-300 text-slate-500 dark:bg-slate-700 dark:text-slate-400"
                : "bg-blue-600 hover:bg-blue-700 hover:shadow-md"
            }`}
          >
            {saving && (
              <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4 animate-spin">
                <circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth="2" opacity=".3" />
                <path d="M17 10a7 7 0 0 0-7-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            )}
            {saving ? "Saving…" : "Save & Set as Default"}
          </button>
        </div>
      </div>
    </div>
  );
}
