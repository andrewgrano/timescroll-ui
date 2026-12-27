import type { Meta, StoryObj } from '@storybook/react-vite';
import { Field } from '../field/Field';
import { Checkbox } from './Checkbox';

/**
 * A yes or no choice, with its label beside it. It is a native checkbox, so it takes `checked`
 * and `onChange`, or `defaultChecked`:
 *
 * ```tsx
 * <Checkbox checked={optIn} onChange={(event) => setOptIn(event.target.checked)}>
 *   Email me about new features
 * </Checkbox>
 * ```
 */
const meta = {
  title: 'Components/Checkbox',
  component: Checkbox,
  tags: ['autodocs'],
  args: { children: 'Email me about new features' },
} satisfies Meta<typeof Checkbox>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const States: Story = {
  render: () => (
    <div className="doc-stack">
      <Checkbox>Not checked</Checkbox>
      <Checkbox defaultChecked>Checked</Checkbox>
      <Checkbox disabled>Disabled</Checkbox>
      <Checkbox disabled defaultChecked>
        Disabled and checked
      </Checkbox>
    </div>
  ),
};

/** The box stays beside the first line. */
export const LongLabel: Story = {
  render: () => (
    <div className="doc-narrow">
      <Checkbox defaultChecked>
        Email me about new features, and once a month send me a timeline someone else made
      </Checkbox>
    </div>
  ),
};

/** Put it in a Field when it needs helper or error text. */
export const InAField: Story = {
  render: () => (
    <Field label="Terms" error="Accept the terms to continue.">
      <Checkbox>I accept the terms</Checkbox>
    </Field>
  ),
};
