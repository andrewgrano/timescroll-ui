import type { Meta, StoryObj } from '@storybook/react-vite';
import { listTokens } from './tokens';

const Typography = () => (
  <ul className="doc-list">
    {listTokens('type').map(({ name }) => (
      <li className="doc-specimen" key={name}>
        <p
          style={{
            font: `var(${name})`,
            letterSpacing: `var(${name}-letter-spacing, normal)`,
          }}
        >
          The Fall of Richmond, April 3, 1865
        </p>
        <span className="doc-note">{name}</span>
      </li>
    ))}
  </ul>
);

const meta = {
  title: 'Foundations/Typography',
  component: Typography,
} satisfies Meta<typeof Typography>;
export default meta;

export const AllTypeStyles: StoryObj<typeof meta> = {};
