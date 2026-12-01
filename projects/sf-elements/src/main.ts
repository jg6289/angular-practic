import { provideZonelessChangeDetection } from '@angular/core';
import { createApplication } from '@angular/platform-browser';
import { createCustomElement } from '@angular/elements';
import { ChoiceField } from '../../../src/app/choice-field/choice-field';

(async () => {
  // 1. 建立 Angular 執行環境（不畫任何頁面）
  const app = await createApplication({
    providers: [provideZonelessChangeDetection()],
  });

  // 2. 把 ChoiceField 包裝成 Web Component
  const element = createCustomElement(ChoiceField, { injector: app.injector });

  // 3. 向瀏覽器註冊標籤名稱
  customElements.define('sf-choice-field', element);
})();