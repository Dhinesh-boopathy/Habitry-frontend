import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { authFetch } from "../utils/authFetch";

const MAX_TASKS = 15;

export default function SavedTemplates() {
  const navigate = useNavigate();

  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editedTitle, setEditedTitle] = useState("");
  const [editedTasks, setEditedTasks] = useState([]);
  const [newTask, setNewTask] = useState("");
  const [saving, setSaving] = useState(false);
  const [editingTaskIndex, setEditingTaskIndex] = useState(null);
  const [editingTaskValue, setEditingTaskValue] = useState("");
  const [draggingTaskIndex, setDraggingTaskIndex] = useState(null);
  const dragIndexRef = useRef(null);

  useEffect(() => {
    fetchTemplates();
  }, []);

  async function fetchTemplates() {
    try {
      const data = await authFetch("/routine/templates");
      setTemplates(data);
    } catch {
      // Keep the page usable if templates cannot be loaded.
    } finally {
      setLoading(false);
    }
  }

  function handleBack() {
    if (window.history.state?.idx > 0) {
      navigate(-1);
    } else {
      navigate("/routine");
    }
  }

  // ---------------- CARD ACTIONS ----------------

  async function handleActivate(templateId) {
    try {
      await authFetch(`/routine/activate/${templateId}`, {
        method: "POST",
      });
      navigate("/routine");
    } catch (err) {
      alert("Failed to activate template");
    }
  }

  async function handleDelete(templateId) {
    const ok = window.confirm("Delete this template?");
    if (!ok) return;

    try {
      await authFetch(`/routine/template/${templateId}`, {
        method: "DELETE",
      });

      setTemplates(prev =>
        prev.filter(t => t._id !== templateId)
      );

      if (selectedTemplate?._id === templateId) {
        closeModal();
      }
    } catch (err) {
      alert("Failed to delete template");
    }
  }

  // ---------------- MODAL ----------------

  function openTemplate(template) {
    setSelectedTemplate(template);
    setEditedTitle(template.title || "");
    setEditedTasks(template.tasks.map(t => t.title));
    setIsEditMode(false);
    setEditingTaskIndex(null);
    setEditingTaskValue("");
    setDraggingTaskIndex(null);
    dragIndexRef.current = null;
  }

  function editTemplate(template) {
    openTemplate(template);
    setIsEditMode(true);
  }

  function closeModal() {
    setSelectedTemplate(null);
    setIsEditMode(false);
    setEditedTitle("");
    setEditedTasks([]);
    setNewTask("");
    setEditingTaskIndex(null);
    setEditingTaskValue("");
    setDraggingTaskIndex(null);
    dragIndexRef.current = null;
  }

  function addTask() {
    const task = newTask.trim();
    if (!task) return;
    if (editedTasks.length >= MAX_TASKS) return;

    setEditedTasks(prev => [...prev, task]);
    setNewTask("");
  }

  function handleNewTaskKeyDown(event) {
    if (event.key === "Enter") {
      event.preventDefault();
      addTask();
    }
  }

  function removeTask(index) {
    setEditedTasks(prev =>
      prev.filter((_, i) => i !== index)
    );
    if (editingTaskIndex === index) {
      setEditingTaskIndex(null);
      setEditingTaskValue("");
    } else if (editingTaskIndex !== null && editingTaskIndex > index) {
      setEditingTaskIndex(editingTaskIndex - 1);
    }
  }

  function startTaskEdit(index) {
    setEditingTaskIndex(index);
    setEditingTaskValue(editedTasks[index]);
  }

  function saveTaskEdit() {
    const title = editingTaskValue.trim();
    if (!title || editingTaskIndex === null) return;

    setEditedTasks(prev => prev.map((task, index) =>
      index === editingTaskIndex ? title : task
    ));
    setEditingTaskIndex(null);
    setEditingTaskValue("");
  }

  function cancelTaskEdit() {
    setEditingTaskIndex(null);
    setEditingTaskValue("");
  }

  function moveTask(fromIndex, toIndex) {
    if (fromIndex === toIndex || toIndex < 0 || toIndex >= editedTasks.length) return;

    setEditedTasks(prev => {
      const next = [...prev];
      const [task] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, task);
      return next;
    });

    if (editingTaskIndex !== null) {
      if (editingTaskIndex === fromIndex) setEditingTaskIndex(toIndex);
      else if (fromIndex < editingTaskIndex && toIndex >= editingTaskIndex) {
        setEditingTaskIndex(editingTaskIndex - 1);
      } else if (fromIndex > editingTaskIndex && toIndex <= editingTaskIndex) {
        setEditingTaskIndex(editingTaskIndex + 1);
      }
    }
  }

  function handleTaskDragStart(event, index) {
    if (!isEditMode) return;
    event.preventDefault();
    dragIndexRef.current = index;
    setDraggingTaskIndex(index);
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handleTaskDragMove(event) {
    if (dragIndexRef.current === null) return;

    const target = document
      .elementFromPoint(event.clientX, event.clientY)
      ?.closest("[data-task-index]");
    if (!target) return;

    const targetIndex = Number(target.dataset.taskIndex);
    const currentIndex = dragIndexRef.current;
    if (Number.isInteger(targetIndex) && targetIndex !== currentIndex) {
      moveTask(currentIndex, targetIndex);
      dragIndexRef.current = targetIndex;
      setDraggingTaskIndex(targetIndex);
    }
  }

  function handleTaskDragEnd() {
    dragIndexRef.current = null;
    setDraggingTaskIndex(null);
  }

  async function saveTemplate({ setAsDefault }) {
    if (!selectedTemplate) return;
    if (!editedTitle.trim()) {
      alert("Enter a name for this routine before saving.");
      return;
    }

    try {
      setSaving(true);

      // Save the edited task list first, then activate it through the same
      // endpoint used by the template cards. This keeps editing and activation
      // behavior consistent and makes the selected template the active one.
      await authFetch(`/routine/template/${selectedTemplate._id}`, {
        method: "PUT",
        body: JSON.stringify({
          title: editedTitle.trim(),
          tasks: editedTasks.map(t => ({
            title: t,
            description: "",
          })),
          setAsDefault: false,
        }),
      });

      if (setAsDefault) {
        await authFetch(`/routine/activate/${selectedTemplate._id}`, {
          method: "POST",
        });
      }

      await fetchTemplates();
      closeModal();

      if (setAsDefault) {
        navigate("/routine");
      }
    } catch (err) {
      if (err.message?.includes("already exists")) {
        alert("That routine name is already in use. Choose a different name.");
      } else {
        alert("Failed to save template");
      }
    } finally {
      setSaving(false);
    }
  }

  // ---------------- RENDER ----------------

  if (loading) {
    return (
      <p className="p-6 text-center text-slate-500 dark:text-slate-400">
        Loading...
      </p>
    );
  }

  return (
    <div
      className="min-h-[calc(100vh-64px)]
                 bg-slate-100 dark:bg-slate-900
                 text-slate-800 dark:text-slate-100
                 p-6"
    >
      <div className="max-w-6xl mx-auto">

        <div className="mb-6 flex items-center gap-3">
          <button
            type="button"
            onClick={handleBack}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl
                       border border-slate-200 bg-white text-slate-600 shadow-sm transition
                       hover:border-blue-200 hover:text-blue-700
                       dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300
                       dark:hover:text-blue-400"
            aria-label="Go back"
            title="Back"
          >
            <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-5 w-5">
              <path d="M12.5 4.5 7 10l5.5 5.5M7.5 10h9" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <h1 className="text-2xl font-bold text-blue-600 dark:text-blue-400">
            Saved Templates
          </h1>
        </div>

        {templates.length === 0 ? (
          <div
            className="bg-white dark:bg-slate-800
                       rounded-xl shadow-md p-6 text-center"
          >
            <p className="text-slate-600 dark:text-slate-400 mb-3">
              You don’t have any saved templates yet.
            </p>

            <button
              onClick={() => navigate("/create-routine")}
              className="px-4 py-2 text-sm font-semibold
                         bg-blue-600 text-white rounded-lg
                         hover:bg-blue-700"
            >
              Create Your First Template
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {templates.map(template => (
            <article
              key={template._id}
              className="h-full overflow-hidden rounded-2xl border border-slate-200/80
                         bg-white shadow-sm transition duration-200
                         hover:-translate-y-0.5 hover:shadow-lg
                         dark:border-slate-700 dark:bg-slate-800"
            >
              <div className="p-5 sm:p-6">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center
                                  rounded-2xl bg-blue-50 text-blue-600
                                  dark:bg-blue-500/10 dark:text-blue-400">
                    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-6 w-6">
                      <path d="M8 5.5h11M8 12h11M8 18.5h11M4.5 5.5h.01M4.5 12h.01M4.5 18.5h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="truncate text-lg font-bold text-slate-900 dark:text-white">
                        {template.title}
                      </h3>
                      {template.isActive && (
                        <span className="inline-flex items-center gap-1 rounded-full
                                         bg-emerald-50 px-2.5 py-1 text-xs font-semibold
                                         text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
                          <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-3.5 w-3.5">
                            <path d="m5 10 3.2 3.2L15.5 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                          Active
                        </span>
                      )}
                    </div>

                    <div className="mt-1 flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                      <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4">
                        <path d="M6 4.5h10M6 9.5h10M6 14.5h10M3.5 4.5h.01M3.5 9.5h.01M3.5 14.5h.01" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                      </svg>
                      {template.tasks.length} {template.tasks.length === 1 ? "task" : "tasks"}
                      <span aria-hidden="true">·</span>
                      <button
                        type="button"
                        onClick={() => openTemplate(template)}
                        className="font-medium text-blue-600 hover:text-blue-700 hover:underline
                                   dark:text-blue-400 dark:hover:text-blue-300"
                      >
                        View tasks
                      </button>
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex flex-col-reverse gap-2 border-t border-slate-100 pt-4
                                dark:border-slate-700 sm:flex-row sm:items-center sm:justify-between">
                  <button
                    type="button"
                    onClick={() => handleDelete(template._id)}
                    className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl
                               px-3 text-sm font-medium text-slate-500 transition
                               hover:bg-red-50 hover:text-red-600
                               dark:text-slate-400 dark:hover:bg-red-500/10 dark:hover:text-red-400"
                  >
                    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4">
                      <path d="M4 6h12M8 6V4h4v2m-6 0 .7 10h6.6L14 6M8.5 9v4M11.5 9v4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    Delete
                  </button>

                  <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
                    <button
                      type="button"
                      onClick={() => editTemplate(template)}
                      className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl
                                 border border-slate-200 px-3 text-sm font-semibold text-slate-700
                                 transition hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200
                                 dark:hover:bg-slate-700"
                    >
                      <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4">
                        <path d="m12.8 4.2 3 3M4 16l3.2-.7L16 6.5a1.4 1.4 0 0 0-2-2l-8.8 8.8L4 16Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => handleActivate(template._id)}
                      disabled={template.isActive}
                      className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl
                                 bg-blue-600 px-4 text-sm font-semibold text-white shadow-sm
                                 transition hover:bg-blue-700 disabled:cursor-default
                                 disabled:bg-emerald-600 disabled:hover:bg-emerald-600"
                    >
                      {template.isActive ? (
                        <>
                          <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4">
                            <path d="m5 10 3.2 3.2L15.5 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                          Active
                        </>
                      ) : "Set as Default"}
                    </button>
                  </div>
                </div>
              </div>
            </article>
            ))}
          </div>
        )}
      </div>

      {/* ================= MODAL ================= */}
      {selectedTemplate && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div
            className="bg-white dark:bg-slate-800
                       w-full max-w-lg rounded-xl p-6"
          >
            <h2 className="text-xl font-bold mb-4">
              Template Tasks ({editedTasks.length}/{MAX_TASKS})
            </h2>

            {isEditMode && (
              <div className="mb-4">
                <label htmlFor="template-name" className="mb-2 block text-sm font-medium">
                  Routine name
                </label>
                <input
                  id="template-name"
                  type="text"
                  value={editedTitle}
                  onChange={(event) => setEditedTitle(event.target.value)}
                  maxLength={50}
                  required
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-600 dark:bg-slate-900"
                />
              </div>
            )}

            <ul className="space-y-2 mb-4 max-h-64 overflow-y-auto">
              {editedTasks.map((task, index) => (
                <li
                  key={`${task}-${index}`}
                  data-task-index={index}
                  className={`flex items-center gap-2 rounded-xl border px-3 py-2
                    ${draggingTaskIndex === index
                      ? "border-blue-400 bg-blue-50 shadow-md dark:bg-blue-950/40"
                      : "border-slate-200 dark:border-slate-700"}`}
                >
                  {isEditMode && (
                    <button
                      type="button"
                      aria-label={`Drag to reorder ${task}`}
                      title="Drag to reorder"
                      onPointerDown={(event) => handleTaskDragStart(event, index)}
                      onPointerMove={handleTaskDragMove}
                      onPointerUp={handleTaskDragEnd}
                      onPointerCancel={handleTaskDragEnd}
                      className="flex h-9 w-7 shrink-0 touch-none cursor-grab items-center justify-center
                                 rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700
                                 active:cursor-grabbing dark:hover:bg-slate-700 dark:hover:text-white"
                    >
                      <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
                        <circle cx="7" cy="4" r="1.2" /><circle cx="13" cy="4" r="1.2" />
                        <circle cx="7" cy="10" r="1.2" /><circle cx="13" cy="10" r="1.2" />
                        <circle cx="7" cy="16" r="1.2" /><circle cx="13" cy="16" r="1.2" />
                      </svg>
                    </button>
                  )}

                  {isEditMode && editingTaskIndex === index ? (
                    <input
                      autoFocus
                      value={editingTaskValue}
                      onChange={(event) => setEditingTaskValue(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter") {
                          event.preventDefault();
                          saveTaskEdit();
                        }
                        if (event.key === "Escape") cancelTaskEdit();
                      }}
                      aria-label={`Edit task ${index + 1}`}
                      className="min-w-0 flex-1 rounded-lg border border-blue-300 bg-white px-3 py-2
                                 text-sm outline-none focus:ring-2 focus:ring-blue-500/20
                                 dark:border-blue-700 dark:bg-slate-900"
                    />
                  ) : (
                    <span className="min-w-0 flex-1 break-words text-sm">{task}</span>
                  )}

                  {isEditMode && editingTaskIndex === index ? (
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={saveTaskEdit}
                        disabled={!editingTaskValue.trim()}
                        aria-label="Save task name"
                        title="Save task name"
                        className="rounded-lg px-2 py-1.5 text-xs font-semibold text-emerald-700
                                   hover:bg-emerald-50 disabled:opacity-40 dark:text-emerald-400
                                   dark:hover:bg-emerald-500/10"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={cancelTaskEdit}
                        aria-label="Cancel task edit"
                        title="Cancel"
                        className="rounded-lg px-2 py-1.5 text-xs font-medium text-slate-500
                                   hover:bg-slate-100 dark:hover:bg-slate-700"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : isEditMode ? (
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => moveTask(index, index - 1)}
                        disabled={index === 0}
                        aria-label={`Move ${task} up`}
                        title="Move up"
                        className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-30
                                   dark:text-slate-400 dark:hover:bg-slate-700"
                      >
                        <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4">
                          <path d="m5 12 5-5 5 5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </button>
                      <button
                        type="button"
                        onClick={() => moveTask(index, index + 1)}
                        disabled={index === editedTasks.length - 1}
                        aria-label={`Move ${task} down`}
                        title="Move down"
                        className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-30
                                   dark:text-slate-400 dark:hover:bg-slate-700"
                      >
                        <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4">
                          <path d="m5 8 5 5 5-5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </button>
                      <button
                        type="button"
                        onClick={() => startTaskEdit(index)}
                        aria-label={`Edit ${task}`}
                        title="Edit task"
                        className="rounded-lg p-2 text-blue-600 hover:bg-blue-50 dark:text-blue-400
                                   dark:hover:bg-blue-500/10"
                      >
                        <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4">
                          <path d="m12.8 4.2 3 3M4 16l3.2-.7L16 6.5a1.4 1.4 0 0 0-2-2l-8.8 8.8L4 16Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </button>
                      <button
                        type="button"
                        onClick={() => removeTask(index)}
                        aria-label={`Delete ${task}`}
                        title="Delete task"
                        className="rounded-lg px-2 py-1.5 text-xs font-medium text-red-500
                                   hover:bg-red-50 dark:hover:bg-red-500/10"
                      >
                        Delete
                      </button>
                    </div>
                  ) : null}
                </li>
              ))}
            </ul>

            {isEditMode && (
              <>
                <form
                  onSubmit={(event) => {
                    event.preventDefault();
                    addTask();
                  }}
                  className="flex items-center gap-2 mb-2"
                >
                  <input
                    value={newTask}
                    onChange={(e) => setNewTask(e.target.value)}
                    onKeyDown={handleNewTaskKeyDown}
                    disabled={editedTasks.length >= MAX_TASKS}
                    placeholder={
                      editedTasks.length >= MAX_TASKS
                        ? "Task limit reached"
                        : "Add new task"
                    }
                    aria-label="New task"
                    className="min-w-0 flex-1 border px-3 py-2 rounded-lg
                               bg-white dark:bg-slate-900
                               border-slate-300 dark:border-slate-700
                               disabled:bg-slate-100 dark:disabled:bg-slate-800"
                  />
                  <button
                    type="submit"
                    disabled={editedTasks.length >= MAX_TASKS || !newTask.trim()}
                    aria-label="Add task"
                    title="Add task"
                    className="h-11 w-11 shrink-0 rounded-lg
                               bg-blue-600 text-white text-2xl leading-none
                               hover:bg-blue-700
                               disabled:bg-slate-300 disabled:text-slate-500
                               dark:disabled:bg-slate-700 dark:disabled:text-slate-400"
                  >
                    +
                  </button>
                </form>

                {editedTasks.length >= MAX_TASKS && (
                  <p className="text-xs text-red-500 mb-2">
                    Max 15 tasks allowed. Delete one to add more.
                  </p>
                )}

                <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">
                  Drag the grip to reorder tasks, or use the arrow buttons. Select the pencil to edit a task.
                </p>

              </>
            )}

            <div className="flex justify-end gap-3">
              <button
                onClick={closeModal}
                className="px-4 py-2 text-sm border rounded-lg
                           border-slate-300 dark:border-slate-700"
              >
                Cancel
              </button>

              {!isEditMode ? (
                <>
                  <button
                    onClick={() => setIsEditMode(true)}
                    className="px-4 py-2 text-sm
                               bg-slate-600 text-white rounded-lg"
                  >
                    Edit
                  </button>

                  <button
                    onClick={() =>
                      saveTemplate({ setAsDefault: true })
                    }
                    className="px-4 py-2 text-sm
                               bg-blue-600 text-white rounded-lg"
                  >
                    Set as Default
                  </button>
                </>
              ) : (
                <>
                  <button
                    disabled={saving || editingTaskIndex !== null || !editedTitle.trim()}
                    onClick={() =>
                      saveTemplate({ setAsDefault: false })
                    }
                    className="px-4 py-2 text-sm
                               bg-slate-600 text-white rounded-lg"
                  >
                    Save
                  </button>

                  <button
                    disabled={saving || editingTaskIndex !== null || !editedTitle.trim()}
                    onClick={() =>
                      saveTemplate({ setAsDefault: true })
                    }
                    className="px-4 py-2 text-sm
                               bg-blue-600 text-white rounded-lg"
                  >
                    Save & Set as Default
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
