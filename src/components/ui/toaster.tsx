"use client";

import { useState, useEffect } from "react";
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from "lucide-react";

interface Toast {
  id: string;
  type: "success" | "error" | "warning" | "info";
  title: string;
  description?: string;
  duration?: number;
}

const toasts: Toast[] = [];
const listeners: ((toasts: Toast[]) => void)[] = [];

const icons = {
  success: CheckCircle,
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info,
};

const colors = {
  success: "bg-green-50 border-green-200 text-green-800 shadow-green-100",
  error: "bg-red-50 border-red-200 text-red-800 shadow-red-100",
  warning: "bg-yellow-50 border-yellow-200 text-yellow-800 shadow-yellow-100",
  info: "bg-blue-50 border-blue-200 text-blue-800 shadow-blue-100",
};

const iconColors = {
  success: "text-green-600",
  error: "text-red-600",
  warning: "text-yellow-600",
  info: "text-blue-600",
};

function emit() {
  listeners.forEach((listener) => listener([...toasts]));
}

export function toast(toast: Omit<Toast, "id">) {
  const id = Math.random().toString(36).substr(2, 9);
  const duration = toast.duration || (toast.type === "success" ? 3000 : 5000);

  const newToast = { ...toast, id, duration };
  toasts.push(newToast);
  emit();

  setTimeout(() => {
    const index = toasts.findIndex((t) => t.id === id);
    if (index > -1) {
      toasts.splice(index, 1);
      emit();
    }
  }, duration);
}

export function Toaster() {
  const [toastList, setToastList] = useState<Toast[]>([]);

  useEffect(() => {
    listeners.push(setToastList);
    return () => {
      const index = listeners.indexOf(setToastList);
      if (index > -1) {
        listeners.splice(index, 1);
      }
    };
  }, []);

  return (
    <>
      <style jsx>{`
        @keyframes slideIn {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }

        @keyframes fadeOut {
          from {
            opacity: 1;
          }
          to {
            opacity: 0;
          }
        }
      `}</style>
      <div className="fixed top-4 right-4 z-50 space-y-3">
        {toastList.map((toast) => {
          const Icon = icons[toast.type];
          const isSuccess = toast.type === "success";

          return (
            <div
              key={toast.id}
              className={`
              min-w-80 max-w-md p-4 rounded-xl border-2 shadow-xl backdrop-blur-sm
              ${colors[toast.type]}
              animate-in slide-in-from-right-2 duration-500 ease-out
              ${isSuccess ? "animate-fade-out" : ""}
            `}
              style={{
                animation: isSuccess
                  ? "slideIn 0.5s ease-out, fadeOut 0.5s ease-in 2.5s forwards"
                  : "slideIn 0.5s ease-out",
              }}
            >
              <div className="flex items-start space-x-3">
                <div
                  className={`p-1 rounded-full bg-white bg-opacity-80 ${
                    iconColors[toast.type]
                  }`}
                >
                  <Icon className="h-5 w-5 flex-shrink-0" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-base leading-tight">
                    {toast.title}
                  </p>
                  {toast.description && (
                    <p className="text-sm opacity-90 mt-1 leading-relaxed">
                      {toast.description}
                    </p>
                  )}
                </div>
                <button
                  onClick={() => {
                    const index = toasts.findIndex((t) => t.id === toast.id);
                    if (index > -1) {
                      toasts.splice(index, 1);
                      emit();
                    }
                  }}
                  className="p-1.5 hover:bg-black hover:bg-opacity-10 rounded-full transition-colors duration-200 flex-shrink-0"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
