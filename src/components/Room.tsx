"use client";
import { ReactNode, useEffect, useRef, useState } from "react";
import {
  LiveblocksProvider,
  RoomProvider,
  useErrorListener,
  useRoom,
} from "@liveblocks/react";
import { getYjsProviderForRoom } from "@liveblocks/yjs";
import { useStore } from "react-redux";
import type { AppStore } from "@/store";
import { Collab, CollabContext, isFirst } from "@/lib/collab";
import { bind, seed } from "@/lib/yBridge";
import { DEdge, DNode, Shape } from "@/lib/types";

export type SavedFile = {
  title: string;
  html: string;
  shapes: Shape[];
  nodes: DNode[];
  edges: DEdge[];
};

type Props = {
  fileId: string;
  file: SavedFile;
  /** called once the room is in step with the store */
  onReady: (collab: Collab) => void;
  children: ReactNode;
};

function Sync({ file, onReady, children }: Omit<Props, "fileId">) {
  const room = useRoom();
  const store = useStore() as AppStore;
  const [collab, setCollab] = useState<Collab | null>(null);
  const [failed, setFailed] = useState(false);
  const ready = useRef(onReady);
  ready.current = onReady;

  useErrorListener((e) => {
    console.error("Liveblocks:", e);
    setFailed(true);
  });

  useEffect(() => {
    const provider = getYjsProviderForRoom(room);
    const ydoc = provider.getYDoc();
    const meta = ydoc.getMap<unknown>("meta");
    let unbind: (() => void) | undefined;

    const start = () => {
      const me = room.getSelf();
      if (unbind || !provider.synced || !me) return;
      if (!meta.get("seeded")) {
        if (!isFirst(room)) return; // wait for the first person to fill it
        seed(ydoc, file);
      } else if (meta.get("savedTitle") !== file.title) {
        // renamed from the dashboard since the room last saved
        meta.set("title", file.title);
        meta.set("savedTitle", file.title);
      }
      unbind = bind(ydoc, store);
      const next = { room, ydoc, provider, user: me.info, seedHtml: file.html };
      setCollab(next);
      ready.current(next);
    };

    provider.on("sync", start);
    meta.observe(start);
    const offOthers = room.subscribe("others", start);
    const offStatus = room.subscribe("status", start);
    start();

    return () => {
      provider.off("sync", start);
      meta.unobserve(start);
      offOthers();
      offStatus();
      unbind?.();
    };
  }, [room, store, file]);

  if (!collab)
    return (
      <p className="flex-1 p-6 text-mute">
        {failed
          ? "Couldn't connect for live editing. Refresh to try again."
          : "Connecting…"}
      </p>
    );
  return (
    <CollabContext.Provider value={collab}>{children}</CollabContext.Provider>
  );
}

export default function Room({ fileId, ...props }: Props) {
  return (
    <LiveblocksProvider
      authEndpoint="/api/liveblocks-auth"
      throttle={50}
      badgeLocation="top-right"
    >
      <RoomProvider id={`file:${fileId}`} initialPresence={{ cursor: null }}>
        <Sync {...props} />
      </RoomProvider>
    </LiveblocksProvider>
  );
}
