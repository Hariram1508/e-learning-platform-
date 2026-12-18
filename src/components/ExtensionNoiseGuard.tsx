"use client";

import { useEffect } from "react";

function isExtensionErrorText(value: unknown): boolean {
  if (!value) return false;
  const text =
    typeof value === "string"
      ? value
      : value instanceof Error
        ? `${value.message}\n${value.stack ?? ""}`
        : String(value);

  return (
    text.includes("WELLDONE Wallet is not initialized") ||
    text.includes("chrome-extension://") ||
    text.includes("moz-extension://") ||
    text.includes("safari-extension://")
  );
}

export function ExtensionNoiseGuard() {
  useEffect(() => {
    const originalConsoleError = console.error;

    console.error = (...args: unknown[]) => {
      if (args.some(isExtensionErrorText)) {
        return;
      }
      const stack = new Error().stack ?? "";
      if (
        stack.includes("chrome-extension://") ||
        stack.includes("moz-extension://")
      ) {
        return;
      }
      originalConsoleError.apply(console, args);
    };

    const handleError = (event: ErrorEvent) => {
      if (
        event.filename?.startsWith("chrome-extension://") ||
        event.filename?.startsWith("moz-extension://") ||
        isExtensionErrorText(event.message) ||
        isExtensionErrorText(event.error)
      ) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    };

    const handleRejection = (event: PromiseRejectionEvent) => {
      if (isExtensionErrorText(event.reason)) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    };

    window.addEventListener("error", handleError, true);
    window.addEventListener("unhandledrejection", handleRejection, true);

    return () => {
      console.error = originalConsoleError;
      window.removeEventListener("error", handleError, true);
      window.removeEventListener("unhandledrejection", handleRejection, true);
    };
  }, []);

  return null;
}
