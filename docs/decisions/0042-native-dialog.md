# Native modal dialog

Keep the dialog mounted and use `showModal()` to enter the top layer. This gives the browser ownership of initial focus and makes the background inert. React owns the open state, so Escape requests dismissal and callers can choose when to close. The optional return focus target covers flows that remove or disable the trigger, such as clearing the Playground board.
