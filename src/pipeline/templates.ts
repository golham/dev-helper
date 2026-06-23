// src/pipeline/templates.ts
import type { GeneratedFile } from "./types.js";

export const REACT_QUERY_PROVIDER: GeneratedFile = {
  path: "src/providers/query-provider.tsx",
  content: `"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";

export function QueryProvider({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
`,
  reason: "Provider اصلی react-query برای مدیریت cache و state",
};

export const DATE_PICKER_WRAPPER: GeneratedFile = {
  path: "src/components/ui/date-picker.tsx",
  content: `"use client";

import DatePicker, { type DatePickerProps } from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";
import "react-multi-date-picker/styles/colors/green.css";

interface CustomDatePickerProps extends Partial<DatePickerProps> {
  value?: Date | string;
  onChange?: (date: Date | null) => void;
}

export function CustomDatePicker({
  value,
  onChange,
  ...props
}: CustomDatePickerProps) {
  return (
    <DatePicker
      calendar={persian}
      locale={persian_fa}
      calendarPosition="bottom-center"
      className="green"
      value={value}
      onChange={(dateObject) => {
        if (dateObject && typeof dateObject === "object" && "toDate" in dateObject) {
          onChange?.(dateObject.toDate());
        } else {
          onChange?.(null);
        }
      }}
      {...props}
    />
  );
}
`,
  reason: "wrapper سفارشی برای react-multi-date-picker با تقویم فارسی",
};

export const API_CLIENT_TEMPLATE: GeneratedFile = {
  path: "src/lib/api-client.ts",
  content: `const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3000/api";

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public data?: unknown
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function fetcher<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  const url = \`\${API_BASE_URL}\${endpoint}\`;
  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new ApiError(
      data.message ?? "خطای سرور",
      response.status,
      data
    );
  }

  return response.json();
}

export const apiClient = {
  get: <T>(endpoint: string, options?: RequestInit) =>
    fetcher<T>(endpoint, { ...options, method: "GET" }),
  post: <T>(endpoint: string, body?: unknown, options?: RequestInit) =>
    fetcher<T>(endpoint, {
      ...options,
      method: "POST",
      body: JSON.stringify(body),
    }),
  put: <T>(endpoint: string, body?: unknown, options?: RequestInit) =>
    fetcher<T>(endpoint, {
      ...options,
      method: "PUT",
      body: JSON.stringify(body),
    }),
  delete: <T>(endpoint: string, options?: RequestInit) =>
    fetcher<T>(endpoint, { ...options, method: "DELETE" }),
};
`,
  reason: "کلاینت API با error handling و type safety",
};

export const BASE_TEMPLATES = [
  REACT_QUERY_PROVIDER,
  DATE_PICKER_WRAPPER,
  API_CLIENT_TEMPLATE,
];
