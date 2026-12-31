"use client";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import PinGate from "@/components/PinGate";

export default function WorkspaceGate({
  children,
}: {
  children: React.ReactNode;
}) {
  const id = useSearchParams().get("id");
  const [locked, setLocked] = useState<boolean | null>(null);

  useEffect(() => {
    fetch(`/api/files/${id}`, { cache: "no-store" })
      .then((res) => setLocked(res.status === 423))
      .catch(() => setLocked(false)); // the server still blocks locked files
  }, [id]);

  if (locked === null) return <p className="p-6 text-mute">Loading…</p>;
  return locked ? <PinGate>{null}</PinGate> : children;
}
