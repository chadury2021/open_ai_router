"use client"

import {useState} from "react"
import {executePrompt, getTaskStatus, uploadFile} from "@/lib/api"
import MessageBubble from "@/components/MessageBubble"

type ChatMessage = {
  role: "user" | "assistant"
  content: string
  pending?: boolean
  model?: string
  cost?: string
}

export default function Page() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)
  const [files, setFiles] = useState<File[]>([])

  async function handleSend() {
    if (!input.trim() && files.length === 0) return

    const userMsg: ChatMessage = {
      role: "user",
      content: input + (files.length ? ` [${files.map(f => f.name).join(", ")} attached]` : "")
    }
    const newMessages = [...messages, userMsg]

    setMessages(newMessages)
    setInput("")
    setFiles([])
    setLoading(true)

    try {
      const uploadedFiles: string[] = []
      for (const f of files) {
        const res = await uploadFile(f);
        const basename = res.file_path.split("/").pop() || res.filename
        uploadedFiles.push(basename)
      }

      const exec = await executePrompt(newMessages, uploadedFiles);

      const pendingMsg: ChatMessage = {
        role: "assistant",
        content: "",
        pending: true,
      }
      setMessages(prev => [...prev, pendingMsg])

      let result = null
      let model = undefined
      let cost = undefined
      while (true) {
        const status = await getTaskStatus(exec.task_id)
        if (status.status === "completed") {
          result = status.result ?? "(no result)"
          model = status.model_used
          cost = status.actual_cost
          break
        }
        if (status.status === "failed") {
          result = status.error ?? "Unknown error"
          break
        }
        await new Promise(r => setTimeout(r, 1000))
      }

      setMessages(prev => {
        const updated = [...prev]
        const idx = updated.findIndex(m => m.pending)
        if (idx !== -1) {
          updated[idx] = {role: "assistant", content: result || "No response", model, cost}
        }
        return updated
      })
    } catch (err) {
      setMessages(prev => [...prev, {role: "assistant", content: "API error"}])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col w-full max-w-4xl min-h-screen mx-auto rounded-2xl p-4">
      <div className="flex-1 space-y-2 pb-32">
        {messages.map((m, i) => (
          <MessageBubble
            key={i}
            role={m.role}
            content={m.content}
            pending={m.pending}
            cost={m.cost}
            model={m.model}
          />
        ))}
      </div>
      <div className="fixed bottom-4 left-0 right-0 flex justify-center">
        <div className="flex gap-2 bg-[#2a2a2a] rounded-4xl p-2 w-full max-w-4xl mx-auto items-center">
          {/* File input (hidden) */}
          <label className="cursor-pointer px-2 text-gray-300 hover:text-white">
            <input
              type="file"
              accept=".txt,.pdf"
              multiple
              className="hidden"
              onChange={e => {
                if (e.target.files) {
                  setFiles(Array.from(e.target.files))
                }
              }}
            />
            <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" xmlns="http://www.w3.org/2000/svg"
                 className="icon">
              <path
                d="M4.33496 12.5V7.5C4.33496 7.13273 4.63273 6.83496 5 6.83496C5.36727 6.83496 5.66504 7.13273 5.66504 7.5V12.5C5.66504 14.8942 7.60585 16.835 10 16.835C12.3942 16.835 14.335 14.8942 14.335 12.5V5.83301C14.3348 4.35959 13.1404 3.16522 11.667 3.16504C10.1934 3.16504 8.99822 4.35948 8.99805 5.83301V12.5C8.99805 13.0532 9.44679 13.502 10 13.502C10.5532 13.502 11.002 13.0532 11.002 12.5V7.5C11.002 7.13273 11.2997 6.83496 11.667 6.83496C12.0341 6.83514 12.332 7.13284 12.332 7.5V12.5C12.332 13.7877 11.2877 14.832 10 14.832C8.71226 14.832 7.66797 13.7877 7.66797 12.5V5.83301C7.66814 3.62494 9.45888 1.83496 11.667 1.83496C13.875 1.83514 15.6649 3.62505 15.665 5.83301V12.5C15.665 15.6287 13.1287 18.165 10 18.165C6.87131 18.165 4.33496 15.6287 4.33496 12.5Z"></path>
            </svg>
          </label>

          {files.length > 0 && (
            <div className="flex gap-2 text-xs text-gray-400">
              {files.map((f, i) => (
                <span
                  key={i}
                  className="px-2 py-1 bg-[#3a3a3a] rounded-md truncate max-w-[120px]"
                >
                  {f.name}
                </span>
              ))}
            </div>
          )}

          <input
            className="flex-1 px-3 py-2 text-white focus:outline-none bg-transparent"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleSend()}
            placeholder="Type a message..."
            spellCheck={true}
          />
          <button
            onClick={handleSend}
            disabled={loading}
            className="px-3 py-2 bg-gray-300 rounded-full hover:bg-gray-100 disabled:opacity-50 text-black text-xl"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="currentColor"
              xmlns="http://www.w3.org/2000/svg"
              className="icon"
            >
              <path
                d="M8.99992 16V6.41407L5.70696 9.70704C5.31643 10.0976 4.68342 10.0976 4.29289 9.70704C3.90237 9.31652 3.90237 8.6835 4.29289 8.29298L9.29289 3.29298L9.36907 3.22462C9.76184 2.90427 10.3408 2.92686 10.707 3.29298L15.707 8.29298L15.7753 8.36915C16.0957 8.76192 16.0731 9.34092 15.707 9.70704C15.3408 10.0732 14.7618 10.0958 14.3691 9.7754L14.2929 9.70704L10.9999 6.41407V16C10.9999 16.5523 10.5522 17 9.99992 17C9.44764 17 8.99992 16.5523 8.99992 16Z"></path>
            </svg>
          </button>
        </div>
      </div>
    </div>
  )
}
