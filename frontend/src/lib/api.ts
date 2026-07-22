import type { ModelInfo, PredictResponse } from "./types";

const BASE = "/api";

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function parseError(res: Response): Promise<string> {
  try {
    const data = await res.json();
    if (typeof data?.detail === "string") return data.detail;
    if (Array.isArray(data?.detail) && data.detail[0]?.msg) return data.detail[0].msg;
  } catch {
    /* fall through */
  }
  return "Request failed.";
}

export async function checkReady(signal?: AbortSignal): Promise<boolean> {
  try {
    const res = await fetch(`${BASE}/ready`, { signal });
    if (!res.ok) return false;
    const data = await res.json();
    return Boolean(data?.ready);
  } catch {
    return false;
  }
}

export async function getModelInfo(signal?: AbortSignal): Promise<ModelInfo> {
  const res = await fetch(`${BASE}/model`, { signal });
  if (!res.ok) throw new ApiError(await parseError(res), res.status);
  return (await res.json()) as ModelInfo;
}

export async function predict(text: string, signal?: AbortSignal): Promise<PredictResponse> {
  const res = await fetch(`${BASE}/predict`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    // Only the text is sent. The predicted label is never supplied by the client.
    body: JSON.stringify({ text }),
    signal,
  });
  if (!res.ok) throw new ApiError(await parseError(res), res.status);
  return (await res.json()) as PredictResponse;
}
