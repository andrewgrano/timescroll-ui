import { render, screen } from '@testing-library/react';
import { createRef, type ComponentPropsWithoutRef } from 'react';
import { describe, expect, it } from 'vitest';
import { Input } from '../input/Input';
import { Select } from '../input/Select';
import { Textarea } from '../input/Textarea';
import { Field, useFieldControl } from './Field';

describe('Field', () => {
  it('labels its control', () => {
    render(
      <Field label="Title">
        <Input />
      </Field>,
    );
    expect(screen.getByRole('textbox', { name: 'Title' })).toBeInTheDocument();
  });

  it('describes the control with the helper and the error', () => {
    render(
      <Field label="Year" helper="Use BC for years before 1." error="Enter a year.">
        <Input />
      </Field>,
    );
    const input = screen.getByRole('textbox', { name: 'Year' });
    expect(input).toHaveAccessibleDescription('Use BC for years before 1. Enter a year.');
    expect(input).toHaveAttribute('aria-invalid', 'true');
  });

  it('leaves a control without an error valid', () => {
    render(
      <Field label="Title" helper="Short is best.">
        <Input aria-describedby="other" />
      </Field>,
    );
    const input = screen.getByRole('textbox', { name: 'Title' });
    expect(input).not.toHaveAttribute('aria-invalid');
    expect(input.getAttribute('aria-describedby')).toMatch(/^other /);
  });

  it('works with a textarea and a select', () => {
    render(
      <>
        <Field label="Details">
          <Textarea />
        </Field>
        <Field label="Month">
          <Select>
            <option>April</option>
          </Select>
        </Field>
      </>,
    );
    expect(screen.getByRole('textbox', { name: 'Details' })).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'Month' })).toBeInTheDocument();
  });

  it('connects a control of your own through useFieldControl', () => {
    const Custom = (props: ComponentPropsWithoutRef<'input'>) => (
      <input type="search" {...useFieldControl(props)} />
    );
    render(
      <Field label="Find" helper="Searches titles." error="Too short.">
        <Custom />
      </Field>,
    );
    const input = screen.getByRole('searchbox', { name: 'Find' });
    expect(input).toHaveAccessibleDescription('Searches titles. Too short.');
    expect(input).toHaveAttribute('aria-invalid', 'true');
  });

  it('passes native props, class names and the ref to its root', () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <Field ref={ref} label="Title" className="mine" data-testid="field">
        <Input />
      </Field>,
    );
    expect(ref.current).toBe(screen.getByTestId('field'));
    expect(ref.current).toHaveClass('ts-field', 'mine');
  });
});
