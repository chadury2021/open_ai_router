import type {Metadata} from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "Chat MVP",
  description: "Minimal UI for OpenAI Router API",
}

export default function RootLayout({children}: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark" style={{colorScheme: "dark"}}>
    <body className="min-h-screen min-w-screen bg-[#1d1d1d] text-gray-100 flex items-center justify-center">
    <div className="bg-[#1d1d1d] min-h-screen min-w-screen">
      {children}
    </div>
    </body>
    </html>
  )
}
