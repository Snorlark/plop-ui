"use client";

import { Button, Dialog, toast } from "@plop-ui/react";
import { useRef, useState } from "react";

export function DialogDemo({ alert = false }: { alert?: boolean }) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);

  return (
    <>
      <Button ref={trigger} variant={alert ? "plain" : "ink"} aria-haspopup="dialog" onClick={() => setOpen(true)}>
        {alert ? "Try confirmation" : "Open sketch details"}
      </Button>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        returnFocusRef={trigger}
        variant={alert ? "alert" : "dialog"}
        title={alert ? "Delete this sketch?" : "Sketch details"}
        description={alert ? "This will delete the sketch from your notebook." : "Cat in a teacup, drawn in pencil on notebook paper."}
        actions={alert ? (
          <>
            <Button variant="plain" size="sm" onClick={() => setOpen(false)}>Cancel</Button>
            <Button variant="tomato" size="sm" onClick={() => { setOpen(false); toast("Sketch deleted."); }}>Delete sketch</Button>
          </>
        ) : undefined}
      />
    </>
  );
}
