import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Button } from '../button/Button';
import { Dialog } from './Dialog';

const DeleteEvent = ({ onOpenChange }: { onOpenChange?: (open: boolean) => void }) => {
  const [open, setOpen] = useState(false);
  const change = (next: boolean) => {
    setOpen(next);
    onOpenChange?.(next);
  };
  return (
    <>
      <Button onClick={() => change(true)}>Delete event</Button>
      <Dialog
        open={open}
        onOpenChange={change}
        title="Delete event?"
        footer={
          <>
            <Button onClick={() => change(false)}>Cancel</Button>
            <Button variant="destructive">Delete</Button>
          </>
        }
      >
        “The Fall of Richmond” will be removed from this timeline.
      </Dialog>
    </>
  );
};

describe('Dialog', () => {
  it('opens as a modal named by its title', async () => {
    const user = userEvent.setup();
    render(<DeleteEvent />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Delete event' }));
    const dialog = screen.getByRole('dialog', { name: 'Delete event?' });
    expect(dialog).toHaveAttribute('open');
    expect(dialog).toHaveTextContent('will be removed');
  });

  it('asks the app to close on Escape, and closes when told to', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(<DeleteEvent onOpenChange={onOpenChange} />);
    await user.click(screen.getByRole('button', { name: 'Delete event' }));
    const dialog = screen.getByRole('dialog');
    fireEvent(dialog, new Event('cancel', { cancelable: true }));
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(dialog).not.toHaveAttribute('open');
  });

  it('asks the app to close on a click outside, but not inside', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(<DeleteEvent onOpenChange={onOpenChange} />);
    await user.click(screen.getByRole('button', { name: 'Delete event' }));
    await user.click(screen.getByText(/will be removed/));
    expect(onOpenChange).toHaveBeenCalledTimes(1);
    await user.click(screen.getByRole('dialog'));
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it('focuses the first field when the browser focuses the scrolling body', () => {
    // jsdom has no layout, so stand in for a browser that focuses a body that scrolls.
    const showModal = vi
      .spyOn(HTMLDialogElement.prototype, 'showModal')
      .mockImplementation(function showModal(this: HTMLDialogElement) {
        this.setAttribute('open', '');
        const body = this.querySelector<HTMLElement>('.ts-dialog-body');
        body?.setAttribute('tabindex', '0');
        body?.focus();
      });
    const { rerender } = render(
      <Dialog open onOpenChange={() => {}} title="Edit event">
        <input type="hidden" />
        <input aria-label="Id" disabled />
        <input aria-label="Title" />
      </Dialog>,
    );
    expect(screen.getByRole('textbox', { name: 'Title' })).toHaveFocus();

    rerender(
      <Dialog key="message" open onOpenChange={() => {}} title="Terms">
        A long message.
      </Dialog>,
    );
    expect(screen.getByText('A long message.')).toHaveFocus();
    showModal.mockRestore();
  });

  it('passes native props, class names and the ref to the dialog', () => {
    const ref = createRef<HTMLDialogElement>();
    render(
      <Dialog
        ref={ref}
        open={false}
        onOpenChange={() => {}}
        title="Edit event"
        size="wide"
        className="mine"
        data-testid="dialog"
      >
        Fields
      </Dialog>,
    );
    const dialog = screen.getByTestId('dialog');
    expect(ref.current).toBe(dialog);
    expect(dialog).toHaveClass('ts-dialog', 'mine');
    expect(dialog).toHaveAttribute('data-size', 'wide');
  });
});
