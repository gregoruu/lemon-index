import type { CSSProperties } from "react";

export function RisingTitle({ text }: { text: string }) {
  const words = text.split(" ");
  return (
    <h1 aria-label={text} className="display -ml-[0.07em] text-[min(12vw,9.05rem)] whitespace-nowrap">
      {words.map((word, wordIndex) => (
        <span key={word} aria-hidden="true">
          {[...word].map((letter, letterIndex) => {
            const order = wordIndex * 5 + letterIndex;
            const style = { "--letter": order } as CSSProperties;
            return (
              <span key={order} className="inline-block [clip-path:inset(-0.12em_-0.5em)]">
                <span className="rising-letter inline-block" style={style}>
                  {letter}
                </span>
              </span>
            );
          })}
          {wordIndex < words.length - 1 && " "}
        </span>
      ))}
    </h1>
  );
}
