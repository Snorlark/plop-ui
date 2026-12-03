# Do / Don't cards show a drawing of the rule

The "Use it well" cards on a component page were two sentences. A rule like "don't line up several tomato buttons" is quicker to get from a picture, so each card can now carry a small example above its sentence, built from the real components.

The examples live in `apps/docs/app/_site/dodont-examples.tsx`, by component slug, and not as fields in `registry.ts`. `registry.ts` is plain data that the docs pages, `llms.txt` and search all read, and an example is JSX. A page with no entry keeps the two text cards, so examples can be added one component at a time.

The drawings are `inert` and `aria-hidden`. They show the rule but aren't controls, so they add no tab stops, and screen readers hear only the sentence, which says everything the picture does. The Don't card is marked with a cross, the word and a dashed frame, never color alone.
