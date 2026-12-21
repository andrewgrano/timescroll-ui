import type { Meta, StoryObj } from '@storybook/react-vite';

/**
 * Links are a class, not a component, so they work with any router's link:
 *
 * ```tsx
 * <a className="ts-link" href="/privacy">Privacy</a>
 * <RouterLink className="ts-link" to="/">Home</RouterLink>
 * ```
 *
 * A link takes its size and font from the text around it, and turns brass on hover.
 */
const meta = {
  title: 'Components/Link',
  tags: ['autodocs'],
} satisfies Meta;
export default meta;

type Story = StoryObj<typeof meta>;

export const InText: Story = {
  render: () => (
    <p
      style={{
        font: 'var(--ts-type-body)',
        color: 'var(--ts-text-secondary)',
        margin: 0,
      }}
    >
      Read the{' '}
      <a className="ts-link" href="#privacy">
        privacy notes
      </a>{' '}
      before you share a timeline.
    </p>
  ),
};

export const Small: Story = {
  render: () => (
    <p style={{ font: 'var(--ts-type-meta)', color: 'var(--ts-text-muted)', margin: 0 }}>
      © 2026 ·{' '}
      <a className="ts-link" href="#terms">
        Terms
      </a>
    </p>
  ),
};
