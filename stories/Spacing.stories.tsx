import type { Meta, StoryObj } from '@storybook/react-vite';
import { dimensionLabel, listTokens } from './tokens';

const Scale = ({ group }: { group: 'space' | 'size' }) => (
  <ul className="doc-list">
    {listTokens(group).map(({ name, token }) => (
      <li className="doc-row" key={name}>
        <span className="doc-name">{name}</span>
        <span className="doc-note">{dimensionLabel(token)}</span>
        <div className="doc-bar" style={{ width: `var(${name})` }} />
      </li>
    ))}
  </ul>
);

const Radii = () => (
  <ul className="doc-grid">
    {listTokens('radius').map(({ name, token }) => (
      <li className="doc-item" key={name}>
        <div className="doc-radius" style={{ borderRadius: `var(${name})` }} />
        <div>
          <div className="doc-name">{name}</div>
          <div className="doc-note">{dimensionLabel(token)}</div>
        </div>
      </li>
    ))}
  </ul>
);

const meta = { title: 'Foundations/Spacing and size' } satisfies Meta;
export default meta;

type Story = StoryObj<typeof meta>;

export const Space: Story = { render: () => <Scale group="space" /> };
export const Size: Story = { render: () => <Scale group="size" /> };
export const Radius: Story = { render: () => <Radii /> };
