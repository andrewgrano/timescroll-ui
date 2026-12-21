import type { Meta, StoryObj } from '@storybook/react-vite';
import { Input } from '../input/Input';
import { Select } from '../input/Select';
import { Textarea } from '../input/Textarea';
import { Field } from './Field';

/**
 * A label, one control, and optional helper and error text. The Field connects them, so a
 * screen reader reads the label, the hint and the error with the control.
 *
 * ```tsx
 * <Field label="Title" error={titleError}>
 *   <Input value={title} onChange={(event) => setTitle(event.target.value)} />
 * </Field>
 * ```
 */
const meta = {
  title: 'Components/Field',
  component: Field,
  tags: ['autodocs'],
  args: { label: 'Title', children: null },
  argTypes: { children: { control: false } },
  decorators: [
    (Story) => (
      <div className="doc-narrow">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Field>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  args: { helper: '', error: '' },
  render: (args) => (
    <Field {...args}>
      <Input placeholder="What happened?" />
    </Field>
  ),
};

export const Controls: Story = {
  render: () => (
    <div className="doc-stack">
      <Field label="Title">
        <Input defaultValue="The Fall of Richmond" />
      </Field>
      <Field label="Details">
        <Textarea placeholder="What should people know?" />
      </Field>
      <Field label="Month">
        <Select defaultValue="4">
          <option value="">No month</option>
          <option value="4">April</option>
        </Select>
      </Field>
    </div>
  ),
};

export const HelperAndError: Story = {
  render: () => (
    <div className="doc-stack">
      <Field
        label="Image alt text"
        helper="Describe the image for people who can’t see it."
      >
        <Input />
      </Field>
      <Field label="Title" error="Enter a title.">
        <Input placeholder="What happened?" />
      </Field>
    </div>
  ),
};

export const Disabled: Story = {
  render: () => (
    <Field label="Title">
      <Input disabled defaultValue="American Conflicts" />
    </Field>
  ),
};
