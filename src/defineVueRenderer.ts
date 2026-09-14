import type { FormField } from '@daracl/form';
import { createApp } from 'vue';
import type { App, Component } from 'vue';

/**
 * renderType:"custom" 필드 컴포넌트가 core CustomRender와 주고받는 계약.
 * (모두 선택 사항 — 구현하지 않은 항목은 defineVueRenderer가 기본값으로 대체한다)
 */
export interface VueFieldExpose {
  value?: unknown;
  getValue?: () => unknown;
  setValue?: (value: unknown) => void;
  valid?: () => boolean | { message: string };
  focus?: () => void;
}

/**
 * Vue 컴포넌트를 core의 `field.renderer` 커스텀 렌더러 계약(plain lifecycle-hook object:
 * mounted/getValue/setValue/getElement/valid/focus)에 맞춰 감싸는 어댑터.
 *
 * core(CustomRender)는 이 객체의 메서드를 자신의 Render 인스턴스에 `this`를 바인딩해
 * 호출하므로, 여기서 `this`에 저장한 `__vueApp`/`__vueVm`은 field별로 독립적이다.
 * Vue 앱은 부모 앱과 별도의 독립 root로 마운트한다(전역 plugin/provide 공유는 하지 않음 —
 * 필요해지면 이후 appContext 공유 방식으로 확장 가능).
 *
 * core에는 커스텀 렌더러 전용 unmount 훅이 없으므로, 이 앱들의 정리는
 * useDaraForm()의 onBeforeUnmount에서 필드를 순회하며 처리한다.
 */
export function defineVueRenderer(component: Component, propsFactory?: (field: FormField) => Record<string, any>) {
  return {
    mounted(this: { __vueApp?: App; __vueRoot?: HTMLElement | null; __vueVm?: VueFieldExpose | null }, field: FormField, rowElement: HTMLElement) {
      const mountEl = (rowElement.querySelector('.df-field') as HTMLElement | null) ?? rowElement;
      const props = propsFactory ? propsFactory(field) : { field };

      // component를 직접 root로 마운트해야 app.mount()가 그 컴포넌트 자신의 expose()를
      // 돌려준다. render 함수로 한 겹 감싸면 app.mount()는 그 wrapper의 인스턴스를
      // 반환하고, 실제 getValue/setValue/valid를 노출한 component 인스턴스에는
      // 접근할 방법이 없어진다.
      const app = createApp(component, props);

      this.__vueApp = app;
      this.__vueRoot = mountEl;
      this.__vueVm = app.mount(mountEl) as unknown as VueFieldExpose;
    },

    getValue(this: { __vueVm?: VueFieldExpose | null }) {
      const vm = this.__vueVm;
      if (!vm) return undefined;
      return typeof vm.getValue === 'function' ? vm.getValue() : vm.value;
    },

    setValue(this: { __vueVm?: VueFieldExpose | null }, value: unknown) {
      const vm = this.__vueVm;
      if (!vm) return;
      if (typeof vm.setValue === 'function') {
        vm.setValue(value);
      } else {
        vm.value = value;
      }
    },

    valid(this: { __vueVm?: VueFieldExpose | null }) {
      const vm = this.__vueVm;
      if (vm && typeof vm.valid === 'function') {
        return vm.valid();
      }
      return true;
    },

    getElement(this: { __vueRoot?: HTMLElement | null }) {
      return this.__vueRoot ?? null;
    },

    focus(this: { __vueVm?: VueFieldExpose | null }) {
      this.__vueVm?.focus?.();
    },
  };
}
