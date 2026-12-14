import { useState } from "react";
import { Accordion, AccordionItem, PlopProvider, type AccordionProps } from "@plop-ui/react";
import type { Meta, StoryObj } from "@storybook/react";

const items = [
  <AccordionItem key="paper" value="paper" summary="Which paper should I use?">
    Notebook paper gives you a light grid to sketch on.
  </AccordionItem>,
  <AccordionItem key="pencil" value="pencil" summary="Can I use a pencil?">
    A soft pencil gives you a darker line that is easy to erase.
  </AccordionItem>,
];

const meta = {
  title: "Display/Accordion",
  component: Accordion,
  args: { children: items },
  parameters: { layout: "padded" },
} satisfies Meta<typeof Accordion>;

export default meta;
type Story = StoryObj<typeof meta>;

export const SingleClosed: Story = {};
export const SingleOpen: Story = { args: { defaultValue: ["paper"] } };
export const MultipleClosed: Story = { args: { type: "multiple" } };
export const MultipleOpen: Story = { args: { type: "multiple", defaultValue: ["paper", "pencil"] } };

function ControlledAccordion({ value: initial = [], ...props }: AccordionProps) {
  const [value, setValue] = useState<readonly string[]>(initial);
  return <Accordion {...props} value={value} onValueChange={setValue} />;
}

export const ControlledSingle: Story = {
  args: { value: ["paper"] },
  render: (args) => <ControlledAccordion {...args} />,
};
export const ControlledMultiple: Story = {
  args: { type: "multiple", value: ["paper", "pencil"] },
  render: (args) => <ControlledAccordion {...args} />,
};

export const Focused: Story = {
  play: async ({ canvasElement }) => {
    canvasElement.querySelector("summary")?.focus();
  },
};

export const ReducedMotion: Story = {
  args: { defaultValue: ["paper"] },
  decorators: [(Story) => <PlopProvider reducedMotion="always"><Story /></PlopProvider>],
};
