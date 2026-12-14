# Native accordion disclosures

Use `<details>` and `<summary>` for activation, focus order, and revealing a folded answer when the browser searches or navigates to it. In single mode a unique `name` gives each group exclusive opening in server-rendered HTML. In uncontrolled mode the DOM owns the open state, so a browser-initiated disclosure survives a React rerender. The controlled API uses the same list of open item values in either mode. Reconcile native toggles against that list so the parent can accept or decline them.
