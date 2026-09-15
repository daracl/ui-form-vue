import { mount } from '@vue/test-utils';
import { defineComponent, h, nextTick, onUnmounted, ref } from 'vue';
import { describe, expect, it } from 'vitest';

import { DaraForm, defineVueRenderer } from '../src';
import type { FormOptions } from '../src';

const CounterField = defineComponent({
  name: 'CounterField',
  props: { field: { type: Object, required: true } },
  setup(_, { expose }) {
    const val = ref('');

    expose({
      getValue: () => val.value,
      setValue: (v: unknown) => {
        val.value = (v as string) ?? '';
      },
      valid: () => (val.value ? true : { message: 'required' }),
    });

    return () =>
      h('input', {
        class: 'counter-input',
        value: val.value,
        onInput: (e: Event) => {
          val.value = (e.target as HTMLInputElement).value;
        },
      });
  },
});

describe('defineVueRenderer', () => {
  it('renderType:"custom" 필드 안에 Vue 컴포넌트를 마운트하고 core getValue/setValue와 연결된다', async () => {
    const options: FormOptions = {
      fields: [{ name: 'custom1', label: 'Custom', renderType: 'custom', renderer: defineVueRenderer(CounterField) }],
    } as FormOptions;

    const wrapper = mount(DaraForm, {
      props: { options },
      attachTo: document.body,
    });

    const innerInput = wrapper.find('input.counter-input');
    expect(innerInput.exists()).toBe(true);

    (wrapper.vm as any).setFieldValue('custom1', 'hi');
    await nextTick();

    expect((innerInput.element as HTMLInputElement).value).toBe('hi');
    expect((wrapper.vm as any).getFieldValue('custom1')).toBe('hi');

    (innerInput.element as HTMLInputElement).value = 'typed';
    innerInput.element.dispatchEvent(new Event('input', { bubbles: true }));
    await nextTick();

    expect((wrapper.vm as any).getFieldValue('custom1')).toBe('typed');

    wrapper.unmount();
  });

  it('group을 removeField 하면 하위 custom 필드의 Vue 앱이 unmount 된다', () => {
    let unmountedCount = 0;
    const TrackedField = defineComponent({
      name: 'TrackedField',
      props: { field: { type: Object, required: true } },
      setup() {
        onUnmounted(() => {
          unmountedCount += 1;
        });
        return () => h('span', { class: 'tracked-field' });
      },
    });

    const options: FormOptions = {
      fields: [
        {
          label: 'Group',
          children: [
            { name: 'c1', label: 'C1', renderType: 'custom', renderer: defineVueRenderer(TrackedField) },
            { name: 'c2', label: 'C2', renderType: 'text' },
          ],
        },
      ],
    } as FormOptions;

    const wrapper = mount(DaraForm, { props: { options }, attachTo: document.body });

    expect(wrapper.find('.tracked-field').exists()).toBe(true);

    (wrapper.vm as any).removeField('Group');

    expect(unmountedCount).toBe(1);
    expect(wrapper.find('.tracked-field').exists()).toBe(false);

    wrapper.unmount();
    expect(unmountedCount).toBe(1);
  });

  // NOTE: core의 CustomRender/TabRender/GridRender.valid()는 `this.customFunction.valid`가
  // 있을 때 검증 결과를 계산해 invalidMessage()로 화면에는 반영하면서도 `return;`(bare return)으로
  // 실제 반환값을 버린다 — FieldInfoMap.getFieldValidation()이 그 undefined에서
  // `.message`를 읽으려 해 validForm()/isValidForm()이 예외를 던진다(Vue 연동과 무관한
  // 기존 core 버그). 그래서 defineVueRenderer가 valid()를 노출하는 필드에 대한
  // isValidForm() 회귀 테스트는 core가 수정되기 전까지 추가하지 않는다.
});
