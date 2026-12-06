# Phone Widths

The app must be usable at 320–390 px.

- Rows of actions wrap (`flex-wrap`) instead of overflowing or shrinking buttons to nothing.
- Primary actions stay visible and reachable at 320–390 px: not pushed out of the viewport by a long title or a row of secondary buttons. `FormFloatingActions` (`frontend/src/components/form/FormFloatingActions.tsx`) is sticky at the bottom for this reason.
- Check every UI change at 390 px and at 1440 px; also glance at 320 px.
- Tables need a cards alternative, as `ListPage` provides through `renderCards` (`frontend/src/components/list/ListPage.tsx`).
- Use responsive Tailwind prefixes (`sm:`, `md:`) mobile first; do not hide actions on small screens.
