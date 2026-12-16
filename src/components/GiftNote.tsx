"use client";

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type MouseEvent,
} from "react";
import content from "@/data/content.json";
import vaultData from "@/data/gifts.enc.json";
import {
  normalizeGiftName,
  unlockGift,
  type GiftNote as GiftNoteData,
  type GiftVault,
} from "@/lib/gifts";

const UI = content.ui.gift;
const VAULT = vaultData as GiftVault;

type Phase = "idle" | "checking" | "found" | "empty" | "notFound" | "error";

const statusCopy = (phase: Phase) =>
  phase === "checking"
    ? UI.checking
    : phase === "empty"
      ? UI.empty
      : phase === "notFound"
        ? UI.notFound
        : phase === "error"
          ? UI.error
          : "";

export default function GiftNote() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [phase, setPhase] = useState<Phase>("idle");
  const [note, setNote] = useState<GiftNoteData | null>(null);

  const root = useRef<HTMLFormElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const messageEl = useRef<HTMLParagraphElement>(null);
  const request = useRef(0);

  const id = useId();
  const inputId = `${id}-name`;
  const statusId = `${id}-status`;
  const forId = `${id}-for`;
  const messageId = `${id}-message`;

  const close = useCallback((returnFocus = false) => {
    request.current += 1;
    setOpen(false);
    setName("");
    setPhase("idle");
    setNote(null);
    if (returnFocus) trigger.current?.focus();
  }, []);

  const reveal = () => {
    request.current += 1;
    setOpen(true);
    setName("");
    setPhase("idle");
    setNote(null);
  };

  useEffect(() => {
    if (!open) return;

    const frame = requestAnimationFrame(() => input.current?.focus());
    const onPointerDown = (event: PointerEvent) => {
      if (dialog.current?.open) return;
      if (!root.current?.contains(event.target as Node)) close();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !dialog.current?.open) close(true);
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, close]);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (note && !element.open) {
      element.showModal();
      requestAnimationFrame(() => messageEl.current?.focus());
    } else if (!note && element.open) element.close();
  }, [note]);

  const dismiss = () => {
    setNote(null);
    setPhase("idle");
    input.current?.focus();
  };

  const onBackdropClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === dialog.current) dialog.current?.close();
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (phase === "checking") return;

    if (!normalizeGiftName(name)) {
      setPhase("empty");
      input.current?.focus();
      return;
    }

    const ticket = ++request.current;
    setPhase("checking");
    setNote(null);

    try {
      const found = await unlockGift(VAULT, name);
      if (ticket !== request.current) return;
      if (found) {
        setNote(found);
        setPhase("found");
      } else {
        setPhase("notFound");
      }
    } catch {
      if (ticket !== request.current) return;
      setPhase("error");
    }
  };

  const message = statusCopy(phase);
  const error = phase === "empty" || phase === "notFound" || phase === "error";
  const zoom = note?.message.match(/(\S+)\s*$/)?.[1] ?? null;

  return (
    <>
      <form
        className="gift"
        data-open={open || undefined}
        ref={root}
        onSubmit={submit}
        noValidate
        aria-busy={phase === "checking" || undefined}
      >
        <button
          type="button"
          className="gc"
          ref={trigger}
          aria-label={UI.triggerLabel}
          aria-expanded={open}
          aria-controls={inputId}
          onClick={() => (open ? close(true) : reveal())}
        >
          {UI.trigger}
        </button>

        <div className="gfield" inert={!open} aria-hidden={!open || undefined}>
          <input
            id={inputId}
            ref={input}
            name="name"
            type="text"
            value={name}
            onChange={(event) => {
              request.current += 1;
              setName(event.target.value);
              setNote(null);
              if (phase !== "idle") setPhase("idle");
            }}
            autoComplete="off"
            autoCapitalize="words"
            autoCorrect="off"
            spellCheck={false}
            maxLength={100}
            enterKeyHint="go"
            required
            aria-label={UI.label}
            aria-invalid={phase === "empty"}
            aria-describedby={error ? statusId : undefined}
          />
        </div>

        <div
          className="gmsg"
          id={statusId}
          role="status"
          aria-live="polite"
          aria-atomic="true"
        >
          {message}
        </div>
      </form>

      <dialog
        className="gmodal"
        ref={dialog}
        aria-labelledby={forId}
        aria-describedby={messageId}
        onClose={dismiss}
        onClick={onBackdropClick}
      >
        {note && (
          <div className="gmcard">
            <span className="gmfor" id={forId}>
              {UI.for.replace("{name}", note.name)}
            </span>
            <p className="gmmsg" id={messageId} ref={messageEl} tabIndex={-1}>
              {note.message}
            </p>
            <div className="gmfoot">
              <button
                type="button"
                className="gmclose"
                onClick={() => dialog.current?.close()}
              >
                {UI.close}
              </button>
            </div>
          </div>
        )}
        {note && zoom && (
          <span className="gmzoom" aria-hidden="true">
            {zoom}
          </span>
        )}
      </dialog>
    </>
  );
}
