import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Field } from '../field/Field';
import { Checkbox } from './Checkbox';

const Newsletter = () => {
  const [checked, setChecked] = useState(false);
  return (
    <Checkbox checked={checked} onChange={(event) => setChecked(event.target.checked)}>
      Email me about new features
    </Checkbox>
  );
};

describe('Checkbox', () => {
  it('is checked by pressing its label or the space bar', async () => {
    const user = userEvent.setup();
    render(<Newsletter />);
    const box = screen.getByRole('checkbox', { name: 'Email me about new features' });
    expect(box).not.toBeChecked();
    await user.click(screen.getByText('Email me about new features'));
    expect(box).toBeChecked();
    expect(box).toHaveFocus();
    await user.keyboard(' ');
    expect(box).not.toBeChecked();
  });

  it('does nothing while disabled', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <Checkbox disabled onChange={onChange}>
        Email me
      </Checkbox>,
    );
    await user.click(screen.getByText('Email me'));
    expect(onChange).not.toHaveBeenCalled();
  });

  it('takes the helper and error of a Field', () => {
    render(
      <Field label="Terms" helper="You can read them first." error="Accept the terms.">
        <Checkbox>I accept the terms</Checkbox>
      </Field>,
    );
    const box = screen.getByRole('checkbox', { name: /I accept the terms/ });
    expect(box).toHaveAttribute('aria-invalid', 'true');
    expect(box).toHaveAccessibleDescription('You can read them first. Accept the terms.');
  });

  it('passes class names and styles to the label, and the rest to the checkbox', () => {
    const ref = createRef<HTMLInputElement>();
    render(
      <Checkbox
        ref={ref}
        className="mine"
        style={{ marginTop: 4 }}
        name="news"
        defaultChecked
      >
        Email me
      </Checkbox>,
    );
    const box = screen.getByRole('checkbox');
    expect(ref.current).toBe(box);
    expect(box).toHaveAttribute('name', 'news');
    expect(box).toBeChecked();
    expect(box.parentElement).toHaveClass('ts-checkbox', 'mine');
    expect(box.parentElement).toHaveStyle({ marginTop: '4px' });
  });
});
