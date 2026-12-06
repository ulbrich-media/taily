# Dialog routes

## Overview

A dialog that is part of the URL (change contract, assign transport, delete a record, ...) is a route whose component renders an always-open `Dialog` or `AlertDialog`. Such a route sets `staticData.dialog: true`.

```tsx
export const Route = createFileRoute('/admin/_authenticated/transports/create')(
  {
    component: RouteComponent,
    staticData: {
      breadcrumb: 'Transport anlegen',
      dialog: true,
    },
  }
)
```

## What `dialog: true` does

Opening or closing a dialog route leaves the scroll position of the page behind it unchanged. Without the flag the router scrolls to the top on every navigation.

`registerDialogScrollGuard` in `frontend/src/router/scroll.ts` (registered in `main.tsx`) remembers the scroll position before each navigation. After the router has rendered, it restores that position if either side of the navigation contains a dialog route (`shouldResetScroll`). It only uses public router events, so it does not depend on whether a navigation blocker is mounted.

An explicit `resetScroll: false` on a navigation keeps working; the guard only ever restores, never resets.

## Route or component state?

**Make it a route when** the dialog should be deep-linkable, survive a reload, or close with the browser back button (forms, edit and delete dialogs reached from a list or detail page).

**Keep it component state when** it is transient UI: menus, popovers and small confirmations opened from a button on the page. The page stays the route and the dialog is local `useState`. Such routes do not set `dialog: true`.

Which container to use (`AlertDialog`, `Dialog` or a page) is covered in [AlertDialog vs. Dialog vs. Page](alert-dialog-dialog-page.md).

## Guard test

`frontend/src/router/dialogRoutes.test.ts` fails when a route file does not set `dialog: true` although it renders an always-open dialog. It detects that when the route file, or a component it imports directly via `@/...`, imports a `*Dialog` component or renders `<Dialog open ...>` / `<AlertDialog open ...>` (bare `open`). Files that also use a `DialogTrigger` and controlled dialogs (`open={state}`) count as component state. Routes that only open a dialog from component state are listed in its allow-list.

Limitation: the check is a source heuristic and follows one import level only. A dialog nested deeper (a page that renders a component that renders the dialog) is not detected, so set `dialog: true` by hand there.
