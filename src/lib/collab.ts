import { createContext, useContext } from "react";
import type * as Y from "yjs";
import type { Room } from "@liveblocks/client";
import type { LiveblocksYjsProvider } from "@liveblocks/yjs";

export type Pane = "doc" | "diagram";

declare global {
  interface Liveblocks {
    Presence: { cursor: { pane: Pane; x: number; y: number } | null };
    UserMeta: { id: string; info: { name: string; color: string } };
  }
}

export type Collab = {
  room: Room;
  ydoc: Y.Doc;
  provider: LiveblocksYjsProvider;
  user: { name: string; color: string };
  /** the saved doc, used once to fill a new room */
  seedHtml: string;
};

export const CollabContext = createContext<Collab | null>(null);
/** null outside a shared file (landing page, /workspace without an id) */
export const useCollab = () => useContext(CollabContext);

/** Only one person fills an empty room: whoever has been connected longest. */
export function isFirst(room: Room) {
  const me = room.getSelf();
  return (
    !!me && room.getOthers().every((o) => o.connectionId > me.connectionId)
  );
}
