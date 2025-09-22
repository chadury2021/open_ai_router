"use client"

import {useEffect, useState} from "react"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import rehypeHighlight from "rehype-highlight"
import "highlight.js/styles/github-dark.css"

function TypingDots() {
  const [dots, setDots] = useState(".")

  useEffect(() => {
    const interval = setInterval(() => {
      setDots(prev => (prev.length === 3 ? "." : prev + "."))
    }, 500)
    return () => clearInterval(interval)
  }, [])

  return <span>{dots}</span>
}

export default function MessageBubble({
                                        role,
                                        content,
                                        pending,
                                        model,
                                        cost,
                                      }: {
  role: "user" | "assistant"
  content: string
  pending?: boolean
  model?: string
  cost?: string
}) {
  const isUser = role === "user"

  console.log(model, cost)

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"} `}>
      <div
        className={`max-w-[75%] px-4 py-2 whitespace-pre-wrap rounded-2xl ${
          isUser
            ? "bg-[#292929] text-white shadow-md"
            : "text-gray-100"
        }`}
      >
        {pending ? (
          <span className="italic text-gray-300">
            Thinking<TypingDots/>
          </span>
        ) : (
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            rehypePlugins={[rehypeHighlight]}
            components={{
              h1: ({node, ...props}) => (
                <h1 {...props} className="text-2xl font-bold mt-4 mb-2 border-b border-gray-700 pb-1"/>
              ),
              h2: ({node, ...props}) => (
                <h2 {...props} className="text-xl font-semibold mt-4 mb-2 border-b border-gray-700 pb-1"/>
              ),
              h3: ({node, ...props}) => (
                <h3 {...props} className="text-lg font-semibold mt-3 mb-1"/>
              ),
              p: ({node, ...props}) => (
                <p {...props} className="mb-3 leading-relaxed"/>
              ),
              a: ({node, ...props}) => (
                <a {...props} className="text-blue-400 underline hover:text-blue-300"/>
              ),
              ul: ({node, ...props}) => (
                <ul {...props} className="list-disc list-outside pl-5 my-1 space-y-0 m-0 p-0 "/>
              ),
              ol: ({node, ...props}) => (
                <ol {...props} className="list-decimal list-outside m-0 p-0 "/>
              ),
              li: ({node, ...props}) => (
                <li {...props} className="m-0 p-0 leading-none"/>
              ),
              table: ({children, ...props}) => (
                <div className="overflow-x-auto my-4">
                  <table className="min-w-full border-collapse border" {...props}>
                    {children}
                  </table>
                </div>
              ),
              thead: ({children, ...props}) => (
                <thead className="" {...props}>
                {children}
                </thead>
              ),
              th: ({children, ...props}) => (
                <th className="border border-gray-300 px-4 py-2 text-left font-semibold " {...props}>
                  {children}
                </th>
              ),
              td: ({children, ...props}) => (
                <td className="border border-gray-300 px-4 py-2 " {...props}>
                  {children}
                </td>
              ),
              blockquote: ({node, ...props}) => (
                <blockquote
                  {...props}
                  className="border-l-4 border-gray-500 pl-3 italic text-gray-300 my-3"
                />
              ),
              hr: ({node, ...props}) => (
                <hr {...props} className="border-gray-700 my-4"/>
              ),
              code: ({className, children, ...props}) => {
                return (
                  <pre className="bg-[#141414] p-3 rounded-lg overflow-x-auto my-3">
                    <code className="text-sm">{children}</code>
                  </pre>
                )
              },
            }}
          >
            {content}
          </ReactMarkdown>
        )}
        {model && cost && !isUser && (<div className="mt-2 text-xs text-gray-400">
          Model: {model} • Cost: ~${cost}
        </div>)}
      </div>
    </div>
  )
}
