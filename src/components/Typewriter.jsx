import { useEffect, useState } from 'react'

// Typewriter effect: types a word letter by letter, pauses, deletes it, then types the next one.
// With reduced motion it simply shows the words one after another without typing.
export default function Typewriter({ words, reducedMotion, typeMs = 75, deleteMs = 40, holdMs = 1600 }) {
  const [index, setIndex] = useState(0)
  const [text, setText] = useState(reducedMotion ? words[0] : '')
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    const word = words[index % words.length]

    if (reducedMotion) {
      const t = setTimeout(() => {
        setIndex((i) => i + 1)
        setText(words[(index + 1) % words.length])
      }, holdMs + 800)
      return () => clearTimeout(t)
    }

    let delay = deleting ? deleteMs : typeMs
    if (!deleting && text === word) delay = holdMs // finished typing: hold the word
    if (deleting && text === '') delay = 300 // short pause before the next word

    const t = setTimeout(() => {
      if (!deleting && text === word) setDeleting(true)
      else if (deleting && text === '') {
        setDeleting(false)
        setIndex((i) => i + 1)
      } else setText(deleting ? word.slice(0, text.length - 1) : word.slice(0, text.length + 1))
    }, delay)
    return () => clearTimeout(t)
  }, [text, deleting, index, words, reducedMotion, typeMs, deleteMs, holdMs])

  return (
    <>
      {/* Screen readers get the full list instead of the changing letters */}
      <span className="sr-only">{words.join(', ')}</span>
      <span aria-hidden="true">
        {text}
        <span className="typewriter-caret ml-0.5 inline-block w-[3px] translate-y-[2px] self-stretch bg-accent">&nbsp;</span>
      </span>
    </>
  )
}
