import type { Meta, StoryObj } from '@storybook/react-vite';
import { listTokens, referenceLabel } from './tokens';

const groups = [
  { key: 'bg', title: 'Backgrounds' },
  { key: 'text', title: 'Text' },
  { key: 'border', title: 'Borders' },
  { key: 'icon', title: 'Icons' },
  { key: 'accent', title: 'Accents' },
  { key: 'ruler', title: 'Ruler' },
  { key: 'button', title: 'Buttons' },
] as const;

const Colors = () => (
  <div className="doc-page">
    <section className="doc-section">
      <h2 className="doc-heading">Palette</h2>
      <p className="doc-intro">
        These stay the same in light and dark. Use the colors further down where you can:
        each one picks a palette color for both themes.
      </p>
      <ul className="doc-grid">
        {listTokens('color').map(({ name, token }) => (
          <li className="doc-item" key={name}>
            <span className="doc-swatch" style={{ background: `var(${name})` }} />
            <div>
              <div className="doc-name">{name}</div>
              <div className="doc-note">{String(token.$value)}</div>
              {token.$description && <div className="doc-note">{token.$description}</div>}
            </div>
          </li>
        ))}
      </ul>
    </section>
    {groups.map(({ key, title }) => (
      <section className="doc-section" key={key}>
        <h2 className="doc-heading">{title}</h2>
        <ul className="doc-grid">
          {listTokens(key).map(({ name, token }) => (
            <li className="doc-item" key={name}>
              <span className="doc-swatch" style={{ background: `var(${name})` }} />
              <div>
                <div className="doc-name">{name}</div>
                <div className="doc-note">
                  {referenceLabel(String(token.$value))} /{' '}
                  {referenceLabel(token.$extensions?.['timescroll.dark'] ?? '')}
                </div>
                {token.$description && (
                  <div className="doc-note">{token.$description}</div>
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>
    ))}
  </div>
);

const meta = { title: 'Foundations/Colors', component: Colors } satisfies Meta<
  typeof Colors
>;
export default meta;

export const AllColors: StoryObj<typeof meta> = {};
