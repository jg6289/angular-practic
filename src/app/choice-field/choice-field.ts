import { Component, ElementRef, computed, inject, input, model, signal } from '@angular/core';
import { ControlValueAccessor, NgControl } from '@angular/forms';

export interface ChoiceOption {
  value: string;
  label: string;
  disabled?: boolean;
}

/**
 * 選擇欄位：支援下拉選單（select）與按鈕群組（button-group）兩種顯示方式。
 *
 * **可自訂的 CSS 變數**（設定在 sf-choice-field 或其上層元素）
 *
 * | 變數 | 預設值 | 用途 |
 * |---|---|---|
 * | `--color-sf-bg` | `#ffffff` | 背景 |
 * | `--color-sf-text` | `#1f2937` | 文字 |
 * | `--color-sf-muted` | `#6b7280` | placeholder、清除鈕 |
 * | `--color-sf-border` | `#d1d5db` | 框線 |
 * | `--color-sf-hover` | `#f3f4f6` | 懸浮背景 |
 * | `--color-sf-primary` | `#2563eb` | 選中狀態 |
 * | `--color-sf-on-primary` | `#ffffff` | 選中按鈕上的文字 |
 * | `--radius-sf` | `0px` | 圓角 |
 *
 * 必填錯誤時的紅色框線固定，不開放修改。
 */

@Component({
  selector: 'sf-choice-field',
  templateUrl: './choice-field.html',
  host: {
    class: 'group block',
    '[attr.data-invalid]': "invalid ? 'true' : null",
  },
})
export class ChoiceField implements ControlValueAccessor {
  // ===== 對外參數 =====
  /** 顯示方式：下拉選單或按鈕群組 */
  displayMode = input<'button-group' | 'select'>('select');
  /** 選項清單，可個別設定 disabled */
  options = input<ChoiceOption[]>([]);
  /** 目前選取的值，未選取為 null */
  value = model<string | null>(null);
  /** 是否停用整個元件（也可由表單的 disable() 控制） */
  disabled = input(false);
  /** select 模式未選取時顯示的文字 */
  placeholder = input('請選擇');

  // ===== 內部狀態 =====
  private host = inject(ElementRef<HTMLElement>);
  private formDisabled = signal(false);
  protected isDisabled = computed(() => this.disabled() || this.formDisabled());

  // select 模式：面板是否展開、觸發框要顯示的文字
  protected open = signal(false);
  protected selectedLabel = computed(
    () => this.options().find(o => o.value === this.value())?.label ?? null,
  );

  // ===== 表單串接 =====
  // 取得使用者綁定的表單控制項（formControl / formControlName / ngModel）
  private ngControl = inject(NgControl, { self: true, optional: true });

  constructor() {
    if (this.ngControl) this.ngControl.valueAccessor = this;
  }

  // 驗證失敗且已操作過 → 邊框變紅（錯誤訊息由使用者自己顯示）
  get invalid(): boolean {
    return !!(this.ngControl?.invalid && this.ngControl?.touched);
  }

  private onChange: (v: string | null) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(v: string | null): void {
    this.value.set(v ?? null);
  }
  registerOnChange(fn: (v: string | null) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(isDisabled: boolean): void {
    this.formDisabled.set(isDisabled);
  }

  // ===== 互動 =====
  protected pick(v: string) {
    // button-group：再點一次可取消；select：直接選定並收起面板
    const next = this.displayMode() === 'button-group' && this.value() === v ? null : v;
    this.value.set(next);
    this.onChange(next);
    this.open.set(false);
    this.onTouched();
  }

  protected clear() {
    this.value.set(null);
    this.onChange(null);
    this.open.set(false);
  }

  protected toggle() {
    this.open.update(o => !o);
  }

  // 焦點離開整個元件時：收起面板、通知表單已操作過
  protected onFocusOut(e: FocusEvent) {
    const to = e.relatedTarget as Node | null;
    if (!to || !this.host.nativeElement.contains(to)) {
      this.open.set(false);
      this.onTouched();
    }
  }
}