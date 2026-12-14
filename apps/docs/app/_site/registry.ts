import type props from "../_generated/props.json";

type PropsName = keyof typeof props;

export interface ComponentDoc {
  title: string;
  group: string;
  /** "Client component", "Server Component", … shown as tape badges. */
  badges: string[];
  lede: string;
  code: string;
  tables: Array<{ of: PropsName; inheritedFrom?: string }>;
  do: string;
  dont: string;
  a11y: string[];
  /** GitHub logins of the outside contributors who built it, credited under the title. */
  contributors?: string[];
}

const AA = "WCAG AA";
const V01 = "Since v0.1";

export const COMPONENT_DOCS: Record<string, ComponentDoc> = {
  dialog: {
    title: "Dialog",
    group: "Feedback",
    badges: ["Client component", AA],
    lede: "A sheet of paper that lands over the page. A native modal keeps focus inside, dims the surface, and hands focus back when it closes.",
    code: `"use client";

import { useRef, useState } from "react";
import { Button, Dialog } from "@plop-ui/react";

export function DeleteSketch({ onDelete }) {
  const [open, setOpen] = useState(false);
  const trigger = useRef(null);

  return (
    <>
      <Button ref={trigger} aria-haspopup="dialog" onClick={() => setOpen(true)}>
        Delete sketch
      </Button>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        returnFocusRef={trigger}
        variant="alert"
        title="Delete this sketch?"
        description="This will delete the sketch from your notebook."
        actions={
          <>
            <Button variant="plain" onClick={() => setOpen(false)}>Cancel</Button>
            <Button variant="tomato" onClick={() => {
              setOpen(false);
              onDelete();
            }}>Delete sketch</Button>
          </>
        }
      />
    </>
  );
}`,
    tables: [{ of: "Dialog" }],
    do: "Use a short title and place the least destructive action first in a confirmation. Keep the dialog mounted and toggle open.",
    dont: "Use an alert dialog for optional information or put focus on Delete when the confirmation opens.",
    a11y: [
      "The browser moves focus into the native modal and makes the page behind it inert. Tab and Shift+Tab move between available controls, and Escape requests dismissal.",
      "The heading supplies the accessible name. A brief description is announced with it. Use alert for an important message that needs an immediate response.",
      "Pass initialFocusRef when a specific element should receive focus. If the trigger disappears or becomes disabled on confirmation, use returnFocusRef to direct focus to a remaining control.",
      "The paper moves as it appears and uses an opacity-only fade when reduced motion is enabled.",
    ],
  },
  accordion: {
    title: "Accordion",
    group: "Display",
    badges: ["Client component", AA],
    lede: "Fold related content into paper flaps with a hand-drawn chevron. Native disclosures keep answers available in the page and work before JavaScript loads.",
    code: `import { Accordion, AccordionItem } from "@plop-ui/react";

<Accordion type="single" defaultValue={["install"]}>
  <AccordionItem value="install" summary="How do I install it?">
    Run pnpm add @plop-ui/react.
  </AccordionItem>
  <AccordionItem value="license" summary="What is the license?">
    PlopUI uses the MIT License.
  </AccordionItem>
</Accordion>

// In a client component, control the open items with useState<string[]>([]).
<Accordion type="multiple" value={openItems} onValueChange={setOpenItems}>
  <AccordionItem value="install" summary="How do I install it?">
    Run pnpm add @plop-ui/react.
  </AccordionItem>
  <AccordionItem value="license" summary="What is the license?">
    PlopUI uses the MIT License.
  </AccordionItem>
</Accordion>`,
    tables: [{ of: "Accordion", inheritedFrom: "<div>" }, { of: "AccordionItem", inheritedFrom: "<details>" }],
    do: "Use short, specific questions or headings. Choose multiple mode when readers may want to compare answers side by side.",
    dont: "Hide information readers need immediately or put a link or button inside a summary. Put actions in the panel body.",
    a11y: [
      "Tab moves between summaries and any focusable content in open panels. Enter or Space toggles the focused summary.",
      "The native details and summary elements expose the open state to assistive technology. Compatible browsers reveal folded text from Find in Page.",
      "Panels animate open where the browser supports intrinsic size interpolation. Reduced motion makes the panel and chevron switch instantly.",
    ],
  },
  pagination: {
    title: "Pagination",
    group: "Navigation",
    badges: ["Server-compatible", AA],
    lede: "Page numbers as small stickers. The current page is inked in; long runs leave a little ellipsis between the pages that matter. Uses the same paper edge, seeded tilt and press feedback as Button.",
    code: `import { Pagination } from "@plop-ui/react";

// Links: href is evaluated on the server; each destination is a real anchor.
<Pagination page={3} pageCount={20} href={(page) => \`/articles?page=\${page}\`} />

// Buttons: use inside a client component with your own state.
<Pagination page={page} pageCount={20} onPageChange={setPage} />

// Next.js stays in your app:
<Pagination page={page} pageCount={20} as={Link} href={(page) => \`/articles?page=\${page}\`} />

// Tight spaces: "2 of 17" between Previous and Next. Add First/Last for long lists.
<Pagination variant="compact" showEnds page={page} pageCount={17} onPageChange={setPage} />

// While the next page fetches, its sticker shows a spinner.
<Pagination page={page} pageCount={20} loading={isFetching} onPageChange={setPage} />`,
    tables: [{ of: "Pagination", inheritedFrom: "<nav>" }],
    do: "Use links for destinations that have a URL; use buttons for local lists. Keep page controlled by the same state that selects your results.",
    dont: "Use arrow-key widget navigation or focus a different page after every click. Tab, Enter and Space already work through native links and buttons.",
    a11y: [
      "A nav labelled Pagination contains native buttons or links. Override aria-label when you show more than one pagination landmark.",
      "The selected page has aria-current=page and an ink fill. Numbered controls have names like Page 3; getPageLabel can translate them.",
      "Previous and Next are disabled at the bounds. Disabled link destinations render as native disabled buttons without href.",
      "Ellipses are decorative and have no tab stop. Large page counts render a bounded window rather than every page.",
      "The compact variant reads its count as plain text in the nav; formatCount translates it. First and Last are disabled at the ends, like Previous and Next.",
      "loading sets aria-busy on the nav. The current page becomes a busy button whose spinner says loadingLabel; other pages stay usable, so the latest pick wins.",
      "Controls are at least 44px tall and wrap in narrow containers. Reused Button styles provide token contrast, focus, press feedback and reduced-motion handling.",
    ],
  },
  slider: {
    contributors: ["glaucusec"],
    title: "Slider",
    group: "Inputs",
    badges: ["Client component", AA],
    lede: "A marker stroke with a mustard sticker to grab. The thumb squishes into the paper when pressed and springs back on release; a native range input does the work underneath.",
    code: `import { Slider } from "@plop-ui/react";

<Slider label="Pencil pressure" defaultValue={40} showValue />
<Slider label="Radius" min={0} max={2} step={0.1}
  value={radius} onValueChange={setRadius}
  showValue formatValue={(v) => \`\${v}×\`} />
<Slider label="Volume" defaultValue={60} disabled showValue />

// A colored marker fill, and ruler ticks at every step:
<Slider label="Spice" min={0} max={5} defaultValue={3} tone="tomato" ticks showValue />`,
    tables: [{ of: "Slider", inheritedFrom: '<input type="range">' }],
    do: "Use it for approximate adjustments like volume, pressure or corner radius. Give every slider a visible label; use formatValue to explain units.",
    dont: "Use a slider for precise data entry or implement a second keyboard interaction. The native range already handles arrows, Home and End.",
    a11y: [
      "A native input type=range with an associated visible label. min, max and step define its values; the last step never exceeds max.",
      "Tab focuses the input. Arrow keys adjust it and Home/End reach the bounds using the browser's built-in behavior.",
      "formatValue sets aria-valuetext even when showValue is false. The visible value is decorative, avoiding duplicate live announcements.",
      "A 44px-high input supports pointer and touch dragging. Disabled sliders leave the tab order; name and form work with native forms.",
      "Ruler ticks and the fill color are decorative and hidden from screen readers; the value is announced by the native input.",
      "Surface text tokens keep labels readable in all light/dark surfaces. Reduced motion removes thumb transforms and transitions; forced colors restore the native range appearance.",
    ],
  },
  "number-stepper": {
    contributors: ["luxmoncoeur"],
    title: "NumberStepper",
    group: "Inputs",
    badges: ["Client component", AA],
    lede: "A quantity stepper for carts and counters: the number sits on a tilted scrap of paper between two small round stickers, − and +. A native number input does the work underneath.",
    code: `import { NumberStepper } from "@plop-ui/react";

<NumberStepper label="Quantity" min={1} max={9} defaultValue={2} />

// A cart row: controlled, small, with the label kept for screen readers only.
<NumberStepper label="Quantity of Matcha latte" hideLabel size="sm"
  min={1} max={9} value={qty} onValueChange={setQty} />

// At 1, − turns into a trash button. The row unmounts after onRemove: move focus to the next row.
<NumberStepper label="Quantity of Matcha latte" hideLabel size="sm"
  min={1} max={9} value={qty} onValueChange={setQty}
  removeLabel="Remove Matcha latte" removedMessage="Matcha latte removed"
  onRemove={() => { removeRow("latte"); focusNextRow(); }} />

// Bigger steps; End jumps to max.
<NumberStepper label="Tea bags" min={0} max={100} step={10} defaultValue={20} />`,
    tables: [{ of: "NumberStepper", inheritedFrom: '<input type="number">' }],
    do: "Use it for small whole quantities, like items in a cart or guests at a table. Set min and max so − and + know when to stop, and give each one a label that says what it counts. In a cart, pass onRemove so − becomes a trash button at the minimum.",
    dont: "Use it for large or imprecise ranges (use Slider) or for values that aren't counts, like phone numbers or PINs (use TextField).",
    a11y: [
      "A native input type=number with a visible label, so it is announced as a spinbutton with its value. hideLabel keeps the label for screen readers in tight rows.",
      "ArrowUp and ArrowDown change it by step; Home and End jump to min and max. Enter or leaving the field clamps and snaps what was typed.",
      "The − and + buttons are named after the label (\"Increase Quantity of Matcha latte\"), point at the input with aria-controls, and disable at the limits.",
      "When a focused button disables at a limit, focus moves to the input instead of the page. Button presses announce the new value through a polite live region.",
      "With onRemove, − turns into a native trash button at min (named by removeLabel, default \"Remove item\") instead of disabling. It is the same button, so keyboard focus stays on it when it swaps.",
      "Pressing trash announces removedMessage (default \"Item removed\") through a polite region on the page body, so it is still read when the row unmounts.",
      "The trash button turns tomato on hover and press; the color is never the only signal (the icon and name change too).",
      "After onRemove the row usually unmounts and focus would drop to the page: move it somewhere sensible, like the next row's stepper or the cart heading.",
      "Every target is at least 44px at both sizes (48px −, + and trash buttons, 44px input); name, disabled, readOnly and form reset work like any input.",
      "Surface text tokens keep the label readable on all five surfaces in light and dark. Reduced motion stops the outline boil and highlighter swipe.",
    ],
  },
  breadcrumb: {
    contributors: ["glaucusec"],
    title: "Breadcrumb",
    group: "Navigation",
    badges: ["Client component", AA],
    lede: "A trail of hand-drawn chevrons from home to here. Intermediate pages tuck behind an ellipsis in narrow containers; reveal them with a click, Enter or Space.",
    code: `import { Breadcrumb } from "@plop-ui/react";
import Link from "next/link"; // Only in your app; optional for plain anchors.

<Breadcrumb as={Link} items={[
  { label: "Home", href: "/" },
  { label: "Docs", href: "/docs/what-is-plopui" },
  { label: "Breadcrumb" },
]} />

// Keep every ancestor visible even in narrow containers:
<Breadcrumb collapse={false} items={[
  { label: "Home", href: "/" },
  { label: "Current page" },
]} />`,
    tables: [{ of: "Breadcrumb", inheritedFrom: "<nav>" }],
    do: "List locations in hierarchy order. The last item is always the current page. Set href on ancestors; omit it for a non-navigable category.",
    dont: "Use breadcrumbs as browsing history, or replace primary navigation with them.",
    a11y: [
      "Native nav with aria-label=Breadcrumb and an ordered list. Override aria-label when more than one trail is present.",
      "The final item has aria-current=page and never renders as a link, even if given an href.",
      "Marker separators are decorative and hidden from screen readers. Tab visits ancestor links; Enter follows them.",
      "Below 520px of container width, a labelled button reveals intermediate items with Enter or Space. It keeps focus and reports aria-expanded.",
      "Surface text and focus tokens work across all five surfaces in light and dark. There is no animation, including under reduced motion.",
    ],
  },
  button: {
    title: "Button",
    group: "Actions",
    badges: ["Client component", AA, V01],
    lede: "The hero sticker. Peels on hover, squishes on press, springs back. Add a buddy for the one action that matters most on a screen, and a burst for the presses worth celebrating.",
    code: `import { Button, ButtonLink } from "@plop-ui/react";

<Button variant="ink" size="lg" buddy>Post sketch</Button>
<ButtonLink href="/start" size="lg" buddy="peek">Get started</ButtonLink> {/* buddy pops up on hover or focus */}
<Button shadow="stripes">Crayon shadow</Button>   {/* or "solid", "outline", "none"; default "soft" */}
<Button variant="mint" burst>Mark as shipped</Button>   {/* bursts are off until you ask: true picks confetti */}
<Button variant="tomato" burst>Delete</Button>   {/* ...or a poof of dust and a head-shake on tomato */}
<Button burst="stars">You did it</Button>   {/* celebrate: "confetti" | "stars" | "sparkle" | "hearts" */}
<Button burst="zap">Try again</Button>   {/* went wrong (shakes too): "poof" | "zap" | "drops" */}

<Button>Save changes</Button>
<Button variant="periwinkle">Add note</Button>
<Button variant="mint">Mark as shipped</Button>
<Button variant="tomato" loading={cancelling}>Delete draft</Button>
<Button variant="plain">Skip for now</Button>

// Navigates instead: same sticker, rendered as a link
<ButtonLink href="/docs" as={Link}>Get started</ButtonLink>`,
    tables: [
      { of: "Button", inheritedFrom: "<button>" },
      { of: "ButtonLink", inheritedFrom: "<a>" },
    ],
    do: "Give the buddy to one action per screen, the one people came to do.",
    dont: "Line up several tomato buttons. Destructive stands out because it's rare.",
    a11y: [
      "A native button element, so it works with any keyboard and screen reader.",
      "Space and Enter both show the press, and focus draws a dashed cut-here line.",
      "Text on every color passes WCAG AA through its contrast role.",
      "Reduced motion turns off the peel, boil and ink burst; the state change still shows.",
    ],
  },
  "icon-button": {
    title: "IconButton",
    group: "Actions",
    badges: ["Client component", AA, V01],
    lede: "A round sticker with just an icon. The label is required, so it can never ship without a name.",
    code: `import { IconButton, PhoneIcon, PlusIcon } from "@plop-ui/react";

<IconButton icon={<PlusIcon />} label="New sketch" variant="mustard" />
<IconButton icon={<PhoneIcon />} label="Start SOS call" variant="tomato" />

// Hand-drawn icons in the same marker line:
// PlusIcon CloseIcon CheckIcon CopyIcon LinkIcon SearchIcon ArrowDownIcon ArrowRightIcon
// ExternalIcon MenuIcon PinIcon PhoneIcon BellIcon HapticsIcon SoundIcon (both take \`off\`)`,
    tables: [{ of: "IconButton", inheritedFrom: "<button>" }],
    do: "Use it for actions everyone already recognizes: call, close, add.",
    dont: "Hide an unusual action behind an icon. If it needs explaining, use a Button.",
    a11y: ["label becomes aria-label; leaving it out is a TypeScript error.", "The icon is hidden from screen readers.", "Same keyboard, focus and press behavior as Button."],
  },
  tooltip: {
    title: "Tooltip",
    group: "Actions",
    badges: ["Client component", AA, V01],
    lede: "A speech bubble that pops out of whatever it explains. Opens on hover and keyboard focus.",
    code: `import { Tooltip, IconButton, InfoIcon } from "@plop-ui/react";

<Tooltip content="Priority sets who gets paged first.">
  <IconButton icon={<InfoIcon />} label="What does priority do?" />
</Tooltip>`,
    tables: [{ of: "Tooltip" }],
    do: "Explain something short that people can do without: a sentence, at most.",
    dont: "Put the only copy of important information in a tooltip. Touch screens can't hover.",
    a11y: ["role=\"tooltip\", linked with aria-describedby.", "Opens on hover and keyboard focus; Escape closes it without moving focus.", "The trigger must be focusable."],
  },
  switch: {
    title: "Switch",
    group: "Inputs",
    badges: ["Client component", AA, V01],
    lede: "The knob is a little face. It sleeps when off and wakes up when you flip it on.",
    code: `import { Switch } from "@plop-ui/react";

<Switch checked={sharing} onCheckedChange={setSharing} color="mint">
  Share live location
</Switch>`,
    tables: [{ of: "Switch" }],
    do: "Use it for settings that take effect right away.",
    dont: "Use it inside a form that needs a Save button. That's a Checkbox.",
    a11y: ["Built on the Radix Switch: role=\"switch\" with aria-checked.", "Clicking the label toggles it; Space and Enter work from the keyboard.", "On and off also show in the knob's position and face, not only color."],
  },
  checkbox: {
    title: "Checkbox",
    group: "Inputs",
    badges: ["Client component", AA, V01],
    lede: "The tick is drawn in one stroke and overshoots the box, like a pen would.",
    code: `import { Checkbox } from "@plop-ui/react";

<Checkbox checked={all} indeterminate={some} onCheckedChange={toggleAll}>Everyone</Checkbox>
<Checkbox tickColor="var(--plop-leaf)">Weekly digest, by email</Checkbox>`,
    tables: [{ of: "Checkbox", inheritedFrom: "<input>" }],
    do: "Group related checkboxes in a fieldset with a legend.",
    dont: "Use a single checkbox for an on/off setting that applies immediately. That's a Switch.",
    a11y: ["A real <input type=\"checkbox\">: forms, keyboard and screen readers just work.", "indeterminate sets the input's own state and aria-checked=\"mixed\".", "Focus draws a dashed outline around the box."],
  },
  radio: {
    title: "RadioGroup",
    group: "Inputs",
    badges: ["Client component", AA, V01],
    lede: "Radios fill with an ink blob. A fieldset of real radio inputs.",
    code: `import { RadioGroup, Radio } from "@plop-ui/react";

<RadioGroup legend="Priority" defaultValue="medium">
  <Radio value="low">Low</Radio>
  <Radio value="medium" dotColor="var(--plop-mustard)">Medium</Radio>
  <Radio value="high" dotColor="var(--plop-tomato)">High, page everyone</Radio>
</RadioGroup>`,
    tables: [{ of: "RadioGroup" }, { of: "Radio" }],
    do: "Use it for 2 to 5 choices people should see all at once.",
    dont: "Leave a group with nothing selected when one answer is the sensible default.",
    a11y: ["A <fieldset> and <legend> holding native radios.", "Arrow keys move between options, as with any radio group."],
  },
  select: {
    contributors: ["matheussilvano"],
    title: "Select & MultiSelect",
    group: "Inputs",
    badges: ["Client component", AA, "New"],
    lede: "Pick one or pick many from a taped paper sheet. The trigger has the fields' wobbly marker outline and boils while open, picks get a tick that draws itself in, and in a MultiSelect every pick sticks onto the trigger as washi tape. Add a search box for long lists, like a people picker.",
    code: `import { MultiSelect, Select } from "@plop-ui/react";

<Select
  label="Brush"
  options={[
    { value: "pencil", label: "Pencil", hint: "Light and scratchy", lead: { dot: "periwinkle" } },
    { value: "marker", label: "Marker", hint: "Bold and a bit wobbly", lead: { dot: "mustard" } },
  ]}
  value={brush}
  onValueChange={setBrush}
/>

// A people picker: searchable, grouped, with doodle faces
<Select label="Collaborator" searchable searchLabel="Find a friend" options={friends} />
// friends: [{ value: "rosa", label: "Rosa Santos", hint: "Illustrator", group: "Online", lead: { avatar: "Rosa Santos", status: "online" } }, …]

<MultiSelect label="Tags" options={tags} value={picked} onValueChange={setPicked} />
// tags: [{ value: "wild", label: "Wild idea", tone: "tomato" }, …]  each pick becomes a strip of tape

<Select label="Paper" options={papers} error="Pick a paper before you post." />
<Select label="Collaborator" options={[]} loading />

// In a plain <form> or a Server Action: name puts the value in the form data
<form action={post}>
  <Select label="Brush" name="brush" options={brushes} />       {/* formData.get("brush") */}
  <MultiSelect label="Tags" name="tags" options={tags} />       {/* formData.getAll("tags") */}
</form>`,
    tables: [{ of: "Select" }, { of: "MultiSelect" }],
    do: "Use it for 6 or more choices, or when space is tight. Turn on searchable once a list gets long enough to scroll.",
    dont: "Hide 2 to 5 choices people should compare at a glance; a RadioGroup shows them all at once.",
    a11y: [
      "The trigger is a button with aria-haspopup=\"listbox\"; the sheet is a listbox of options with aria-selected, and aria-multiselectable in a MultiSelect.",
      "Arrows move (disabled options are skipped), Home and End jump, a typed letter jumps, Enter or Space picks, Escape closes and puts focus back on the trigger, Tab closes.",
      "Picked is never color alone: a tick, or a ticked box, draws in. Errors are read as the trigger's description.",
      "With searchable on, a combobox at the top keeps focus while arrows move through the matches.",
    ],
  },
  "text-field": {
    title: "TextField",
    group: "Inputs",
    badges: ["Server or client", AA, V01],
    lede: "Focus swipes a highlighter across the label and makes the outline boil. Errors switch to tomato ink and say how to fix it.",
    code: `import { TextField, TextArea } from "@plop-ui/react";

<TextField label="Artist name" hint="Optional. Anonymous sketches are fine." />
<TextField label="Title" error="Give your sketch a title, even a silly one." />
<TextArea label="What happened?" placeholder="Write it like you'd say it on the phone." />`,
    tables: [
      { of: "TextField", inheritedFrom: "<input>" },
      { of: "TextArea", inheritedFrom: "<textarea>" },
    ],
    do: "Write errors that say how to fix the problem, not just that there is one.",
    dont: "Use the placeholder as the label. It disappears as soon as someone types.",
    a11y: ["A real <label> for every field; the label prop is required.", "Hints and errors are linked with aria-describedby; errors set aria-invalid.", "Errors carry an icon and words, never color alone."],
  },
  tag: {
    title: "Tag",
    group: "Display",
    badges: ["Server Component", AA, V01],
    lede: "Status labels are strips of washi tape. Removable tags peel off when you dismiss them.",
    code: `import { Tag } from "@plop-ui/react";

<Tag status="critical">Wild idea</Tag>
<Tag tone="mustard" pattern="dots">In progress</Tag>
<Tag onRemove={() => clear("doodles")}>Doodles</Tag>`,
    tables: [{ of: "Tag" }],
    do: "Write the status in the label. The color only repeats it.",
    dont: "Use tags as buttons. Removable tags have a separate × button for that.",
    a11y: ["Status is always in the text; the color only repeats it.", "The remove button is named \"Remove <label>\".", "After removing, focus moves to the next tag (or the previous one)."],
  },
  avatar: {
    title: "Avatar",
    group: "Display",
    badges: ["Server Component", AA, V01],
    lede: "Doodle faces generated from a name, so the same person always gets the same face. Real photos can drop in too.",
    code: `import { Avatar, AvatarStack } from "@plop-ui/react";

<Avatar name="Jun Reyes" status="online" />
<Avatar name="Ana Cruz" status="busy" statusLabel="on a call" />
<AvatarStack names={crew} max={3} />`,
    tables: [{ of: "Avatar" }, { of: "AvatarStack" }],
    do: "Pass the person's real name, so the face and the accessible name match.",
    dont: "Rely on the status dot alone. Its meaning is part of the name for a reason.",
    a11y: ["role=\"img\" named after the person; the status joins the name (\"Jun Reyes, online\").", "Stacks are named \"Rosa, Jun, Ana and 4 more\"."],
  },
  cards: {
    title: "Cards",
    group: "Display",
    badges: ["Server Component", AA, V01],
    lede: "Three paper objects for three jobs: a ticket stub for queue items, a taped unit card for people, a sticky note for quick context.",
    code: `import { TicketCard, UnitCard, UnitCardRow, StickyNote, Eta, Tag, Avatar } from "@plop-ui/react";

<TicketCard meta="Sketch #1042, 9:14 AM" title="Cat in a teacup" stub="Open">…</TicketCard>
<UnitCard name="Jun Reyes" subtitle="Animator" avatar={<Avatar name="Jun Reyes" />}>
  <UnitCardRow><Tag status="en-route">In progress</Tag><Eta value={6} unit="min left" /></UnitCardRow>
</UnitCard>
<StickyNote footer="Added by Ana">Try the mint on the button.</StickyNote>`,
    tables: [
      { of: "TicketCard", inheritedFrom: "<article>" },
      { of: "UnitCard", inheritedFrom: "<article>" },
      { of: "StickyNote", inheritedFrom: "<aside>" },
    ],
    do: "Keep one job per card: a queue item, a person, or a note.",
    dont: "Nest cards inside cards. Paper on paper on paper gets hard to read.",
    a11y: ["Tickets and unit cards are <article>s with real headings (level 3 by default).", "Sticky notes are <aside>s."],
  },
  tabs: {
    title: "Tabs",
    group: "Display",
    badges: ["Client component", AA, V01],
    lede: "Index-card dividers. The active one comes forward and joins the page. Arrow keys move between them.",
    code: `import { Tabs, TabList, Tab, TabPanel, Count } from "@plop-ui/react";

<Tabs defaultValue="active">
  <TabList label="Your sketches">
    <Tab value="active" badge={<Count label="3 active" size="sm">3</Count>}>Active</Tab>
    <Tab value="resolved">Shipped</Tab>
  </TabList>
  <TabPanel value="active">…</TabPanel>
  <TabPanel value="resolved">…</TabPanel>
</Tabs>`,
    tables: [{ of: "Tabs" }, { of: "TabList" }, { of: "Tab" }],
    do: "Use tabs to switch between views of the same thing.",
    dont: "Use tabs as steps in a process. People can't tell they have to visit each one.",
    a11y: ["The WAI-ARIA tabs pattern: tablist, tabs with aria-selected and aria-controls, tabpanels.", "Roving tabindex; Arrow keys, Home and End move and select."],
  },
  badges: {
    title: "Count & StatusDot",
    group: "Display",
    badges: ["Server Component", AA, V01],
    lede: "Round count stickers and little status dots.",
    code: `import { Count, StatusDot } from "@plop-ui/react";

<Count label="3 unread">3</Count>
<StatusDot tone="busy">On a call</StatusDot>`,
    tables: [{ of: "Count" }, { of: "StatusDot" }],
    do: "Say what the number counts in the label: \"3 unread\".",
    dont: "Show a dot without its words.",
    a11y: ["A Count needs a label; a bare number says nothing.", "A StatusDot always has its words next to it."],
  },
  "status-timeline": {
    title: "StatusTimeline",
    group: "Feedback",
    badges: ["Server Component", AA, V01],
    lede: "Where a sketch is right now. Done steps get a cobalt tick, the current step boils, the rest are pencilled in.",
    code: `import { StatusTimeline } from "@plop-ui/react";

<StatusTimeline
  steps={["Sketched", "Inked", "Colored", "Shipped"]}
  times={["9:02 AM", "9:04 AM", "6 min away", "Waiting"]}
  current={2}
/>`,
    tables: [{ of: "StatusTimeline" }],
    do: "Keep it to 3 to 6 steps people would say out loud.",
    dont: "Use it for a form wizard. It shows where something is, not where you are.",
    a11y: ["An <ol> with aria-current=\"step\" on the current step.", "Each step's status is written in text (\"done\", \"current step\", \"not started\").", "A Server Component: no client JavaScript."],
  },
  loading: {
    title: "Loading states",
    group: "Feedback",
    badges: ["Server Components", AA, "New"],
    lede: "Spinners, progress, skeletons and the in-between states nobody designs until it's too late. Drawn by hand, honest about time, quiet for screen readers and still under reduced motion.",
    code: `import { Button, Loader, Progress, ProgressRing, Skeleton, SkeletonText, Spinner, useDelayedLoading } from "@plop-ui/react";

<Spinner label="Loading sketches" />
<Spinner kind="dots" showLabel label="Saving your board" />
<Button loading={isSending} loadingLabel="Sending">Send report</Button>

<Progress label="Syncing reports" value={4} max={10} valueText="4 of 10" />
<Progress label="Finding the closest unit" indeterminate />
<ProgressRing label="Uploading photos" value={64} />

<section aria-busy={isLoading}>{isLoading ? <SkeletonText lines={3} /> : <Note />}</section>

// Built in: one prop, no custom CSS.
<TicketCard loading title="" />
<Select label="Brush" options={[]} loading />
<Avatar name="Rosa Santos" loading />
<TabPanel value="drafts" loading />

<Loader label="Loading the crew" slowAfter={4000} onCancel={stop} />
<Loader variant="card" paper="dots" label="Pressing your page" onClose={close} />
const showSpinner = useDelayedLoading(isPending);`,
    tables: [{ of: "Spinner" }, { of: "Progress" }, { of: "ProgressRing" }, { of: "Skeleton" }, { of: "SkeletonText" }, { of: "Loader" }, { of: "TabPanel" }],
    do: "Under 300 ms show nothing (useDelayedLoading). Up to a few seconds, a spinner. A second or more for a layout, skeletons. When you know how far along it is, Progress. Past a few seconds, say why and offer Cancel.",
    dont: "Spin forever in silence, or trap someone in a full-page wait with no way out.",
    a11y: [
      "Spinner is role=\"status\" with its label read out once; every drawing is aria-hidden.",
      "Progress and ProgressRing are role=\"progressbar\" with value, min, max and aria-valuetext; indeterminate bars leave the value out.",
      "Skeletons are aria-hidden: put aria-busy=\"true\" on the region that's loading and drop it when the content lands.",
      "Loader's slow note is its own status, read out when it appears; Cancel and Close are real buttons.",
      "Buttons keep their size and focus while loading and set aria-busy.",
      "Every loop is a transform or opacity change the compositor runs, so a page full of loaders stays smooth. Under reduced motion drawings hold still and three dots fade.",
    ],
  },
  callout: {
    title: "Callout",
    group: "Feedback",
    badges: ["Server Component", AA, V01],
    lede: "A strip torn off a pad. Use it for things people need to know before they act, not for decoration.",
    code: `import { Callout, Button } from "@plop-ui/react";

<Callout tone="warn" title="Not saved yet">
  Save your sketch before you close the tab.
</Callout>
<Callout tone="error" title="Couldn't reach the server" action={<Button size="sm" variant="plain">Try again</Button>}>
  Your sketch is saved on this device.
</Callout>`,
    tables: [{ of: "Callout" }],
    do: "Put the callout right before the action it's about.",
    dont: "Stack callouts at the top of a page. People stop reading them.",
    a11y: ["Every tone has an icon and a title; color only repeats it.", "Pass role=\"alert\" for errors that need attention right away."],
  },
  toast: {
    title: "Toast",
    group: "Feedback",
    badges: ["Client component", AA, V01],
    lede: "Slaps onto the bottom of the screen like a stamp, then lifts off after a few seconds. The wash behind it takes its kind (red for an error, green for success), and it can celebrate or wince when it lands.",
    code: `import { toast } from "@plop-ui/react";

toast.success("Sketch posted");
toast.error("Couldn't post. Saved for later.");
toast("Rosa liked your sketch", { duration: 6000 });

// A burst when it lands (off by default): true picks confetti for success,
// a poof of dust and a shake for error, a sparkle for info. Or name a style.
toast.success("All done!", { burst: true, buddy: "congrats" });
toast.error("Couldn't post", { burst: "zap" });

// Behind a live toast: a solid gradient wash (default), comic dots, or nothing.
<PlopProvider toastBackdrop="solid" />   // "dots" | "none"`,
    tables: [{ of: "Toast" }],
    do: "Confirm something that already happened: \"Sketch posted\".",
    dont: "Ask a question or hide a button in a toast. It disappears.",
    a11y: ["Shown in a polite live region (role=\"status\") rendered by PlopProvider.", "Stays 4 seconds by default; never the only place an important message appears."],
  },
  search: {
    title: "SearchField & CommandPalette",
    group: "Inputs",
    badges: ["Client component", AA, "New"],
    lede: "A search box with a wobbly marker outline that boils while it has focus, grouped results on a taped sheet, highlighter matches and keycap shortcuts. The same field powers a ⌘K command palette.",
    code: `import { CommandPalette, SearchField } from "@plop-ui/react";

<SearchField
  label="Search the sketchbook"
  shortcut="/"
  groups={[sketches, boards, people]}   // { id, label, items: [{ id, title, sub, meta, lead }] }
  recentKey="recent-searches"
  onSelect={(item) => open(item)}
/>

<CommandPalette groups={[pages, people]} emptyGroups={[actions]} onSelect={run} />  // ⌘K / Ctrl K`,
    tables: [{ of: "SearchField" }, { of: "CommandPalette" }],
    do: "Group results by kind and give each a lead (a face, a status dot, an icon) so people can scan without reading.",
    dont: "Hide the only way to reach a page inside the palette. It's a shortcut, not the map.",
    a11y: ["The input is a combobox: aria-expanded, aria-controls and aria-activedescendant follow the arrow keys.", "Enter opens the active (or first) result; Escape clears the text, then closes.", "The result count is announced in a polite live region; group headings are never focusable.", "The palette is a native <dialog>, so focus stays inside and Escape closes it."],
  },
  menu: {
    title: "Menu",
    group: "Actions",
    badges: ["Client component", AA, "New"],
    lede: "A sticker button that opens a short sheet of actions: hand-drawn icons, keycap hints, a dashed separator and one careful red item at the end. Use the round icon version at the end of a row.",
    code: `import { EditIcon, CopyIcon, Menu, MoreIcon, TrashIcon } from "@plop-ui/react";

<Menu
  label="Sketch actions"
  items={[
    { label: "Rename", icon: <EditIcon />, keys: ["E"], onSelect: rename },
    { label: "Duplicate", icon: <CopyIcon />, keys: ["Shift", "D"], onSelect: duplicate },
    "separator",
    { label: "Delete sketch", icon: <TrashIcon />, danger: true, onSelect: remove },
  ]}
/>

<Menu label="More actions" icon={<MoreIcon />} align="end" items={items} />`,
    tables: [{ of: "Menu" }],
    do: "Keep it to actions on one thing, with the destructive one last and red.",
    dont: "Use it for navigation or for picking a value; links belong in the page, values in a Select.",
    a11y: [
      "The trigger has aria-haspopup=\"menu\" and aria-expanded; items are role=\"menuitem\" buttons with roving focus.",
      "Arrows move and wrap, Home and End jump, a letter jumps to the item that starts with it, Escape closes and returns focus to the trigger.",
      "Keycaps are hints only and hidden from screen readers; the red item also buzzes differently on phones, so it never relies on color alone.",
    ],
  },
  "word-sticker": {
    title: "WordSticker & Doodle",
    group: "Display",
    badges: ["Server component", AA, "New"],
    lede: "Words lettered in Sketchpop and cut out like a sticker, plus little marker doodles to go with them. Design one in the playground's Lettering tool and copy the component.",
    code: `import { Doodle, WordSticker } from "@plop-ui/react";

<WordSticker tone="mustard" size={64} tilt={-4}>Plop!</WordSticker>
<WordSticker tone="bubblegum" jitter={3.5}>Squish!</WordSticker>
<Doodle kind="sparkle" tone="mustard" size={52} />`,
    tables: [{ of: "WordSticker" }, { of: "Doodle" }],
    do: "Use it for a word or two of personality: an empty state, a celebration, a section mark.",
    dont: "Set body text or long labels in it; the die-cut border is for short, loud words.",
    a11y: ["The words are read once; the three stacked layers are hidden from screen readers.", "Doodles are decorative (aria-hidden) and never take focus.", "Same words, same wobble: the jitter is seeded by the text, so it matches on the server and in the browser."],
  },
  "stamp-card": {
    contributors: ["luxmoncoeur"],
    title: "StampCard",
    group: "Display",
    badges: ["Server Component", AA, "New"],
    lede: "A loyalty punch card: a row of paper slots that fill with rubber stamps. Each stamp lands with its own seeded tilt and ink, and the newest one thunks onto the card.",
    code: `import { StampCard } from "@plop-ui/react";

<StampCard total={8} filled={3} title="Matcha Corner" />

// Your own stamp, drawn in currentColor so it takes the ink.
<StampCard
  total={8}
  filled={5}
  title="Matcha Corner"
  ink="leaf"
  stamp={
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path d="M10 17h25l-2.6 19.5c-.3 2.4-2.3 4.2-4.7 4.2H17.4c-2.4 0-4.4-1.8-4.7-4.2Z" fill="none" stroke="currentColor" strokeWidth="3" />
    </svg>
  }
/>

// A different last stamp: pass a function of the slot index.
<StampCard total={6} filled={6} stamp={(i) => (i === 5 ? <b>FREE</b> : "★")} />`,
    tables: [{ of: "StampCard" }],
    do: "Use it for a short run of repeat visits, like 6 to 12 drinks, and say what the card is for in the title. Pass your own stamp so it feels like your café.",
    dont: "Use it for long or fine-grained progress (use Progress) or for steps in a process (use StatusTimeline).",
    a11y: [
      "An ordered list named with the progress, like \"Matcha Corner, 3 of 8 stamps\"; each slot says \"Stamped\" or \"Empty\" in text, and countText and statusText change the words.",
      "Stamps are decorative and hidden from screen readers, so a custom stamp never needs alt text. The count on the card is hidden too, since the list's name already says it.",
      "Nothing is focusable: it's a picture of progress, not a control. A Server Component: no client JavaScript.",
      "The card is paper with ink text, so it passes AA on every surface, light and dark; every stamp ink is 3:1 or more on the paper. Reduced motion stops the thunk, and forced colors draw stamps in the system text color.",
    ],
  },
  buddy: {
    title: "Buddy",
    group: "Feedback",
    badges: ["Server component", AA, "New"],
    lede: "A cast of characters, one per state: Pip cheers success, Bix winces at errors, Snooze dozes on stale data, Confetti celebrates, Specs previews and Hum thinks while loading. Stand one alone, or let it peek over any component.",
    code: `import { Buddy, BuddyPeek, Callout, toast } from "@plop-ui/react";

<Buddy mood="congrats" size="lg" />

// Peek over anything: the head ducks behind it, the hands grip the edge.
<BuddyPeek mood="preview">
  <TicketCard title="Cat in a teacup" meta="#1042 · Draft" />
</BuddyPeek>

// Built into Toast and Callout: true picks the character for the kind or tone.
toast.success("Copied to clipboard", { buddy: true });   // Pip
toast("Every page is filled", { buddy: "congrats" });    // Confetti
<Callout tone="warn" title="Last update 12 min ago" buddy />  // Snooze

// On a Button: pick who peeks over it.
<Button variant="tomato" buddy buddyMood="error">Retry</Button>  // Bix`,
    tables: [{ of: "Buddy" }, { of: "BuddyPeek" }],
    do: "Let one character stand for one state everywhere, so people learn to read it: Bix always means something failed.",
    dont: "Use a character as the only signal. Say it in words too; the character just makes it quicker to read.",
    a11y: ["Decorative by default (aria-hidden); the words next to it carry the message.", "Pass label to announce it as an image when it stands alone.", "Pop, wince and confetti play once; Snooze's z's and Hum's bubbles keep going while the state lasts. Everything holds still under reduced motion."],
  },
  provider: {
    title: "PlopProvider",
    group: "Foundations",
    badges: ["Client component", V01],
    lede: "Sets the surface, theme and feedback settings for everything inside it, and renders the filters, ink-burst layer and toast zone.",
    code: `import "@plop-ui/react/styles.css";
import { PlopProvider } from "@plop-ui/react";

<PlopProvider surface="poster" theme="system" haptics sound={false} reducedMotion="system">
  {children}
</PlopProvider>`,
    tables: [{ of: "PlopProvider", inheritedFrom: "<div>" }],
    do: "Put one provider near the root and give people a haptics and sound switch (this site's header has one). Nested providers inherit those settings, so one switch covers the page.",
    dont: "Turn sound on by default. Let people choose it.",
    a11y: ["theme=\"system\" follows prefers-color-scheme.", "reducedMotion=\"system\" follows prefers-reduced-motion.", "Haptics always pair with a visual change."],
  },
  "sheet-heading": {
    title: "Sheet & Heading",
    group: "Foundations",
    badges: ["Server or client", AA, V01],
    lede: "The paper everything sits on, and the lettering that labels it.",
    code: `import { Sheet, Heading, Lettering } from "@plop-ui/react";

<Heading level={2}>Status timeline</Heading>
<Sheet tape="periwinkle">…</Sheet>
<Lettering amp={2}>Hand-lettered label</Lettering>`,
    tables: [{ of: "Sheet", inheritedFrom: "<div>" }, { of: "Heading" }, { of: "Lettering" }],
    do: "Use lettering for short labels and headings.",
    dont: "Letter whole paragraphs. Body text stays upright and readable.",
    a11y: ["Lettering gives screen readers the plain text once; the jittered letters are hidden.", "Headings render fully written on the server and write on only after JavaScript loads."],
  },
};
