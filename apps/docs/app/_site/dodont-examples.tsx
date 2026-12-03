import { Button, Switch, Tag } from "@plop-ui/react";
import type { DoDontExample } from "./DoDont";

/**
 * Small drawings for the "Use it well" cards, by component slug. Built from PlopUI components only.
 * A slug with no entry keeps the text-only cards. They live here and not in registry.ts because
 * registry.ts is plain data (the docs, llms.txt and search all read it) and these are JSX.
 */
export const DO_DONT_EXAMPLES: Record<string, DoDontExample> = {
  button: {
    do: (
      <div className="doc-dodont__row">
        <Button variant="ink" buddy>
          Post sketch
        </Button>
        <Button variant="plain">Skip for now</Button>
      </div>
    ),
    dont: (
      <div className="doc-dodont__row">
        <Button variant="tomato">Delete</Button>
        <Button variant="tomato">Discard</Button>
        <Button variant="tomato">Remove</Button>
      </div>
    ),
  },
  tag: {
    do: (
      <div className="doc-dodont__row">
        <Tag status="en-route">In progress</Tag>
      </div>
    ),
    dont: (
      <div className="doc-dodont__row">
        <Tag tone="mint">Save changes</Tag>
      </div>
    ),
  },
  switch: {
    do: (
      <Switch defaultChecked color="mint">
        Share live location
      </Switch>
    ),
    dont: (
      <div className="doc-dodont__stack">
        <Switch defaultChecked color="mint">
          Share live location
        </Switch>
        <Button variant="periwinkle" size="sm">
          Save
        </Button>
      </div>
    ),
  },
};
