import {API_URL} from "@/lib/config";

export interface ExecuteResponse {
  task_id: string
  status: string
  message: string
}

export interface StatusResponse {
  task_id: string
  status: "processing" | "completed" | "failed"
  model_used?: string
  actual_cost?: string
  result?: string
  error?: string | null
}

export interface UploadResponse {
  filename: string
  file_path: string
  size_bytes: number
  mime_type: string
  message: string
}

export async function uploadFile(file: File): Promise<UploadResponse> {
  const formData = new FormData()
  formData.append("file", file)

  const res = await fetch(`${API_URL}/upload`, {
    method: "POST",
    body: formData,
  })

  if (!res.ok) throw new Error("Failed to upload file")

  return res.json()
}

export async function executePrompt(
  messages: { role: "user" | "assistant"; content: string }[],
  files: string[] = []
): Promise<ExecuteResponse> {
  const prompt = messages
    .map(m => `${m.role === "user" ? "User" : "Assistant"}: ${m.content}`)
    .join("\n")

  const res = await fetch(`${API_URL}/execute`, {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({
      prompt,
      files,
      max_tokens: 128000,
      priority: "normal",
      schedule_for: null,
      metadata: {},
    }),
  })

  if (!res.ok) throw new Error("Failed to start task")

  return res.json()
}

export async function getTaskStatus(taskId: string): Promise<StatusResponse> {
  const res = await fetch(`${API_URL}/status/${taskId}`)
  if (!res.ok) throw new Error("Failed to fetch status")
  return res.json()
}
