import type { Meta, StoryObj } from '@storybook/angular';
import { ChoiceField } from './choice-field';

const meta: Meta<ChoiceField> = {
  title: 'Form/ChoiceField',
  component: ChoiceField,
  tags: ['autodocs'],
  args: {
    options: [
      { value: 'new', label: '新進件' },
      { value: 'review', label: '審核中' },
      { value: 'closed', label: '已結案' },
    ],
  },
};
export default meta;
type Story = StoryObj<ChoiceField>;

export const Default: Story = {};

export const ButtonGroup: Story = {
  args: { displayMode: 'button-group' },
};