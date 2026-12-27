import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Button } from '../button/Button';
import {
  HomeIcon,
  PlusIcon,
  ScaledLayoutIcon,
  ShareIcon,
  StackedLayoutIcon,
} from '../icons';
import { Tooltip } from './Tooltip';

/**
 * Shows the name of an icon-only button on hover and keyboard focus. The text is the button's
 * `aria-label`, so it is written once.
 *
 * It doesn't show on touch screens, so don't rely on it for anything people need to know.
 */
const meta = {
  title: 'Components/Tooltip',
  component: Tooltip,
  tags: ['autodocs'],
  argTypes: { children: { control: false } },
  args: {
    side: 'bottom',
    children: <Button aria-label="Share" leadingIcon={<ShareIcon />} />,
  },
} satisfies Meta<typeof Tooltip>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** It switches to the other side when there is no room, and stays on screen. */
export const Sides: Story = {
  render: () => (
    <div className="doc-inline">
      {(['top', 'right', 'bottom', 'left'] as const).map((side) => (
        <Tooltip key={side} side={side}>
          <Button aria-label={`On the ${side}`} leadingIcon={<PlusIcon />} />
        </Tooltip>
      ))}
    </div>
  ),
};

/** The icon shows the current layout, and the name says what pressing the button does. */
export const Toolbar: Story = {
  render: function Render() {
    const [layout, setLayout] = useState<'scaled' | 'stacked'>('scaled');
    const isScaled = layout === 'scaled';
    return (
      <div className="doc-inline">
        <Tooltip>
          <Button
            aria-label="Home"
            leadingIcon={<HomeIcon />}
            render={<a href="#home" />}
          />
        </Tooltip>
        <Tooltip>
          <Button
            aria-label={isScaled ? 'Space events evenly' : 'Space events by time'}
            leadingIcon={isScaled ? <ScaledLayoutIcon /> : <StackedLayoutIcon />}
            onClick={() => setLayout(isScaled ? 'stacked' : 'scaled')}
          />
        </Tooltip>
        <Tooltip>
          <Button aria-label="Share" leadingIcon={<ShareIcon />} />
        </Tooltip>
      </div>
    );
  },
};
