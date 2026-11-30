import { Fragment } from "react";
import z from "./zenith.module.css";

/**
 * A title whose words arrive one by one when its chapter is revealed; "/" marks a line break. The space between
 * words sits outside each word's box, so it never collapses.
 */
export function Words({ text }: { text: string }) {
  let k = 0;
  return (
    <>
      {text.split("/").map((line, li) => {
        const words = line.trim().split(" ");
        return (
          <Fragment key={li}>
            {/* the space collapses at the line end; it's there so text read without CSS keeps the words apart */}
            {li > 0 && (
              <>
                {" "}
                <br />
              </>
            )}
            {words.map((w, i) => (
              <Fragment key={i}>
                <span
                  className={z.w}
                  style={{ "--k": k++ } as React.CSSProperties}
                >
                  {w}
                </span>
                {i < words.length - 1 ? " " : null}
              </Fragment>
            ))}
          </Fragment>
        );
      })}
    </>
  );
}
