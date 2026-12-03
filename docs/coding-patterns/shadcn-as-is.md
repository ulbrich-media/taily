# Use shadcn Components As They Are

The components in `frontend/src/shadcn/components/ui/` are the design system. Use them with their own variants and sizes.

- No custom hover, opacity or colour classes on top of shadcn toggles, toggle groups and buttons (`toggle.tsx`, `toggle-group.tsx`, `button.tsx`). If a look is missing, add a variant in `button-variants.ts` / `toggle-variants.ts` so everyone gets it.
- Check that an overriding class actually applies. Tailwind variant classes in the component can win over a plain class: `Separator` (`frontend/src/shadcn/components/ui/separator.tsx`) sets `data-[orientation=vertical]:h-full`, so `className="h-4"` has no effect on a vertical separator. Override with the same variant (`data-[orientation=vertical]:h-4`) and look at the result.
- Do not copy a shadcn component into a feature folder to change it. Change the shared one, or compose it.
- Components of our own that wrap shadcn (see [Reuse UI Building Blocks](reuse-ui-building-blocks.md)) come before a new composition.
