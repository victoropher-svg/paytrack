"use client";

import { useId, useRef } from "react";
import { ActionButton } from "@/components/ui/action-form";
import { LogOutIcon } from "@/components/ui/icons";
import { logOut } from "@/lib/auth/actions";

/** Asks first, because on a phone this sits right next to Settings. Without JavaScript it logs out straight away. */
export function LogOutButton() {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  return (
    <>
      <form action={logOut} className="flex-1">
        <button
          type="submit"
          aria-haspopup="dialog"
          onClick={(event) => {
            event.preventDefault();
            dialog.current?.showModal();
          }}
          className="press flex h-11 w-full items-center justify-center gap-2 rounded-full border border-line bg-card px-4 text-sm font-semibold"
        >
          <LogOutIcon size={16} />
          <span className="max-[420px]:sr-only">Log out</span>
        </button>
      </form>

      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        // The padding is on the inner box, so a click on the dialog itself is a click outside it.
        onClick={(event) => {
          if (event.target === dialog.current) dialog.current.close();
        }}
        className="pop-up m-auto w-[min(400px,calc(100vw-32px))] rounded-[30px] border border-line bg-card text-ink backdrop:bg-[#070a16]/60"
      >
        <div className="p-6">
          <h2 id={titleId} className="text-2xl font-bold tracking-[-0.03em]">
            Log out of PayTrack?
          </h2>
          <p className="mt-2 text-[15px] leading-[1.5] text-ink-2">Everything you&apos;ve added stays saved.</p>
          <form action={logOut} className="mt-6 flex flex-wrap gap-3">
            <ActionButton type="button" tone="quiet" className="flex-1" onClick={() => dialog.current?.close()}>
              Stay
            </ActionButton>
            <ActionButton className="flex-1">Log out</ActionButton>
          </form>
        </div>
      </dialog>
    </>
  );
}
