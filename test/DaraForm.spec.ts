import { mount } from '@vue/test-utils';
import { nextTick } from 'vue';
import { describe, expect, it } from 'vitest';

import { DaraForm } from '../src';
import type { FormOptions } from '../src';

const baseOptions: FormOptions = {
  fields: [
    { name: 'uid', label: 'ID', renderType: 'text', required: true },
    { name: 'agree', label: 'Agree', renderType: 'checkbox' },
  ],
} as FormOptions;

describe('DaraForm.vue', () => {
  it('mount 시 core가 실제 field DOM(input)을 생성한다', () => {
    const wrapper = mount(DaraForm, {
      props: { options: baseOptions },
      attachTo: document.body,
    });

    expect(wrapper.find('input[name="df_uid"]').exists()).toBe(true);
    expect(wrapper.find('input[name="df_agree"]').exists()).toBe(true);

    wrapper.unmount();
  });

  it('unmount 시 core DaraForm instance를 destroy한다', () => {
    const wrapper = mount(DaraForm, {
      props: { options: baseOptions },
      attachTo: document.body,
    });

    expect((wrapper.vm as any).form).toBeTruthy();

    wrapper.unmount();

    expect((wrapper.vm as any).form).toBeNull();
  });

  it('사용자가 input에 값을 입력하면(core → Vue) values 미러가 갱신된다', async () => {
    const wrapper = mount(DaraForm, {
      props: { options: baseOptions },
      attachTo: document.body,
    });

    const input = wrapper.find('input[name="df_uid"]').element as HTMLInputElement;
    input.value = 'hong';
    input.dispatchEvent(new Event('input', { bubbles: true }));

    await nextTick();

    expect((wrapper.vm as any).values.uid).toBe('hong');

    wrapper.unmount();
  });

  it('setFieldValue를 호출하면(Vue → core) 실제 input DOM 값이 바뀐다', async () => {
    const wrapper = mount(DaraForm, {
      props: { options: baseOptions },
      attachTo: document.body,
    });

    (wrapper.vm as any).setFieldValue('uid', 'vue-set');
    await nextTick();

    const input = wrapper.find('input[name="df_uid"]').element as HTMLInputElement;
    expect(input.value).toBe('vue-set');
    expect((wrapper.vm as any).values.uid).toBe('vue-set');

    wrapper.unmount();
  });

  it('required 필드가 비어있으면 isValidForm()이 false, 채우면 true', () => {
    const wrapper = mount(DaraForm, {
      props: { options: baseOptions },
      attachTo: document.body,
    });

    expect((wrapper.vm as any).isValidForm()).toBe(false);

    (wrapper.vm as any).setFieldValue('uid', 'hong');

    expect((wrapper.vm as any).isValidForm()).toBe(true);

    wrapper.unmount();
  });
});
