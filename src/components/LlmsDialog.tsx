"use client";

import { useEffect, useRef, type ComponentProps } from "react";

const lightDismiss = { closedby: "any" } as ComponentProps<"dialog">;

export default function LlmsDialog({ text }: { text: string }) {
  const dialog = useRef<HTMLDialogElement>(null);

  // Fallback for browsers without declarative light dismiss.
  useEffect(() => {
    const element = dialog.current;
    if (!element || "closedBy" in HTMLDialogElement.prototype) return;

    const onClick = (event: MouseEvent) => {
      if (event.target !== element) return;
      const rect = element.getBoundingClientRect();
      const inside =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (!inside) element.close();
    };

    element.addEventListener("click", onClick);
    return () => element.removeEventListener("click", onClick);
  }, []);

  return (
    <>
      <button className="lt" onClick={() => dialog.current?.showModal()}>
        llms.txt
      </button>
      <dialog ref={dialog} data-lenis-prevent aria-labelledby="lht" {...lightDismiss}>
        <div className="lh">
          <b id="lht">llms.txt</b>
          <button id="lx" onClick={() => dialog.current?.close()}>
            Close
          </button>
        </div>
        <pre id="lp">{text}</pre>
      </dialog>
    </>
  );
}
