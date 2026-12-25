"use client";
import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import toast from "react-hot-toast";

export default function VerifiedToast() {
  const params = useSearchParams();

  useEffect(() => {
    if (params.get("verified") !== "1") return;

    // the id prevents duplicate toasts in React Strict Mode
    if (params.get("error")) {
      toast.error("Verification link is invalid or expired.", { id: "verify" });
    } else {
      toast.success("Email verified. You're now logged in!", { id: "verify" });
    }

    window.history.replaceState({}, "", window.location.pathname);
  }, [params]);

  return null;
}
