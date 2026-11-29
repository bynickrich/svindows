<script module lang="ts">
  // Types are exported from the module script so index.ts can re-export them as public API.
  import type { Snippet } from "svelte";
  import type { HTMLButtonAttributes } from "svelte/elements";

  export interface Props extends HTMLButtonAttributes {
    /** `accent` is for the one primary action in a view; everything else is `standard`. */
    variant?: "standard" | "accent";
    size?: "standard" | "compact";
    /**
     * An icon shown beside the label, or on its own when there's no label. Pass an inline SVG
     * that paints with `currentColor` so it follows the button's text colour in every state.
     * An icon-only button has no visible text, so give it an `aria-label`.
     */
    icon?: Snippet;
    /** Which side of the label the icon sits on. */
    iconPosition?: "start" | "end";
  }
</script>

<script lang="ts">
  import { DEV } from "esm-env";

  let {
    variant = "standard",
    size = "standard",
    icon,
    iconPosition = "start",
    children,
    ...rest
  }: Props = $props();

  // Recomputed whenever `icon` or `children` change, because props are reactive.
  const iconOnly = $derived(icon !== undefined && children === undefined);

  // Dev-only: bundlers resolve esm-env's DEV to false in production builds, so this whole
  // block is removed there. An icon-only button with no name is announced as just "button".
  if (DEV) {
    $effect(() => {
      if (iconOnly && !rest["aria-label"] && !rest["aria-labelledby"]) {
        console.warn(
          "[svindows] Button: an icon-only button needs an aria-label or aria-labelledby " +
            "so screen readers can announce what it does.",
        );
      }
    });
  }
</script>

