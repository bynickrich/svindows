<script module lang="ts">
  import { defineMeta } from "@storybook/addon-svelte-csf";
  import type { ComponentProps } from "svelte";
  import { expect, fn } from "storybook/test";
  import Button from "./Button.svelte";

  // Controls can't edit snippets, so the stories take a plain `label` string and a
  // `withIcon` toggle, and the template turns them into `children` and `icon`.
  type Args = Omit<ComponentProps<typeof Button>, "children" | "icon"> & {
    label?: string;
    withIcon?: boolean;
  };

  const { Story } = defineMeta({
    title: "Basic input/Button",
    component: Button,
    render: template,
    tags: ["autodocs"],
    argTypes: {
      variant: { control: "inline-radio", options: ["standard", "accent"] },
      size: { control: "inline-radio", options: ["standard", "compact"] },
      iconPosition: { control: "inline-radio", options: ["start", "end"] },
      label: { control: "text" },
      withIcon: { control: "boolean" },
      disabled: { control: "boolean" },
    },
    args: { label: "Button", onclick: fn() },
    parameters: {
      docs: {
        description: {
          component:
            "WinUI's Button with the default and AccentButtonStyle styles.\n\n" +
            "**References:** Windows UI Kit for Figma (Button: Standard and Accent, Text Only, Icon Before, " +
            "Icon After, Icon Only, Standard and Compact sizes) for layout and sizes; WinUI's " +
            "`Button_themeresources.xaml` for the state and high-contrast brushes, which win where " +
            "the two disagree.\n\n" +
            "**High contrast:** Storybook can't switch it on. Use Chrome DevTools rendering emulation " +
            "(`forced-colors: active`) to check it.",
        },
      },
    },
  });
</script>

<!-- Story-only placeholder icon (a plus sign). Real apps pass Fluent UI System Icons or similar. -->
{#snippet addIcon()}
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-linecap="round">
    <path d="M8 2.5v11M2.5 8h11" />
  </svg>
{/snippet}

{#snippet template({ label, withIcon, ...args }: Args)}
  {#if label}
    <Button {...args} icon={withIcon ? addIcon : undefined}>{label}</Button>
  {:else}
    <Button {...args} icon={withIcon ? addIcon : undefined} />
  {/if}
{/snippet}

<Story name="Standard" />

<Story name="Accent" args={{ variant: "accent" }} />

<!-- storybook-addon-pseudo-states rewrites :hover/:active rules so these states can be held still. -->
<Story name="Hover" parameters={{ pseudo: { hover: true } }} />

<Story name="Accent hover" args={{ variant: "accent" }} parameters={{ pseudo: { hover: true } }} />

<Story name="Pressed" parameters={{ pseudo: { hover: true, active: true } }} />

<Story
  name="Accent pressed"
  args={{ variant: "accent" }}
  parameters={{ pseudo: { hover: true, active: true } }}
/>

<Story name="Disabled" args={{ disabled: true }} />

<Story name="Accent disabled" args={{ variant: "accent", disabled: true }} />

<Story name="Compact" args={{ size: "compact" }} />

<Story name="Icon before" args={{ withIcon: true }} />

<Story name="Icon after" args={{ withIcon: true, iconPosition: "end" }} />

<Story name="Icon only" args={{ withIcon: true, label: "", "aria-label": "Add" }} />

<Story
  name="Focused"
  args={{ variant: "accent" }}
  play={async ({ canvas, userEvent }) => {
    // Tabbing (not .focus()) is what makes the browser match :focus-visible.
    await userEvent.tab();
    await expect(canvas.getByRole("button")).toHaveFocus();
  }}
/>

<!-- Every resting state side by side, in both themes. Hover and pressed have their own stories above. -->
<Story name="All states, light and dark" asChild>
  <div class="themes">
    {#each ["light", "dark"] as theme (theme)}
      <section class="panel" data-theme={theme} aria-label="{theme} theme">
        {#each ["standard", "accent"] as const as variant (variant)}
          <div class="row">
            <Button {variant}>Button</Button>
            <Button {variant} disabled>Disabled</Button>
            <Button {variant} icon={addIcon}>Icon before</Button>
            <Button {variant} icon={addIcon} iconPosition="end">Icon after</Button>
            <Button {variant} icon={addIcon} aria-label="Add" />
          </div>
          <div class="row">
            <Button {variant} size="compact">Compact</Button>
            <Button {variant} size="compact" disabled>Disabled</Button>
            <Button {variant} size="compact" icon={addIcon}>Icon before</Button>
            <Button {variant} size="compact" icon={addIcon} aria-label="Add" />
          </div>
        {/each}
      </section>
    {/each}
  </div>
</Story>

<style>
  .themes {
    display: grid;
    gap: 16px;
  }

  .panel {
    display: grid;
    gap: 12px;
    padding: 24px;
    border-radius: var(--svw-overlay-corner-radius);
    color: var(--svw-text-fill-primary);
    background: var(--svw-solid-background-fill-base);
  }

  .row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }
</style>
