import axios, { AxiosError } from "axios";

/**
 * Centralized Axios instance for the FastAPI backend.
 * Base URL comes from VITE_API_URL (falls back to a local dev server).
 */
export const API_BASE_URL: string =
  (import.meta.env["VITE_API_URL"] as string | undefined)?.replace(/\/$/, "") ||
  "http://127.0.0.1:8000";

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 15000,
});

/** Turns any Axios/FastAPI error into a readable message. */
export function getApiErrorMessage(error: unknown): string {
  if (error instanceof AxiosError) {
    if (error.code === "ERR_NETWORK" || error.code === "ECONNABORTED") {
      return `Cannot reach the API at ${API_BASE_URL}. Is the FastAPI server running?`;
    }
    const detail = (error.response?.data as { detail?: unknown } | undefined)?.detail;
    if (typeof detail === "string") return detail;
    if (Array.isArray(detail)) {
      const first = detail[0] as { msg?: string; loc?: string[] } | undefined;
      if (first?.msg) return `${first.loc?.slice(-1)[0] ?? "Field"}: ${first.msg}`;
    }
    if (error.response?.status === 404) return "Student not found.";
    return error.message;
  }
  if (error instanceof Error) return error.message;
  return "Something went wrong.";
}
