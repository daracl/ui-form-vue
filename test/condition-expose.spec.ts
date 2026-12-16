import type { UseDaraFormReturn } from '../src';
import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { defineComponent, h } from 'vue';
import { DaraForm, useDaraForm } from '../src';

const options = { fields: [{ name: 'title', label: '제목' }] };

describe('조건 재계산 공개 메소드', () => {
  it('DaraForm 컴포넌트가 conditionCheck와 subscribe를 노출한다', () => {
    const wrapper = mount(DaraForm, { props: { options }, attachTo: document.body });
    const api = wrapper.vm as unknown as { conditionCheck: () => void; subscribe: (listener: () => void) => () => void };
    let calls = 0;
    const unsubscribe = api.subscribe(() => calls++);
    api.conditionCheck();
    expect(calls).toBe(1);
    unsubscribe();
    api.conditionCheck();
    expect(calls).toBe(1);
    wrapper.unmount();
  });

  it('useDaraForm이 conditionCheck와 subscribe를 반환한다', () => {
    let api: UseDaraFormReturn | undefined;
    const Host = defineComponent({
      setup() {
        api = useDaraForm(options);
        return () => h('form', { ref: api?.formRef });
      },
    });
    const wrapper = mount(Host, { attachTo: document.body });
    let calls = 0;
    const unsubscribe = api!.subscribe(() => calls++);
    api!.conditionCheck();
    expect(calls).toBe(1);
    unsubscribe();
    wrapper.unmount();
  });
});
