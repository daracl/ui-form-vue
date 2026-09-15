import { mount } from '@vue/test-utils';
import { defineComponent, h, nextTick } from 'vue';
import { describe, expect, it } from 'vitest';

import { DaraForm, defineVueRenderer, useDaraField, useInjectedDaraForm } from '../src';
import type { FormOptions } from '../src';

const FieldProbe = defineComponent({
  name: 'FieldProbe',
  props: { name: { type: String, required: true } },
  setup(props, { expose }) {
    const form = useInjectedDaraForm();
    const field = useDaraField(form, props.name);
    expose({ field });
    return () => h('div');
  },
});

describe('useDaraField', () => {
  it('field.value로 값을 읽고 쓸 수 있다 (v-model 대상)', async () => {
    const options: FormOptions = {
      fields: [{ name: 'uid', label: 'ID', renderType: 'text' }],
    } as FormOptions;

    const wrapper = mount(DaraForm, {
      props: { options },
      slots: { default: () => h(FieldProbe, { name: 'uid' }) },
      attachTo: document.body,
    });

    await nextTick();
    const probe = wrapper.findComponent(FieldProbe);

    expect((probe.vm as any).field.value.value).toBe('');

    const input = wrapper.find('input[name="df_uid"]').element as HTMLInputElement;
    input.value = 'typed';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await nextTick();

    expect((probe.vm as any).field.value.value).toBe('typed');

    (probe.vm as any).field.value.value = 'from-vue';
    await nextTick();

    expect(input.value).toBe('from-vue');

    wrapper.unmount();
  });

  it('required 필드가 비어있으면 revalidate() 후 error가 채워진다', async () => {
    const options: FormOptions = {
      fields: [{ name: 'uid', label: 'ID', renderType: 'text', required: true }],
    } as FormOptions;

    const wrapper = mount(DaraForm, {
      props: { options },
      slots: { default: () => h(FieldProbe, { name: 'uid' }) },
      attachTo: document.body,
    });

    await nextTick();
    const probe = wrapper.findComponent(FieldProbe);

    (probe.vm as any).field.revalidate();
    await nextTick();

    expect((probe.vm as any).field.error.value).not.toBeNull();

    (probe.vm as any).field.value.value = 'ok';
    (probe.vm as any).field.revalidate();
    await nextTick();

    expect((probe.vm as any).field.error.value).toBeNull();

    wrapper.unmount();
  });

  it('conditional 필드는 조건이 맞을 때만 visible이 true가 된다', async () => {
    const options: FormOptions = {
      fields: [
        {
          name: 'type',
          label: 'Type',
          renderType: 'dropdown',
          listItem: {
            list: [
              { label: 'A', value: 'a' },
              { label: 'B', value: 'b' },
            ],
          },
        },
        {
          name: 'extra',
          label: 'Extra',
          renderType: 'text',
          conditional: { field: 'type', eq: 'b' },
        },
      ],
    } as FormOptions;

    const wrapper = mount(DaraForm, {
      props: { options },
      slots: { default: () => h(FieldProbe, { name: 'extra' }) },
      attachTo: document.body,
    });

    await nextTick();
    const probe = wrapper.findComponent(FieldProbe);

    expect((probe.vm as any).field.visible.value).toBe(false);

    (wrapper.vm as any).setFieldValue('type', 'b');
    await nextTick();

    expect((probe.vm as any).field.visible.value).toBe(true);

    wrapper.unmount();
  });

  it('valid 훅이 있는 custom 필드에 연결해도 core 알림 루프가 예외로 깨지지 않는다', async () => {
    const ValidField = defineComponent({
      name: 'ValidField',
      props: { field: { type: Object, required: true } },
      setup(_, { expose }) {
        let val = '';
        expose({
          getValue: () => val,
          setValue: (v: unknown) => {
            val = (v as string) ?? '';
          },
          valid: () => (val ? true : { message: 'required' }),
        });
        return () => h('span');
      },
    });

    const options: FormOptions = {
      fields: [{ name: 'custom1', label: 'Custom', renderType: 'custom', renderer: defineVueRenderer(ValidField) }],
    } as FormOptions;

    const wrapper = mount(DaraForm, {
      props: { options },
      slots: { default: () => h(FieldProbe, { name: 'custom1' }) },
      attachTo: document.body,
    });

    await nextTick();
    const probe = wrapper.findComponent(FieldProbe);

    expect(() => (wrapper.vm as any).setFieldValue('custom1', 'x')).not.toThrow();
    await nextTick();

    expect((probe.vm as any).field.value.value).toBe('x');
    expect((probe.vm as any).field.error.value).toBeNull();

    wrapper.unmount();
  });
});
