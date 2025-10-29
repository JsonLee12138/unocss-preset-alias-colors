# unocss-preset-alias-colors

[中文文档](./README.zh.md)

A lightweight UnoCSS preset that enables semantic color aliases for your design system. Map custom color names like `primary` or `brand` to actual color tokens, making your utility classes more meaningful and easier to maintain.

## Features

- **Semantic Color Mapping**: Create intuitive aliases like `primary` → `blue`, `brand` → `indigo`
- **Pattern-Aware Matching**: Works seamlessly with color shades (`-500`), variants (`dark:`), and opacity modifiers (`/50`)
- **Built-in Validation**: Warns when mapped colors don't exist in your theme, preventing runtime surprises
- **Performance Optimized**: Caches source colors on first access to minimize overhead
- **Zero Configuration**: Works out of the box with any UnoCSS preset, especially `preset-wind`

## Installation

Choose your favourite package manager:

```bash
pnpm add -D unocss-preset-alias-colors
# or
yarn add -D unocss-preset-alias-colors
# or
npm install -D unocss-preset-alias-colors
```

## Quick Start

Register the preset in your UnoCSS configuration and define your color aliases:

```ts
import { defineConfig, presetWind } from 'unocss';
import presetAliasColors from 'unocss-preset-alias-colors';

export default defineConfig({
  presets: [
    presetWind(),
    presetAliasColors({
      colors: {
        primary: 'blue',
        secondary: 'purple',
        danger: 'red',
      },
    }),
  ],
});
```

Now write your markup using semantic names:

```html
<!-- These classes automatically resolve to their mapped colors -->
<button class="bg-primary-500 hover:bg-primary-600 text-white">
  Primary Button
</button>

<div class="text-secondary dark:text-secondary-300">
  Themed Text
</div>

<span class="border-danger/50">
  Danger Badge
</span>
```

## Real-World Usage

### Design System Tokens

Maintain a consistent design language across your project:

```ts
presetAliasColors({
  colors: {
    // Brand colors
    brand: 'indigo',
    accent: 'teal',

    // Semantic colors
    success: 'green',
    warning: 'yellow',
    error: 'red',
    info: 'blue',

    // UI colors
    surface: 'slate',
    muted: 'gray',
  },
});
```

### Multi-Brand Applications

Switch color schemes without rewriting your markup:

```ts
// Light theme config
presetAliasColors({
  colors: {
    text: 'gray',
    background: 'white',
  },
});

// Dark theme config
presetAliasColors({
  colors: {
    text: 'slate',
    background: 'zinc',
  },
});
```

### Framework Component Libraries

Abstract implementation details from your component API:

```tsx
// Component authors write semantic names
<Card className="bg-card border-card-border">
  <Text className="text-card-foreground">Content</Text>
</Card>

// Downstream users configure the actual colors
presetAliasColors({
  colors: {
    card: 'white',
    'card-border': 'gray',
    'card-foreground': 'slate',
  },
});
```

## Configuration

### `colors`

Type: `Record<string, string>`

A map of alias names to actual color keys that exist in your UnoCSS theme.

```ts
presetAliasColors({
  colors: {
    // Alias name → Theme color key
    primary: 'blue',      // Maps `bg-primary-500` to `bg-blue-500`
    brand: 'indigo',      // Maps `text-brand` to `text-indigo`
    highlight: 'yellow',  // Maps `border-highlight/50` to `border-yellow/50`
  },
});
```

**Important**: The preset performs exact token replacement using the pattern `-{alias}` followed by:
- A hyphen (`-`) for color shades: `bg-primary-500`
- A slash (`/`) for opacity: `text-primary/50`
- A colon (`:`) for variants: `dark:bg-primary`
- End of string for base colors: `bg-primary`

This ensures that `primary-button` won't accidentally match the `primary` alias.

## How It Works

The preset registers a UnoCSS variant that intercepts class name generation:

1. **Pattern Detection**: Scans class names for `-{alias}` patterns defined in your config
2. **Token Replacement**: Replaces matched aliases with their mapped color keys
3. **Validation**: Checks if the mapped color exists in your theme (warns if not found)
4. **Class Generation**: UnoCSS proceeds with the transformed class name

```text
Input:  bg-primary-500 hover:text-secondary/80
         ↓
Replace: bg-blue-500 hover:text-purple/80
         ↓
Output: Generated CSS with actual color values
```

## Validation and Warnings

When you map an alias to a color that doesn't exist in your theme:

```ts
presetAliasColors({
  colors: {
    primary: 'nonexistent-color', // ⚠️ Not in theme
  },
});
```

The preset will:
- Still generate the class with the mapped name
- Print a warning to the console with available colors
- Help you catch configuration mistakes early

Example warning output:
```
[warn] Color nonexistent-color is not in the source colors: red, blue, green, ...
```

## TypeScript Support

The preset is fully typed with exported TypeScript definitions:

```ts
import presetAliasColors from 'unocss-preset-alias-colors';
import type { AliasOptions } from 'unocss-preset-alias-colors';

// Type-safe configuration
const options: AliasOptions = {
  colors: {
    primary: 'blue',
    secondary: 'purple',
  },
};

export default defineConfig({
  presets: [presetAliasColors(options)],
});
```

## Distribution Targets

The package provides multiple build outputs for different environments:

- **ES Modules**: `import` from `unocss-preset-alias-colors` (recommended)
- **CommonJS**: `require('unocss-preset-alias-colors')` for Node.js
- **Type Definitions**: Bundled `.d.ts` files at `unocss-preset-alias-colors`

All builds are optimized and tree-shakable.

## Common Patterns

### Component-Scoped Colors

```ts
presetAliasColors({
  colors: {
    // Button variants
    'btn-primary': 'blue',
    'btn-secondary': 'gray',

    // Card elements
    'card-bg': 'white',
    'card-border': 'gray',
  },
});
```

### State-Based Colors

```ts
presetAliasColors({
  colors: {
    'state-idle': 'gray',
    'state-pending': 'yellow',
    'state-success': 'green',
    'state-error': 'red',
  },
});
```

## License

MIT
