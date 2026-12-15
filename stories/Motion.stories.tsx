import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { listTokens } from './tokens';

const Motion = () => {
  const [moved, setMoved] = useState(false);
  return (
    <div className="doc-page">
      <button
        className="doc-motion-button"
        type="button"
        onClick={() => setMoved(!moved)}
      >
        Play
      </button>
      {listTokens('ease').map((ease) => (
        <section className="doc-section" key={ease.name}>
          <h2 className="doc-heading">{ease.name}</h2>
          <span className="doc-note">{ease.token.$description}</span>
          {listTokens('duration').map((duration) => (
            <div key={duration.name}>
              <div className="doc-motion-track" data-moved={moved}>
                <span
                  className="doc-motion-dot"
                  style={{
                    transitionDuration: `var(${duration.name})`,
                    transitionTimingFunction: `var(${ease.name})`,
                  }}
                />
              </div>
              <span className="doc-note">
                {duration.name}: {duration.token.$description}
              </span>
            </div>
          ))}
        </section>
      ))}
    </div>
  );
};

const meta = { title: 'Foundations/Motion', component: Motion } satisfies Meta<
  typeof Motion
>;
export default meta;

export const DurationsAndEasing: StoryObj<typeof meta> = {};
