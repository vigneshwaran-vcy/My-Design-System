import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { Avatar } from '../Avatar';
import { Pill, PillContainer } from './Pill';

const meta = {
  title: 'Components/Pill',
  component: Pill,
  tags: ['autodocs'],
  args: { label: 'Acme Corporation', variant: 'neutral', size: 'md' },
  argTypes: {
    variant: { control: 'inline-radio', options: ['neutral', 'gray', 'accent', 'success', 'warn', 'danger', 'purple', 'pink', 'sky', 'dashed'] },
    size: { control: 'inline-radio', options: ['sm', 'md'] },
  },
} satisfies Meta<typeof Pill>;

export default meta;
type Story = StoryObj<typeof meta>;

const row = { display: 'flex', gap: 'var(--ds-space-2)', alignItems: 'center', flexWrap: 'wrap' } as const;

export const Playground: Story = { args: { onRemove: () => {} } };

/** Status pills: each tone pairs a soft tint, a same-hue edge and an icon. */
export const Status: Story = {
  render: (args) => (
    <div style={row}>
      <Pill {...args} variant="success" icon="check-circle" label="Approved" />
      <Pill {...args} variant="warn" icon="pie-chart-2" label="In progress" />
      <Pill {...args} variant="dashed" label="Not applicable" />
      <Pill {...args} variant="danger" icon="close-circle" label="Failed" />
      <Pill {...args} variant="purple" icon="eye" label="Waiting for approval" />
      <Pill {...args} variant="accent" icon="round-arrow-right-up" label="Submitted" />
      <Pill {...args} variant="warn" icon="clock-circle" label="Pending" />
      <Pill {...args} variant="gray" icon="archive" label="Archived" />
    </div>
  ),
};

/** Removable tags and categories. */
export const Tags: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--ds-space-3)' }}>
      <div style={row}>
        <Pill {...args} variant="sky" icon="folder" label="Folders" onRemove={() => {}} />
        <Pill {...args} variant="sky" icon="file" label="Files" onRemove={() => {}} />
        <Pill {...args} variant="sky" icon="gallery" label="Images" onRemove={() => {}} />
      </div>
      <div style={row}>
        <Pill {...args} variant="pink" label="VIP" onRemove={() => {}} />
        <Pill {...args} variant="danger" label="Emergency" onRemove={() => {}} />
        <Pill {...args} variant="purple" label="High balance" onRemove={() => {}} />
        <Pill {...args} variant="accent" label="First visit" onRemove={() => {}} />
      </div>
    </div>
  ),
};

/** People and countries on the neutral pill; online status as a dot. */
export const PeopleAndPresence: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--ds-space-3)' }}>
      <div style={row}>
        <Pill {...args} label="Blake Daniels" avatar={<Avatar size="xs" name="Blake Daniels" />} />
        <Pill {...args} label="Liam Smith" avatar={<Avatar size="xs" name="Liam Smith" />} />
        <Pill {...args} label="Sophia Brown" avatar={<Avatar size="xs" name="Sophia Brown" />} />
      </div>
      <div style={row}>
        <Pill {...args} variant="success" dot label="Online" />
        <Pill {...args} variant="danger" dot label="Offline" />
      </div>
    </div>
  ),
};

export const Sizes: Story = {
  render: (args) => (
    <div style={row}>
      <Pill {...args} size="sm" label="Small" icon="tag" onRemove={() => {}} />
      <Pill {...args} size="md" label="Medium" icon="tag" onRemove={() => {}} />
    </div>
  ),
};

export const WithMedia: Story = {
  render: (args) => (
    <div style={row}>
      <Pill {...args} label="Acme" icon="case" onRemove={() => {}} />
      <Pill {...args} label="Ada Lovelace" avatar={<Avatar size="xs" name="Ada Lovelace" />} onRemove={() => {}} />
    </div>
  ),
};

export const States: Story = {
  render: (args) => (
    <div style={row}>
      <Pill {...args} label="Read only" />
      <Pill {...args} label="Removable" onRemove={() => {}} />
      <Pill {...args} label="Disabled" disabled onRemove={() => {}} />
    </div>
  ),
};

/** A listbox of pills: Tab in once, arrows move, Backspace/Delete remove. */
export const Container: Story = {
  render: (args) => {
    const [items, setItems] = useState(['Acme', 'Globex', 'Initech', 'Umbrella', 'Hooli']);
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--ds-space-4)', maxWidth: 'var(--ds-size-panel-md)' }}>
        <PillContainer label="Selected accounts">
          {items.map((name) => (
            <Pill key={name} {...args} label={name} icon="case" onRemove={() => setItems((all) => all.filter((n) => n !== name))} />
          ))}
        </PillContainer>
        <PillContainer label="Selected accounts (framed)" variant="framed" size="sm">
          {items.map((name) => (
            <Pill key={name} label={name} variant="accent" onRemove={() => setItems((all) => all.filter((n) => n !== name))} />
          ))}
        </PillContainer>
      </div>
    );
  },
};

export const Interactive: Story = {
  render: (args) => (
    <div style={row}>
      <Pill {...args} label="Status: Open" onClick={() => {}} onRemove={() => {}} />
      <Pill {...args} variant="accent" label="Design" href="#design" />
      <Pill {...args} variant="danger" label="Overdue" icon="danger-circle" onClick={() => {}} />
    </div>
  ),
};
