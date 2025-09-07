import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Settings,
  Trash2,
  ArrowUp,
  ArrowDown,
  Check,
  ChevronLeft,
  GripVertical,
  Sun,
  Moon,
  MessageSquare,
} from "lucide-react";

// --- Utils ---
const todayISO = () => new Date().toISOString().slice(0, 10);

function formatLongDate(d = new Date()) {
  return d.toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function calcCurrentStreak(completionDates) {
  const set = new Set(completionDates);
  let count = 0;
  let cursor = new Date();
  while (true) {
    const iso = cursor.toISOString().slice(0, 10);
    if (set.has(iso)) {
      count++;
      cursor.setDate(cursor.getDate() - 1);
    } else break;
  }
  return count;
}

// --- Storage ---
const STORAGE_KEY = "yellow-habit-tasks-v1";
function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}
function saveTasks(tasks) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// --- Pages ---
const PAGES = { HOME: "HOME", ADD: "ADD", SETTINGS: "SETTINGS" };

export default function YellowHabitApp() {
  const [page, setPage] = useState(PAGES.HOME);
  const [tasks, setTasks] = useState(() => loadTasks());
  const [newTitle, setNewTitle] = useState("");
  const [dark, setDark] = useState(false);
  const [showThought, setShowThought] = useState(true);

  useEffect(() => saveTasks(tasks), [tasks]);
  useEffect(() => {
    const timer = setTimeout(() => setShowThought(false), 7000);
    return () => clearTimeout(timer);
  }, []);

  const today = todayISO();
  const completedCount = useMemo(
    () => tasks.filter((t) => t.completionDates.includes(today)).length,
    [tasks, today]
  );
  const percent =
    tasks.length === 0
      ? 0
      : Math.round((completedCount / tasks.length) * 100);

  function toggleTaskToday(id) {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id
          ? {
              ...t,
              completionDates: t.completionDates.includes(today)
                ? t.completionDates.filter((d) => d !== today)
                : [...t.completionDates, today],
            }
          : t
      )
    );
  }

  function addTask(title) {
    const trimmed = title.trim();
    if (!trimmed) return;
    const task = {
      id: crypto.randomUUID(),
      title: trimmed,
      createdAt: new Date().toISOString(),
      completionDates: [],
    };
    setTasks((prev) => [task, ...prev]);
    setNewTitle("");
    setPage(PAGES.HOME);
  }

  function deleteTask(id) {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }

  function moveTaskUp(index) {
    if (index <= 0) return;
    setTasks((prev) => {
      const copy = [...prev];
      [copy[index - 1], copy[index]] = [copy[index], copy[index - 1]];
      return copy;
    });
  }
  function moveTaskDown(index) {
    if (index >= tasks.length - 1) return;
    setTasks((prev) => {
      const copy = [...prev];
      [copy[index + 1], copy[index]] = [copy[index], copy[index + 1]];
      return copy;
    });
  }

  return (
    <div
      className={`${
        dark ? "bg-gray-900 text-white" : "bg-yellow-50 text-gray-900"
      } min-h-screen w-full flex items-center justify-center p-4 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]`}
    >
      <div className="w-full max-w-xl">
        <HeaderBar
          page={page}
          onBack={() => setPage(PAGES.HOME)}
          showThought={showThought}
          dark={dark}
        />

        <AnimatePresence mode="wait">
          {page === PAGES.HOME && (
            <motion.div
              key="home"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="space-y-4"
            >
              <TopCard percent={percent} />
              <TaskList
                tasks={tasks}
                onToggle={toggleTaskToday}
                today={today}
              />
              <BottomBar
                onAdd={() => setPage(PAGES.ADD)}
                onSettings={() => setPage(PAGES.SETTINGS)}
              />
            </motion.div>
          )}

          {page === PAGES.ADD && (
            <motion.div
              key="add"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow p-4 sm:p-6"
            >
              <div className="flex items-center gap-2 mb-4">
                <button
                  className="rounded-full p-2 bg-yellow-100 hover:bg-yellow-200 dark:bg-gray-700"
                  onClick={() => setPage(PAGES.HOME)}
                  aria-label="Back"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <h2 className="text-xl font-semibold text-gray-900 dark:text-yellow-400">
                  Add New Task
                </h2>
              </div>
              <label className="block text-sm mb-2 text-gray-800 dark:text-gray-200">
                Task name
              </label>
              <input
                className="w-full rounded-xl border border-yellow-200 focus:ring-2 focus:ring-yellow-400 p-3 bg-yellow-50 dark:bg-gray-700 dark:text-white"
                placeholder="e.g., Read 15 mins"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") addTask(newTitle);
                }}
              />
              <div className="mt-4 flex justify-end">
                <button
                  onClick={() => addTask(newTitle)}
                  className="px-4 py-2 rounded-full bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-medium shadow"
                >
                  Save Task
                </button>
              </div>
            </motion.div>
          )}

          {page === PAGES.SETTINGS && (
            <motion.div
              key="settings"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow p-4 sm:p-6"
            >
              <div className="flex items-center gap-2 mb-4">
                <button
                  className="rounded-full p-2 bg-yellow-100 hover:bg-yellow-200 dark:bg-gray-700"
                  onClick={() => setPage(PAGES.HOME)}
                  aria-label="Back"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <h2 className="text-xl font-semibold text-gray-900 dark:text-yellow-400">
                  Settings
                </h2>
              </div>

              <div className="flex items-center justify-between p-3 bg-yellow-50 dark:bg-gray-700 rounded-xl mb-4">
                <span className="font-medium">Theme</span>
                <button
                  onClick={() => setDark(!dark)}
                  className="p-2 rounded-full bg-yellow-200 dark:bg-gray-600"
                >
                  {dark ? (
                    <Sun className="w-5 h-5" />
                  ) : (
                    <Moon className="w-5 h-5" />
                  )}
                </button>
              </div>

              {tasks.length === 0 ? (
                <p className="text-sm text-gray-700 dark:text-gray-300">
                  No tasks yet. Add some from the + button.
                </p>
              ) : (
                <ul className="divide-y divide-yellow-100 dark:divide-gray-600">
                  {tasks.map((t, i) => (
                    <li
                      key={t.id}
                      className="py-3 flex items-center gap-3 text-gray-800 dark:text-white"
                    >
                      <div className="rounded-full p-2 bg-yellow-100 dark:bg-gray-700">
                        <GripVertical className="w-4 h-4" />
                      </div>
                      <span className="flex-1 truncate">{t.title}</span>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => moveTaskUp(i)}
                          className="rounded-full p-2 bg-yellow-100 dark:bg-gray-700"
                        >
                          <ArrowUp className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => moveTaskDown(i)}
                          className="rounded-full p-2 bg-yellow-100 dark:bg-gray-700"
                        >
                          <ArrowDown className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => deleteTask(t.id)}
                          className="rounded-full p-2 bg-yellow-100 dark:bg-gray-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function HeaderBar({ page, onBack, showThought, dark }) {
  const isHome = page === PAGES.HOME;
  return (
    <div className="mb-4 flex items-center justify-between relative">
      <div className="flex items-center gap-3">
        {!isHome && (
          <button
            onClick={onBack}
            className="rounded-full p-2 bg-yellow-100 hover:bg-yellow-200"
            aria-label="Back"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}
        <h1
          className={`text-2xl sm:text-3xl font-extrabold tracking-tight flex items-center gap-2 ${
            dark ? "text-yellow-400" : "text-gray-900"
          }`}
        >
           Habit Rabbit!
          {showThought && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-1 text-sm bg-yellow-100 text-gray-900 px-3 py-1 rounded-full shadow"
            >
              <MessageSquare className="w-4 h-4" /> Stay consistent today!
            </motion.div>
          )}
        </h1>
      </div>
    </div>
  );
}

function TopCard({ percent }) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow p-4 sm:p-6">
      <div className="text-right mb-2">
        <div className="text-xs uppercase tracking-wider text-gray-600 dark:text-gray-300">
          Today
        </div>
        <div className="font-semibold text-gray-800 dark:text-white">
          {formatLongDate()}
        </div>
      </div>
      <div className="flex items-center justify-between">
        <div>
          <div className="text-lg font-semibold text-gray-700 dark:text-gray-200">
            Daily progress
          </div>
          <div className="text-base font-medium text-gray-600 dark:text-gray-400 mt-1">
            Completed
          </div>
        </div>
        <CircularProgress percent={percent} />
      </div>
    </div>
  );
}


function CircularProgress({ percent }) {
  const size = 96;
  const stroke = 10;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, percent));
  const offset = circumference - (clamped / 100) * circumference;
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="rotate-[-90deg]">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#FDE68A"
          strokeWidth={stroke}
          fill="transparent"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#F59E0B"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={offset}
          fill="transparent"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center text-xl font-bold text-gray-900 dark:text-white">
        {clamped}%
      </div>
    </div>
  );
}

