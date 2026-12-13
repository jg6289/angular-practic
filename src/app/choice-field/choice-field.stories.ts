import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { expect, fn, userEvent, within } from 'storybook/test';

import { ChoiceField, ChoiceOption } from './choice-field';

// valueChange 是 model() 自動產生的 output，補進型別讓 args 可以掛 spy
type ChoiceFieldArgs = ChoiceField & { valueChange?: (v: string | null) => void };

// ===== 測試資料 =====
const statusOptions: ChoiceOption[] = [
  { value: 'new', label: '新進件' },
  { value: 'review', label: '審核中' },
  { value: 'closed', label: '已結案' },
  { value: 'reject', label: '退件' },
];

const manyOptions: ChoiceOption[] = Array.from({ length: 30 }, (_, i) => ({
  value: `B${String(i + 1).padStart(3, '0')}`,
  label: `分行 ${String(i + 1).padStart(3, '0')}`,
}));

const longLabelOptions: ChoiceOption[] = [
  { value: 'a', label: '這是一個非常非常長的選項文字，用來檢查元件在空間不足時是否會換行或截斷' },
  { value: 'b', label: '短選項' },
  { value: 'c', label: 'ThisIsAVeryLongEnglishLabelWithoutAnySpacesToTestOverflowBehavior' },
];

// ===== Meta：共用設定 =====
const meta: Meta<ChoiceFieldArgs> = {
  title: 'Form/ChoiceField',
  component: ChoiceField,
  tags: ['autodocs'],
  argTypes: {
    displayMode: {
      control: 'inline-radio',
      options: ['select', 'button-group'],
    },
  },
  args: {
    displayMode: 'select',
    options: statusOptions,
    value: null,
    disabled: false,
    placeholder: '請選擇',
    valueChange: fn(),
  },
};

export default meta;
type Story = StoryObj<ChoiceFieldArgs>;

// ===== 顯示模式 =====
export const Select: Story = {};

export const ButtonGroup: Story = {
  args: { displayMode: 'button-group' },
};

// ===== 常見狀態 =====
export const WithValue: Story = {
  args: { value: 'review' },
};

export const Disabled: Story = {
  args: { value: 'closed', disabled: true },
};

export const DisabledOption: Story = {
  args: {
    displayMode: 'button-group',
    options: statusOptions.map(o => (o.value === 'reject' ? { ...o, disabled: true } : o)),
  },
};

// ===== 邊界狀態 =====
export const Empty: Story = {
  args: { options: [] },
};

export const ManyOptions: Story = {
  args: { options: manyOptions },
};

export const LongLabel: Story = {
  args: { options: longLabelOptions },
};

// ===== 表單整合：必填未選 → 邊框變紅 =====
export const Invalid: Story = {
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule] })],
  render: args => {
    const ctrl = new FormControl<string | null>(null, Validators.required);
    ctrl.markAsTouched();
    return {
      props: { ...args, ctrl },
      template: `
        <sf-choice-field
          [formControl]="ctrl"
          [options]="options"
          [displayMode]="displayMode"
          [placeholder]="placeholder" />
      `,
    };
  },
};

// ===== 互動測試：點選後再點一次會取消 =====
export const ButtonGroupInteraction: Story = {
  args: { displayMode: 'button-group' },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const option = canvas.getByRole('button', { name: '審核中' });

    await userEvent.click(option);
    await expect(args.valueChange).toHaveBeenLastCalledWith('review');

    await userEvent.click(option);
    await expect(args.valueChange).toHaveBeenLastCalledWith(null);
  },
};