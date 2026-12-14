import { useState } from "react";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToStaticMarkup } from "react-dom/server";
import { renderWithPlop } from "../../test/render";
import { PlopProvider } from "../PlopProvider/PlopProvider";
import { Accordion, AccordionItem, type AccordionProps } from "./Accordion";

function Disclosures(props: Omit<AccordionProps, "children">) {
  return (
    <Accordion {...props}>
      <AccordionItem value="first" summary="First question">First answer</AccordionItem>
      <AccordionItem value="second" summary="Second question">Second answer</AccordionItem>
    </Accordion>
  );
}

function details(summary: string) {
  return screen.getByText(summary).closest("details")!;
}

describe("Accordion", () => {
  it("tabs through the native summaries in document order", async () => {
    const user = userEvent.setup();
    renderWithPlop(<Disclosures />);
    await user.tab();
    expect(details("First question").querySelector("summary")).toHaveFocus();
    await user.tab();
    expect(details("Second question").querySelector("summary")).toHaveFocus();
    await user.tab({ shift: true });
    expect(details("First question").querySelector("summary")).toHaveFocus();
  });

  it("exposes native groups and folded content in server-rendered HTML", () => {
    const html = renderToStaticMarkup(<><Disclosures defaultValue={["first", "second"]} /><Disclosures type="multiple" defaultValue={["first", "second"]} /></>);
    const page = new DOMParser().parseFromString(html, "text/html");
    const [first, second, third, fourth] = Array.from(page.querySelectorAll("details"));
    if (!first || !second || !third || !fourth) throw new Error("Expected four server-rendered disclosures.");
    expect(first.getAttribute("name")).toBeTruthy();
    expect(second.getAttribute("name")).toBe(first.getAttribute("name"));
    expect(first.open).toBe(true);
    expect(second.open).toBe(false);
    expect(second.textContent).toContain("Second answer");
    expect(third.hasAttribute("name")).toBe(false);
    expect(third.open && fourth.open).toBe(true);
  });

  it("reports an uncontrolled single switch once and preserves it across rerenders", async () => {
    const user = userEvent.setup();
    const changed = vi.fn();
    const { rerender } = renderWithPlop(<Disclosures defaultValue={["first"]} onValueChange={changed} />);
    await user.click(screen.getByText("Second question"));
    await waitFor(() => expect(changed).toHaveBeenCalledExactlyOnceWith(["second"]));
    expect(details("First question").open).toBe(false);
    rerender(<PlopProvider reducedMotion="always"><Disclosures defaultValue={["first"]} onValueChange={changed} /></PlopProvider>);
    expect(details("Second question").open).toBe(true);
    await user.click(screen.getByText("Second question"));
    await waitFor(() => expect(changed).toHaveBeenLastCalledWith([]));
  });

  it("supports multiple controlled panels and reports each accepted change", async () => {
    const user = userEvent.setup();
    const changed = vi.fn();
    function Controlled() {
      const [value, setValue] = useState(["second"]);
      return <Disclosures type="multiple" value={value} onValueChange={(next) => { changed(next); setValue(next); }} />;
    }
    renderWithPlop(<Controlled />);
    await user.click(screen.getByText("First question"));
    await waitFor(() => expect(changed).toHaveBeenCalledExactlyOnceWith(["first", "second"]));
    expect(details("First question").open && details("Second question").open).toBe(true);
    await user.click(screen.getByText("Second question"));
    await waitFor(() => expect(changed).toHaveBeenLastCalledWith(["first"]));
    expect(details("Second question").open).toBe(false);
  });

  it("restores controlled panels when a toggle is declined and accepts prop changes", async () => {
    const user = userEvent.setup();
    const changed = vi.fn();
    const { rerender } = renderWithPlop(<Disclosures value={["first"]} onValueChange={changed} />);
    await user.click(screen.getByText("Second question"));
    await waitFor(() => expect(changed).toHaveBeenCalledExactlyOnceWith(["second"]));
    expect(details("First question").open).toBe(true);
    expect(details("Second question").open).toBe(false);

    rerender(<PlopProvider reducedMotion="always"><Disclosures value={["second"]} onValueChange={changed} /></PlopProvider>);
    expect(details("First question").open).toBe(false);
    expect(details("Second question").open).toBe(true);
    expect(changed).toHaveBeenCalledTimes(1);
  });

  it("keeps nested single groups independent", async () => {
    const user = userEvent.setup();
    const outerChange = vi.fn();
    const innerChange = vi.fn();
    renderWithPlop(
      <Accordion defaultValue={["outer"]} onValueChange={outerChange}>
        <AccordionItem value="outer" summary="Outer question">
          <Disclosures defaultValue={["first"]} onValueChange={innerChange} />
        </AccordionItem>
      </Accordion>,
    );
    expect(details("Outer question").getAttribute("name")).not.toBe(details("First question").getAttribute("name"));
    await user.click(screen.getByText("Second question"));
    await waitFor(() => expect(innerChange).toHaveBeenCalledExactlyOnceWith(["second"]));
    expect(details("Outer question").open).toBe(true);
    expect(outerChange).not.toHaveBeenCalled();
  });
});
