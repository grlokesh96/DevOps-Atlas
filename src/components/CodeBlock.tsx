"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import CopyButton from "./CopyButton";

type Block = { pre: HTMLElement; text: string; key: string };

export default function CodeBlock() {
  const [blocks, setBlocks] = useState<Block[]>([]);

  useEffect(() => {
    let found: HTMLElement[] = [];
    // DOM discovery runs after commit, in an asynchronous browser callback.
    const frame = requestAnimationFrame(() => {
      found = Array.from(
        document.querySelectorAll<HTMLElement>("pre.code-block:not([data-enhanced])"),
      );
      found.forEach((pre) => pre.setAttribute("data-enhanced", "true"));
      setBlocks(found.map((pre, index) => ({
        pre,
        text: pre.querySelector("code")?.textContent ?? "",
        key: `${index}-${pre.getAttribute("data-lang") ?? ""}`,
      })));
    });
    return () => {
      cancelAnimationFrame(frame);
      found.forEach((pre) => pre.removeAttribute("data-enhanced"));
    };
  }, []);

  return (
    <>
      {blocks.map(({ pre, text, key }) =>
        createPortal(
          <div className="absolute right-2 top-2 z-10">
            <CopyButton text={text} />
          </div>,
          pre,
          key,
        ),
      )}
    </>
  );
}
