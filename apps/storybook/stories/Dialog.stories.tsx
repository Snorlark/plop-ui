import { useRef, useState } from "react";
import { Button, Dialog, PlopProvider, type DialogProps } from "@plop-ui/react";
import type { Meta, StoryObj } from "@storybook/react";

function Demo({ open: initialOpen, onOpenChange, variant, ...args }: DialogProps) {
  const [open, setOpen] = useState(initialOpen);
  const trigger = useRef<HTMLButtonElement>(null);
  const change = (value: boolean) => {
    setOpen(value);
    onOpenChange(value);
  };

  return (
    <>
      <Button ref={trigger} aria-haspopup="dialog" onClick={() => change(true)}>Open dialog</Button>
      <Dialog
        {...args}
        variant={variant}
        open={open}
        onOpenChange={change}
        returnFocusRef={trigger}
        actions={variant === "alert" ? (
          <>
            <Button size="sm" variant="plain" onClick={() => change(false)}>Cancel</Button>
            <Button size="sm" variant="tomato" onClick={() => change(false)}>Delete sketch</Button>
          </>
        ) : undefined}
      />
    </>
  );
}

const meta = {
  title: "Feedback/Dialog",
  component: Dialog,
  args: {
    open: false,
    onOpenChange: () => {},
    title: "Sketch details",
    description: "Cat in a teacup, drawn in pencil on notebook paper.",
  },
  render: (args) => <Demo {...args} key={String(args.open)} />,
} satisfies Meta<typeof Dialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Closed: Story = {};
export const Open: Story = { args: { open: true } };
export const AlertConfirmation: Story = {
  args: { open: true, variant: "alert", title: "Delete this sketch?", description: "This will delete the sketch from your notebook." },
};

function SketchName(args: DialogProps) {
  const [open, setOpen] = useState(true);
  const field = useRef<HTMLInputElement>(null);
  return (
    <>
      <Button aria-haspopup="dialog" onClick={() => setOpen(true)}>Name sketch</Button>
      <Dialog {...args} open={open} onOpenChange={setOpen} initialFocusRef={field}>
        <label>
          Sketch name <input ref={field} defaultValue="Cat in a teacup" />
        </label>
      </Dialog>
    </>
  );
}

export const CustomInitialFocus: Story = {
  args: { title: "Name your sketch", description: undefined, closeLabel: "Done" },
  render: (args) => <SketchName {...args} />,
};

export const Scrollable: Story = {
  args: {
    title: "Notebook contents",
    description: undefined,
    open: true,
    children: (
      <ol>
        {Array.from({ length: 30 }, (_, index) => <li key={index}>Sketch {index + 1}</li>)}
      </ol>
    ),
  },
};

export const ReducedMotion: Story = {
  args: { open: true },
  decorators: [(Story) => <PlopProvider reducedMotion="always" toaster={false}><Story /></PlopProvider>],
};
