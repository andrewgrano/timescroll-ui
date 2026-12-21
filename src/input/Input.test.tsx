import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { Input } from './Input';
import { Select } from './Select';
import { Textarea } from './Textarea';

describe('Input, Textarea and Select', () => {
  it('pass native props, class names and the ref to the control', () => {
    const input = createRef<HTMLInputElement>();
    const textarea = createRef<HTMLTextAreaElement>();
    render(
      <>
        <Input
          ref={input}
          aria-label="Title"
          className="mine"
          placeholder="What happened?"
        />
        <Textarea ref={textarea} aria-label="Details" className="mine" />
      </>,
    );
    expect(input.current).toBe(screen.getByRole('textbox', { name: 'Title' }));
    expect(input.current).toHaveClass('ts-control', 'mine');
    expect(input.current).toHaveAttribute('placeholder', 'What happened?');
    expect(textarea.current).toHaveClass('ts-control', 'ts-textarea', 'mine');
  });

  it('keep their own id outside a Field', () => {
    render(<Input id="title" aria-label="Title" />);
    expect(screen.getByRole('textbox')).toHaveAttribute('id', 'title');
  });

  it('put Select’s class and style on its wrapper and the rest on the select', () => {
    const ref = createRef<HTMLSelectElement>();
    render(
      <Select ref={ref} aria-label="Month" className="mine" style={{ width: 104 }}>
        <option>April</option>
      </Select>,
    );
    const select = screen.getByRole('combobox', { name: 'Month' });
    expect(ref.current).toBe(select);
    expect(select.parentElement).toHaveClass('ts-select', 'mine');
    expect(select.parentElement).toHaveStyle({ width: '104px' });
  });
});