function TaskList({ tasks, onToggle, today }) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow p-2 sm:p-3">
      {tasks.length === 0 ? (
        <div className="p-6 text-center text-gray-600 dark:text-gray-300">
          No tasks yet. Tap the <span className="font-semibold">+</span> to add one.
        </div>
      ) : (
        <ul className="space-y-2">
          {tasks.map((t) => {
            const isDone = t.completionDates.includes(today);
            const streak = calcCurrentStreak(t.completionDates);

            const textColor = isDone ? "text-gray-900" : "text-white";

            return (
              <li key={t.id}>
                <button
                  onClick={() => onToggle(t.id)}
                  className={`w-full text-left rounded-2xl border transition shadow-sm px-4 py-3 flex items-center gap-3 ${
                    isDone
                      ? "bg-green-200 border-green-300 hover:bg-green-300"
                      : "bg-gray-700 border-gray-600 hover:bg-gray-600"
                  }`}
                >
                  <span
                    className={`flex items-center justify-center w-8 h-8 rounded-full border ${
                      isDone
                        ? "bg-green-300 border-green-400 text-gray-900"
                        : "bg-gray-600 border-gray-500 text-white"
                    }`}
                  >
                    {isDone ? <Check className="w-5 h-5" /> : "•"}
                  </span>

                  <span className={`flex-1 font-medium truncate ${textColor}`}>
                    {t.title}
                  </span>

                  <span
                    className={`text-xs rounded-full px-2 py-1 border ${
                      isDone
                        ? "bg-green-100 border-green-300 text-gray-900"
                        : "bg-gray-600 border-gray-500 text-white"
                    }`}
                  >
                    🔥 {streak} day{streak === 1 ? "" : "s"}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function BottomBar({ onAdd, onSettings }) {
  return (
    <div className="mt-4 flex items-center justify-center gap-3">
      <button
        onClick={onAdd}
        className="rounded-full p-4 bg-yellow-400 hover:bg-yellow-500 text-gray-900 shadow-xl"
        aria-label="Add"
      >
        <Plus className="w-6 h-6" />
      </button>
      <button
        onClick={onSettings}
        className="rounded-full p-4 bg-yellow-200 hover:bg-yellow-300 text-gray-900 shadow"
        aria-label="Settings"
      >
        <Settings className="w-6 h-6" />
      </button>
    </div>
  );
}
