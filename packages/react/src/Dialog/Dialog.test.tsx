import { useRef, useState } from "react";
import { act, cleanup, fireEvent, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithPlop } from "../../test/render";
import { Dialog } from "./Dialog";

// jsdom has no top-layer API. Stub the methods here, then exercise native focus
// containment and Escape with the real browser in the docs suite.
const prototype = HTMLDialogElement.prototype;
const originalShowModal = Object.getOwnPropertyDescriptor(prototype, "showModal");
const originalClose = Object.getOwnPropertyDescriptor(prototype, "close");
const showModal = vi.fn(function (this: HTMLDialogElement) {
  this.open = true;
  this.querySelector("button")?.focus();
});
const close = vi.fn(function (this: HTMLDialogElement) {
  this.open = false;
});

beforeEach(() => {
  showModal.mockClear();
  close.mockClear();
  Object.defineProperties(prototype, {
    showModal: { configurable: true, value: showModal },
    close: { configurable: true, value: close },
  });
});

afterEach(() => {
  cleanup();
  if (originalShowModal) Object.defineProperty(prototype, "showModal", originalShowModal);
  else Reflect.deleteProperty(prototype, "showModal");
  if (originalClose) Object.defineProperty(prototype, "close", originalClose);
  else Reflect.deleteProperty(prototype, "close");
});

describe("Dialog", () => {
  it("opens a native modal by keyboard, labels it, and can dismiss with its default action", async () => {
    const user = userEvent.setup();
    const changed = vi.fn();
    function Example() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <button onClick={() => setOpen(true)}>Show details</button>
          <Dialog title="Sketch details" description="Drawn on paper." open={open} onOpenChange={(next) => { changed(next); setOpen(next); }} />
        </>
      );
    }
    renderWithPlop(<Example />);

    const trigger = screen.getByRole("button", { name: "Show details" });
    await user.tab();
    expect(trigger).toHaveFocus();
    await user.keyboard("{Enter}");
    const modal = screen.getByRole("dialog", { name: "Sketch details" });
    expect(modal.tagName).toBe("DIALOG");
    expect(modal).toHaveAccessibleDescription("Drawn on paper.");
    expect(showModal).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "Close" })).toHaveFocus();
    await user.keyboard(" ");
    expect(close).toHaveBeenCalledTimes(1);
    fireEvent(modal, new Event("close"));
    expect(changed).toHaveBeenCalledExactlyOnceWith(false);
    expect(trigger).toHaveFocus();
  });

  it("lets the parent handle the native Escape request in an alert dialog", () => {
    const changed = vi.fn();
    renderWithPlop(
      <Dialog open onOpenChange={changed} title="Delete this sketch?" description="This will delete the sketch." variant="alert"
        actions={<><button>Cancel</button><button>Delete sketch</button></>}
      />,
    );
    const modal = screen.getByRole("alertdialog", { name: "Delete this sketch?" });
    expect(modal).toHaveAccessibleDescription("This will delete the sketch.");
    expect(modal).toHaveAttribute("aria-modal", "true");
    expect(screen.getByRole("button", { name: "Cancel" })).toHaveFocus();
    const cancel = new Event("cancel", { cancelable: true });
    fireEvent(modal, cancel);
    expect(cancel.defaultPrevented).toBe(true);
    expect(changed).toHaveBeenCalledExactlyOnceWith(false);
    expect(modal).toHaveAttribute("open");
  });

  it("uses explicit focus targets and reports a native close", () => {
    const changed = vi.fn();
    function Example() {
      const [open, setOpen] = useState(true);
      const field = useRef<HTMLInputElement>(null);
      const nextAction = useRef<HTMLButtonElement>(null);
      return (
        <>
          <button ref={nextAction}>Undo</button>
          <Dialog title="Name sketch" open={open} onOpenChange={(next) => { changed(next); setOpen(next); }}
            initialFocusRef={field} returnFocusRef={nextAction}
          >
            <input aria-label="Name" ref={field} />
          </Dialog>
        </>
      );
    }
    renderWithPlop(<Example />);
    const modal = screen.getByRole<HTMLDialogElement>("dialog", { name: "Name sketch" });
    expect(modal).not.toHaveAttribute("aria-describedby");
    expect(screen.getByRole("textbox", { name: "Name" })).toHaveFocus();
    act(() => {
      modal.close();
      modal.dispatchEvent(new Event("close"));
    });
    expect(changed).toHaveBeenCalledExactlyOnceWith(false);
    expect(screen.getByRole("button", { name: "Undo" })).toHaveFocus();
  });
});
