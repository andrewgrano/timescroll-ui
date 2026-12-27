import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { PlusIcon } from '../icons';
import { Button } from './Button';

describe('Button', () => {
  it('does not submit a form unless asked to', () => {
    render(<Button>Save</Button>);
    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute(
      'type',
      'button',
    );
  });

  it('is secondary unless told otherwise', () => {
    render(
      <>
        <Button>Cancel</Button>
        <Button variant="primary">Save</Button>
      </>,
    );
    expect(screen.getByRole('button', { name: 'Cancel' })).toHaveAttribute(
      'data-variant',
      'secondary',
    );
    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute(
      'data-variant',
      'primary',
    );
  });

  it('marks a destructive button so its text turns red', () => {
    render(<Button variant="destructive">Delete</Button>);
    expect(screen.getByRole('button', { name: 'Delete' })).toHaveAttribute(
      'data-variant',
      'destructive',
    );
  });

  it('is square only when it has no text', () => {
    render(
      <>
        <Button aria-label="New event" leadingIcon={<PlusIcon />} />
        <Button leadingIcon={<PlusIcon />}>Add</Button>
      </>,
    );
    expect(screen.getByRole('button', { name: 'New event' })).toHaveAttribute(
      'data-icon-only',
    );
    expect(screen.getByRole('button', { name: 'Add' })).not.toHaveAttribute(
      'data-icon-only',
    );
  });

  it('requires a name when it has no text', () => {
    // @ts-expect-error An icon-only button needs an aria-label.
    const unnamed = <Button leadingIcon={<PlusIcon />} />;
    expect(unnamed).toBeDefined();
  });

  it('passes native props, class names and the ref to the button', () => {
    const ref = createRef<HTMLButtonElement>();
    render(
      <Button ref={ref} className="mine" style={{ marginTop: 4 }} name="action">
        Save
      </Button>,
    );
    const button = screen.getByRole('button', { name: 'Save' });
    expect(ref.current).toBe(button);
    expect(button).toHaveClass('ts-button', 'mine');
    expect(button).toHaveStyle({ marginTop: '4px' });
    expect(button).toHaveAttribute('name', 'action');
  });

  it('can be a link, with the same styles, icons and text', () => {
    const ref = createRef<HTMLAnchorElement>();
    render(
      <Button
        variant="primary"
        className="mine"
        style={{ marginTop: 4 }}
        leadingIcon={<PlusIcon data-testid="icon" />}
        render={
          <a ref={ref} href="/signup" className="theirs" style={{ marginLeft: 8 }} />
        }
      >
        Create account
      </Button>,
    );
    const link = screen.getByRole('link', { name: 'Create account' });
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(ref.current).toBe(link);
    expect(link).toHaveAttribute('href', '/signup');
    expect(link).toHaveAttribute('data-variant', 'primary');
    expect(link).not.toHaveAttribute('type');
    expect(link).toHaveClass('ts-button', 'mine', 'theirs');
    expect(link).toHaveStyle({ marginTop: '4px', marginLeft: '8px' });
    expect(link).toContainElement(screen.getByTestId('icon'));
  });

  it('is a square link when it has no text, and still requires a name', () => {
    render(
      <Button aria-label="View" leadingIcon={<PlusIcon />} render={<a href="/view" />} />,
    );
    expect(screen.getByRole('link', { name: 'View' })).toHaveAttribute('data-icon-only');
    // @ts-expect-error An icon-only link needs an aria-label.
    const unnamed = <Button leadingIcon={<PlusIcon />} render={<a href="/view" />} />;
    expect(unnamed).toBeDefined();
  });

  it('does not allow a disabled link', () => {
    const link = <a href="/view" />;
    // @ts-expect-error A link can't be disabled.
    const disabled = <Button render={link} disabled children="View" />;
    expect(disabled).toBeDefined();
  });

  it('works with the keyboard, and not while disabled', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const { rerender } = render(<Button onClick={onClick}>Save</Button>);
    await user.tab();
    await user.keyboard('{Enter} ');
    expect(onClick).toHaveBeenCalledTimes(2);

    rerender(
      <Button onClick={onClick} disabled>
        Save
      </Button>,
    );
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(onClick).toHaveBeenCalledTimes(2);
  });
});
