import { useState } from 'react'

export function CopyButton({ cin }: { cin: string }) {
  const [text, setText] = useState('Copy')

  async function copy() {
    try {
      await navigator.clipboard.writeText(cin)
      setText('Copied')
    } catch {
      setText('Copy failed')
    }
  }

  return (
    <button type="button" onClick={copy} aria-label={`${text} CIN ${cin}`} className="cursor-pointer text-accent hover:underline">
      {text}
    </button>
  )
}