<!-- A local snippet so the icon wrapper is written once but can render on either side. -->
{#snippet iconBox()}
  {#if icon}
    <span class="icon" aria-hidden="true">{@render icon()}</span>
  {/if}
{/snippet}

<button
  type="button"
  {...rest}
  class={["btn", rest.class]}
  data-variant={variant}
  data-size={size}
  data-icon-only={iconOnly || undefined}
>
  {#if iconPosition === "start"}{@render iconBox()}{/if}
  <!-- One wrapper makes the label a single flex item, so mixed content such as
       "Save <strong>all</strong>" keeps its spacing and the 8px gap only sits beside the icon. -->
  {#if children}<span class="label">{@render children()}</span>{/if}
  {#if iconPosition === "end"}{@render iconBox()}{/if}
</button>

<style>
  /*
   * All component styles live in the "svindows" cascade layer. Unlayered app CSS always beats
   * layered CSS, whatever its specificity, so consumers can override anything without :global()
   * or specificity tricks. Every component uses this same layer name.
   */
  @layer svindows {
    /*
     * References: Windows UI Kit for Figma (Button) for layout, and WinUI's
     * Button_themeresources.xaml for state brushes, which wins where the two disagree.
     * Padding is 4px top / 6px bottom so the text sits on WinUI's baseline: 1 + 4 + 20 + 6 + 1 = 32px.
     * No minimum width: WinUI's Button sets no MinWidth, so it sizes to its content.
     */
    .btn {
      position: relative; /* anchors the ::before elevation border */
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px; /* between icon and label */
      box-sizing: border-box;
      margin: 0;
      padding: 4px 11px 6px;
      border: var(--svw-stroke-width) solid transparent;
      border-radius: var(--svw-control-corner-radius);
      font: var(--svw-text-body);
      color: var(--svw-text-fill-primary);
      background-color: var(--svw-control-fill-default);
      background-clip: padding-box; /* fills are translucent; keep them out of the border ring */
      /* WinUI's BrushTransition: colour changes fade over 83ms. Not motion, so it stays on under reduced motion. */
      transition-property: background-color, color, border-color;
      transition-duration: var(--svw-control-faster-animation-duration);
      transition-timing-function: linear;
    }

    /* Rest and hover use a gradient border. CSS borders can't be gradients, so paint it here
       and mask it down to the 1px ring (see elevation.css). */
    .btn::before {
      content: "";
      position: absolute;
      inset: calc(-1 * var(--svw-stroke-width));
      padding: var(--svw-stroke-width);
      border-radius: inherit;
      background: var(--svw-control-elevation-border) border-box;
      mask:
        linear-gradient(#000 0 0) content-box,
        linear-gradient(#000 0 0);
      mask-composite: exclude;
      pointer-events: none;
    }

    /* :enabled stops hover and press styles applying to a disabled button. */
    .btn:enabled:hover {
      background-color: var(--svw-control-fill-secondary);
    }

    .btn:enabled:active {
      color: var(--svw-text-fill-secondary);
      background-color: var(--svw-control-fill-tertiary);
      border-color: var(--svw-control-stroke-default);
    }

    .btn:disabled {
      color: var(--svw-text-fill-disabled);
      background-color: var(--svw-control-fill-disabled);
      border-color: var(--svw-control-stroke-default);
    }

    /* Pressed and disabled are flat: swap the gradient for the plain border-color above. */
    .btn:enabled:active::before,
    .btn:disabled::before {
      display: none;
    }

    /* Accent. Each attribute selector has the same specificity as its .btn counterpart, so it wins by
       coming later in the file. */
    [data-variant="accent"] {
      color: var(--svw-text-on-accent-fill-primary);
      background-color: var(--svw-accent-fill-default);
    }

    [data-variant="accent"]::before {
      background-image: var(--svw-accent-control-elevation-border);
    }

    [data-variant="accent"]:enabled:hover {
      background-color: var(--svw-accent-fill-secondary);
    }

    [data-variant="accent"]:enabled:active {
      color: var(--svw-text-on-accent-fill-secondary);
      background-color: var(--svw-accent-fill-tertiary);
      /* XAML: AccentButtonBorderBrushPressed is transparent (the Figma kit shows a faint stroke). */
      border-color: transparent;
    }

    [data-variant="accent"]:disabled {
      color: var(--svw-text-on-accent-fill-disabled);
      background-color: var(--svw-accent-fill-disabled);
      border-color: transparent;
    }

    /* Compact: 24px tall (1 + 0 + 20 + 2 + 1). */
    [data-size="compact"] {
      padding-block: 0 2px;
    }

    /*
     * Icons (Figma: Icon Before / Icon After / Icon Only). 16px, or 12px beside a compact label.
     * font-size covers glyph icons such as Segoe Fluent Icons; the SVG rule covers inline SVGs.
     */
    .icon {
      display: inline-flex;
      flex: none;
      inline-size: 16px;
      block-size: 16px;
      font-size: 16px;
      line-height: 1;
      pointer-events: none; /* clicks land on the button, never on the SVG as event.target */
    }

    /* The SVG comes from the consumer's snippet, so it carries their scope hash, not ours.
       :global() matches it while .icon keeps the rule scoped to this component. */
    .icon > :global(svg) {
      inline-size: 100%;
      block-size: 100%;
    }

    /* The 4px/6px padding lifts the content box 1px to put the label on WinUI's baseline.
       Figma centres the icon on the button instead, so move it back down beside a label. */
    .btn:not([data-icon-only]) .icon {
      translate: 0 1px;
    }

    [data-size="compact"]:not([data-icon-only]) .icon {
      inline-size: 12px;
      block-size: 12px;
      font-size: 12px;
    }

    /* Icon only: square, 1 + 7 + 16 + 7 + 1 = 32px (compact: 1 + 3 + 16 + 3 + 1 = 24px). */
    [data-icon-only] {
      padding: 7px;
    }

    [data-icon-only][data-size="compact"] {
      padding: 3px;
    }

    /* Focus: 2px outer ring plus 1px inner ring, 3px outside the border (geometry.css). */
    .btn:focus-visible {
      outline: var(--svw-focus-stroke-outer-width) solid
        var(--svw-focus-stroke-outer);
      outline-offset: var(--svw-focus-stroke-inner-width);
      box-shadow: 0 0 0 var(--svw-focus-stroke-inner-width)
        var(--svw-focus-stroke-inner);
    }

    /*
     * High contrast, following the HighContrast brushes in WinUI's Button_themeresources.xaml
     * (mapped to CSS system colours). Authored system colours survive forced-colors mode.
     * One deliberate difference: WinUI's rest and disabled borders are transparent, but the
     * browser drops the gradient border here, so we keep a real border for the button's edge.
     */
    @media (forced-colors: active) {
      .btn {
        /* Every colour below is a system-colour pair, so opt out of the browser's own adjustment.
           Without this it paints a Canvas backplate behind the label, which hides HighlightText
           on the accent button's Highlight fill. */
        forced-color-adjust: none;
        color: ButtonText;
        background-color: ButtonFace;
        border-color: ButtonText;
      }

      .btn::before {
        display: none;
      }

      .btn:enabled:hover {
        color: Highlight;
        background-color: HighlightText;
        border-color: Highlight;
      }

      .btn:enabled:active {
        color: Highlight;
        background-color: HighlightText;
        border-color: HighlightText;
      }

      .btn:disabled {
        color: GrayText;
        background-color: ButtonFace;
        border-color: GrayText;
      }

      [data-variant="accent"] {
        color: HighlightText;
        background-color: Highlight;
        border-color: Highlight;
      }

      [data-variant="accent"]:enabled:hover {
        color: ButtonFace;
        background-color: ButtonText;
        border-color: Highlight;
      }

      [data-variant="accent"]:enabled:active {
        color: Highlight;
        background-color: ButtonFace;
        border-color: transparent;
      }

      [data-variant="accent"]:disabled {
        color: GrayText;
        background-color: ButtonFace;
        border-color: GrayText;
      }
    }
  }
</style>
