import type { Dispatch, UnknownAction } from "@reduxjs/toolkit";
import toast from "react-hot-toast";
import { setGenerated, setStatus } from "@/store/canvasSlice";

// kept here, not in a component, so cancel still works if the AI bar remounts
let controller: AbortController | null = null;
let lastText = "";

/** Asks the AI for a diagram and puts it on the canvas. Returns true on success. */
export async function generateDiagram(
  dispatch: Dispatch<UnknownAction>,
  text: string,
) {
  controller?.abort();
  const current = new AbortController();
  controller = current;
  lastText = text;

  dispatch(setStatus({ status: "loading" }));
  try {
    const res = await fetch("/api/diagram", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ prompt: text }),
      signal: current.signal,
    });
    // a gateway timeout returns HTML, not JSON
    const data = await res.json().catch(() => null);
    // cancelled while reading: don't touch the canvas
    if (current.signal.aborted) return false;
    if (!res.ok || !data) {
      throw new Error(data?.error ?? "Couldn't generate the diagram.");
    }
    dispatch(setGenerated(data));
    toast.success("Diagram generated", {
      id: "diagram",
      position: "bottom-right",
    });
    return true;
  } catch (e) {
    if (current.signal.aborted) return false;
    const error =
      e instanceof TypeError
        ? "Couldn't reach the server."
        : (e as Error).message;
    dispatch(setStatus({ status: "error", error }));
    return false;
  }
}

export function cancelGeneration(dispatch: Dispatch<UnknownAction>) {
  controller?.abort();
  controller = null;
  dispatch(setStatus({ status: "idle" }));
}

export function retryGeneration(dispatch: Dispatch<UnknownAction>) {
  return generateDiagram(dispatch, lastText);
}
