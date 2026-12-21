import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Button } from '../button/Button';
import { DateField } from '../date-field/DateField';
import { Field } from '../field/Field';
import { Input } from '../input/Input';
import { Textarea } from '../input/Textarea';
import type { TimelineDate } from '../timeline/dates';
import { Dialog } from './Dialog';

/**
 * A modal dialog on the native `<dialog>` element. Escape and a click outside call
 * `onOpenChange(false)`, and the dialog closes when `open` turns false, so the app can ask
 * "Discard changes?" first. A wide dialog fills screens narrower than 480px.
 */
const meta = {
  title: 'Components/Dialog',
  component: Dialog,
  tags: ['autodocs'],
  args: { open: false, onOpenChange: () => {}, title: 'Delete event?', children: null },
  argTypes: { open: { control: false }, children: { control: false } },
} satisfies Meta<typeof Dialog>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Message: Story = {
  render: function Render(args) {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button variant="destructive" onClick={() => setOpen(true)}>
          Delete event
        </Button>
        <Dialog
          {...args}
          open={open}
          onOpenChange={setOpen}
          footer={
            <>
              <Button onClick={() => setOpen(false)}>Cancel</Button>
              <Button variant="destructive" onClick={() => setOpen(false)}>
                Delete
              </Button>
            </>
          }
        >
          “The Fall of Richmond” will be removed from this timeline. This can’t be undone.
        </Dialog>
      </>
    );
  },
};

export const Form: Story = {
  args: { title: 'Edit event', size: 'wide' },
  render: function Render(args) {
    const [open, setOpen] = useState(false);
    const [date, setDate] = useState<TimelineDate | undefined>({
      year: 1865,
      month: 4,
      day: 3,
    });
    return (
      <>
        <Button onClick={() => setOpen(true)}>Edit event</Button>
        <Dialog
          {...args}
          open={open}
          onOpenChange={setOpen}
          footer={
            <>
              <Button variant="destructive">Delete</Button>
              <Button onClick={() => setOpen(false)}>Cancel</Button>
              <Button variant="primary" onClick={() => setOpen(false)}>
                Save
              </Button>
            </>
          }
        >
          <div className="doc-stack">
            <Field label="Title">
              <Input defaultValue="The Fall of Richmond" />
            </Field>
            <DateField
              label="Date"
              helper="Month and day are optional."
              value={date}
              onValueChange={setDate}
            />
            <Field label="Details">
              <Textarea defaultValue="Union troops enter the city the next morning." />
            </Field>
          </div>
        </Dialog>
      </>
    );
  },
};
