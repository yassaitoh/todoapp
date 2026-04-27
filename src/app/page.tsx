"use client";

import { useState, useEffect, useRef } from "react";

type Todo = {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
};

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [filter, setFilter] = useState<"all" | "active" | "completed">("all");
  const inputRef = useRef<HTMLInputElement>(null);
  const composingRef = useRef(false);

  useEffect(() => {
    const saved = localStorage.getItem("todos");
    if (saved) {
      setTodos(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("todos", JSON.stringify(todos));
  }, [todos]);

  const addTodo = () => {
    const text = inputValue.trim();
    if (!text) return;
    setTodos((prev) => [
      {
        id: crypto.randomUUID(),
        text,
        completed: false,
        createdAt: Date.now(),
      },
      ...prev,
    ]);
    setInputValue("");
    inputRef.current?.focus();
  };

  const toggleTodo = (id: string) => {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const deleteTodo = (id: string) => {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  };

  const filteredTodos = todos.filter((t) => {
    if (filter === "active") return !t.completed;
    if (filter === "completed") return t.completed;
    return true;
  });

  const activeCount = todos.filter((t) => !t.completed).length;
  const completedCount = todos.filter((t) => t.completed).length;

  return (
    <main className="min-h-screen bg-[#f8f7f4] flex items-start justify-center pt-16 pb-16 px-4">
      <div className="w-full max-w-lg">
        {/* ヘッダー */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 tracking-tight">
            タスク管理
          </h1>
          <p className="text-sm text-gray-400 mt-1">
            {activeCount > 0
              ? `${activeCount}件のタスクが残っています`
              : todos.length > 0
              ? "すべてのタスクが完了しています！"
              : "タスクを追加してみましょう"}
          </p>
        </div>

        {/* 入力フォーム */}
        <div className="flex gap-2 mb-6">
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onCompositionStart={() => { composingRef.current = true; }}
            onCompositionEnd={() => { composingRef.current = false; }}
            onKeyDown={(e) => { if (e.key === "Enter" && !composingRef.current) e.preventDefault(); }}
            placeholder="新しいタスクを入力..."
            className="flex-1 px-4 py-3 rounded-xl bg-white border border-gray-200 text-gray-800 placeholder-gray-300 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all text-sm shadow-sm"
          />
          <button
            onClick={addTodo}
            disabled={!inputValue.trim()}
            className="px-5 py-3 rounded-xl bg-indigo-500 hover:bg-indigo-600 disabled:bg-gray-200 disabled:cursor-not-allowed text-white text-sm font-medium transition-all shadow-sm active:scale-95"
          >
            追加
          </button>
        </div>

        {/* フィルター */}
        {todos.length > 0 && (
          <div className="flex gap-1 mb-4 bg-white rounded-xl p-1 border border-gray-100 shadow-sm">
            {(
              [
                { key: "all", label: `すべて (${todos.length})` },
                { key: "active", label: `未完了 (${activeCount})` },
                { key: "completed", label: `完了 (${completedCount})` },
              ] as const
            ).map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setFilter(key)}
                className={`flex-1 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  filter === key
                    ? "bg-indigo-500 text-white shadow-sm"
                    : "text-gray-400 hover:text-gray-600"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        )}

        {/* タスクリスト */}
        <div className="space-y-2">
          {filteredTodos.length === 0 && todos.length === 0 && (
            <div className="text-center py-16 text-gray-300">
              <div className="text-5xl mb-3">📝</div>
              <p className="text-sm">タスクがありません</p>
            </div>
          )}
          {filteredTodos.length === 0 && todos.length > 0 && (
            <div className="text-center py-12 text-gray-300">
              <p className="text-sm">該当するタスクがありません</p>
            </div>
          )}
          {filteredTodos.map((todo) => (
            <div
              key={todo.id}
              className={`group flex items-center gap-3 px-4 py-3.5 bg-white rounded-xl border transition-all shadow-sm hover:shadow-md ${
                todo.completed
                  ? "border-gray-100 opacity-60"
                  : "border-gray-100"
              }`}
            >
              {/* チェックボックス */}
              <button
                onClick={() => toggleTodo(todo.id)}
                className={`w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all ${
                  todo.completed
                    ? "bg-emerald-500 border-emerald-500"
                    : "border-gray-300 hover:border-indigo-400"
                }`}
              >
                {todo.completed && (
                  <svg
                    className="w-3 h-3 text-white"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={3}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                )}
              </button>

              {/* テキスト */}
              <span
                className={`flex-1 text-sm leading-relaxed ${
                  todo.completed
                    ? "line-through text-gray-400"
                    : "text-gray-700"
                }`}
              >
                {todo.text}
              </span>

              {/* 削除ボタン */}
              <button
                onClick={() => deleteTodo(todo.id)}
                className="opacity-0 group-hover:opacity-100 w-6 h-6 rounded-lg flex items-center justify-center text-gray-300 hover:text-red-400 hover:bg-red-50 transition-all flex-shrink-0"
                aria-label="削除"
              >
                <svg
                  className="w-3.5 h-3.5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
          ))}
        </div>

        {/* 完了タスクをまとめて削除 */}
        {completedCount > 0 && (
          <div className="mt-4 flex justify-end">
            <button
              onClick={() =>
                setTodos((prev) => prev.filter((t) => !t.completed))
              }
              className="text-xs text-gray-400 hover:text-red-400 transition-colors"
            >
              完了済み ({completedCount}件) を削除
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
