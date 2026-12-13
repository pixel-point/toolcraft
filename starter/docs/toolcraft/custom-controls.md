# Custom Controls

Use built-in schema controls first (`docs/toolcraft/schema-and-controls.md`). Add a custom control only when no built-in control models the interaction cleanly.

## Registering a Custom Control

1. Declare the control in `src/app/app-schema.ts` with a custom type name via `createToolcraftCustomControlType("myCustomPicker")`:

```ts
import { createToolcraftCustomControlType } from "@/toolcraft/runtime";

export const MY_PICKER = createToolcraftCustomControlType("myCustomPicker");
```

2. Render it through `controls.renderers` in `src/app/app-composition.tsx`:

```tsx
export const appComposition = composeToolcraftApp(appSchema, {
  controls: {
    renderers: {
      [MY_PICKER]: ({ value, onChange }) => (
        <MyCustomPicker value={value} onChange={onChange} />
      ),
    },
  },
  scene: { ... },
});
```

## Styling Rules

- Compose from public primitives imported from `@/toolcraft/ui` (`Button`, `Input`, `Popover`, `Tooltip`, etc.). Never import private files below `@/toolcraft/ui/components/**`.
- Use local `*.module.css` files with Toolcraft CSS tokens (`var(--tc-*)` / Tailwind utility classes) so light and dark themes match automatically.
- Keep `onChange` updates lightweight so dragging or editing inside custom controls stays smooth.
