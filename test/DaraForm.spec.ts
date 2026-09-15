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

  it('options.mode prop이 바뀌면 core changeMode()가 반영된다', async () => {
    const wrapper = mount(DaraForm, {
      props: { options: { ...baseOptions, mode: 'new' } as FormOptions },
      attachTo: document.body,
    });

    const formEl = wrapper.find('form').element;
    expect(formEl.getAttribute('data-df-mode')).toBe('new');

    await wrapper.setProps({ options: { ...baseOptions, mode: 'view' } as FormOptions });
    expect(formEl.getAttribute('data-df-mode')).toBe('view');

    (wrapper.vm as any).changeMode('modify');
    expect(formEl.getAttribute('data-df-mode')).toBe('modify');

    wrapper.unmount();
  });

  it.each(['nick', 'agree', 'gender'])('removeField(%s) 후 DOM/field 정보/values 미러에서 모두 제거된다', async (name) => {
    const wrapper = mount(DaraForm, {
      props: {
        options: {
          fields: [
            ...baseOptions.fields,
            { name: 'nick', label: 'Nick', renderType: 'text' },
            {
              name: 'gender',
              label: 'Gender',
              renderType: 'radio',
              listItem: {
                list: [
                  { label: 'M', value: 'm' },
                  { label: 'F', value: 'f' },
                ],
              },
            },
          ],
        } as FormOptions,
      },
      attachTo: document.body,
    });

    expect((wrapper.vm as any).getField(name)).toBeTruthy();
    expect(name in (wrapper.vm as any).values).toBe(true);

    (wrapper.vm as any).removeField(name);
    await nextTick();

    expect(wrapper.find(`[name="df_${name}"]`).exists()).toBe(false);
    expect((wrapper.vm as any).getField(name)).toBeUndefined();
    expect(name in (wrapper.vm as any).values).toBe(false);
    expect(name in (wrapper.vm as any).getValue()).toBe(false);

    wrapper.unmount();
  });

  describe('conditional 필드와 removeField', () => {
    const conditionalOptions = () =>
      ({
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
          { name: 'extra', label: 'Extra', renderType: 'text', conditional: { field: 'type', eq: 'b' } },
        ],
      }) as FormOptions;

    it('conditional 필드를 제거한 뒤 값을 바꿔도 예외가 발생하지 않는다', async () => {
      const wrapper = mount(DaraForm, { props: { options: conditionalOptions() }, attachTo: document.body });

      (wrapper.vm as any).removeField('extra');

      expect(() => (wrapper.vm as any).setFieldValue('type', 'b')).not.toThrow();
      expect(() => (wrapper.vm as any).resetForm()).not.toThrow();
      expect(() => (wrapper.vm as any).isValidForm()).not.toThrow();
      await nextTick();

      expect('extra' in (wrapper.vm as any).values).toBe(false);

      wrapper.unmount();
    });

    it('조건 대상 필드를 제거하면 의존하는 conditional 필드가 즉시 숨겨진다', () => {
      const wrapper = mount(DaraForm, { props: { options: conditionalOptions() }, attachTo: document.body });

      (wrapper.vm as any).setFieldValue('type', 'b');
      const extraRow = () => (wrapper.vm as any).getFieldElement('extra').closest('.df-row') as Element;
      expect(extraRow().classList.contains('df-hidden')).toBe(false);

      (wrapper.vm as any).removeField('type');
      expect(extraRow().classList.contains('df-hidden')).toBe(true);

      wrapper.unmount();
    });

    it('제거한 필드와 같은 이름으로 다시 addField 할 수 있다', () => {
      const wrapper = mount(DaraForm, { props: { options: conditionalOptions() }, attachTo: document.body });

      (wrapper.vm as any).removeField('extra');
      expect(() => (wrapper.vm as any).addField({ name: 'extra', label: 'Extra', renderType: 'text', conditional: { field: 'type', eq: 'a' } })).not.toThrow();

      (wrapper.vm as any).setFieldValue('type', 'a');
      expect((wrapper.vm as any).getFieldElement('extra').closest('.df-row').classList.contains('df-hidden')).toBe(false);

      wrapper.unmount();
    });
  });

  describe('group/tab 하위 필드 removeField', () => {
    const groupOptions = () =>
      ({
        fields: [
          {
            label: 'Address',
            children: [
              { name: 'addr1', label: 'Addr1', renderType: 'text' },
              { name: 'addr2', label: 'Addr2', renderType: 'text', conditional: { field: 'addr1', eq: 'x' } },
            ],
          },
          { name: 'uid', label: 'ID', renderType: 'text' },
        ],
      }) as FormOptions;

    const tabOptions = () =>
      ({
        fields: [
          {
            name: 'tab',
            label: 'Tab',
            renderType: 'tab',
            children: [
              { label: 'tab1', children: [{ name: 't1', label: 'T1', renderType: 'text' }] },
              { label: 'tab2', children: [{ name: 't2', label: 'T2', renderType: 'text', required: true }] },
            ],
          },
          { name: 'uid', label: 'ID', renderType: 'text' },
        ],
      }) as FormOptions;

    it('group 하위 필드 하나만 제거하면 형제 필드는 유지된다', () => {
      const wrapper = mount(DaraForm, { props: { options: groupOptions() }, attachTo: document.body });
      const vm = wrapper.vm as any;

      vm.removeField('addr1');

      expect(wrapper.find('input[name="df_addr1"]').exists()).toBe(false);
      expect(vm.getField('addr1')).toBeUndefined();
      expect(wrapper.find('input[name="df_addr2"]').exists()).toBe(true);
      expect(vm.getField('addr2')).toBeTruthy();
      expect(vm.getField('Address').children.map((f: any) => f.name)).toEqual(['addr2']);
      expect(() => vm.setFieldValue('uid', 'a')).not.toThrow();

      wrapper.unmount();
    });

    it('group 하위 필드를 모두 제거하면 빈 row도 제거된다', () => {
      const wrapper = mount(DaraForm, { props: { options: groupOptions() }, attachTo: document.body });
      const vm = wrapper.vm as any;
      const groupKey = vm.getField('Address').$key;

      vm.removeField('addr1');
      vm.removeField('addr2');

      expect(wrapper.find(`[id="${groupKey}"]`).exists()).toBe(true);
      expect(wrapper.find(`[id="${groupKey}"]`).findAll('.df-row').length).toBe(0);

      wrapper.unmount();
    });

    it('group을 제거하면 하위 필드 DOM/field 정보/values가 모두 제거된다', async () => {
      const wrapper = mount(DaraForm, { props: { options: groupOptions() }, attachTo: document.body });
      const vm = wrapper.vm as any;

      vm.removeField('Address');
      await nextTick();

      expect(wrapper.find('input[name="df_addr1"]').exists()).toBe(false);
      expect(wrapper.find('input[name="df_addr2"]').exists()).toBe(false);
      expect(vm.getField('addr1')).toBeUndefined();
      expect(vm.getField('addr2')).toBeUndefined();
      expect(vm.getFields().map((f: any) => f.name)).toEqual(['uid']);
      expect(() => vm.setFieldValue('uid', 'x')).not.toThrow();
      expect(Object.keys(vm.values)).toEqual(['uid']);

      wrapper.unmount();
    });

    it('tab 패널을 제거하면 header/panel이 제거되고 값/유효성 검사에서 제외된다', async () => {
      const wrapper = mount(DaraForm, { props: { options: tabOptions() }, attachTo: document.body });
      const vm = wrapper.vm as any;
      const tab1Key = vm.getField('tab1').$key;
      const tab2Key = vm.getField('tab2').$key;

      expect(vm.isValidForm()).toBe(false); // tab2 > t2 required

      vm.removeField('tab2');
      await nextTick();

      expect(wrapper.find(`[data-tab-id="${tab2Key}"]`).exists()).toBe(false);
      expect(wrapper.find(`[tab-panel-id="${tab2Key}"]`).exists()).toBe(false);
      expect(vm.getField('tab2')).toBeUndefined();
      expect(Object.keys(vm.values.tab)).toEqual(['tab1']);
      expect(vm.isValidForm()).toBe(true);

      // 활성 탭(tab1)을 제거해도 오류 없이 header/panel이 제거된다
      vm.removeField('tab1');
      expect(wrapper.find(`[data-tab-id="${tab1Key}"]`).exists()).toBe(false);
      expect(vm.getField('tab').children.length).toBe(0);

      wrapper.unmount();
    });

    it('활성 탭을 제거하면 남은 첫 번째 탭이 활성화된다', () => {
      const wrapper = mount(DaraForm, { props: { options: tabOptions() }, attachTo: document.body });
      const vm = wrapper.vm as any;
      const tab2Key = vm.getField('tab2').$key;

      vm.removeField('tab1');

      expect(wrapper.find(`[data-tab-id="${tab2Key}"]`).classes()).toContain('active');
      expect(wrapper.find(`[tab-panel-id="${tab2Key}"]`).classes()).toContain('active');

      wrapper.unmount();
    });

    it('tab 필드를 제거하면 tab 패널 정보와 값이 모두 제거된다', async () => {
      const wrapper = mount(DaraForm, { props: { options: tabOptions() }, attachTo: document.body });
      const vm = wrapper.vm as any;

      vm.removeField('tab');
      await nextTick();

      expect(wrapper.find('input[name="df_t1"]').exists()).toBe(false);
      expect(vm.getField('tab')).toBeUndefined();
      expect(vm.getField('tab1')).toBeUndefined();
      expect(vm.getField('tab2')).toBeUndefined();
      expect(Object.keys(vm.values)).toEqual(['uid']);
      expect(vm.isValidForm()).toBe(true);

      wrapper.unmount();
    });
  });

  it('setFieldDisabled / isValidField를 core에 위임한다', () => {
    const wrapper = mount(DaraForm, {
      props: { options: baseOptions },
      attachTo: document.body,
    });

    (wrapper.vm as any).setFieldDisabled('uid', true);
    expect(wrapper.find('input[name="df_uid"]').attributes('disabled')).toBeDefined();

    expect((wrapper.vm as any).isValidField('uid')).toBe(false);
    (wrapper.vm as any).setFieldValue('uid', 'hong');
    expect((wrapper.vm as any).isValidField('uid')).toBe(true);

    wrapper.unmount();
  });

  it('rendererOptions(구 customOptions)가 core renderer에 전달된다', () => {
    const wrapper = mount(DaraForm, {
      props: {
        options: {
          fields: [{ name: 'memo', label: 'Memo', renderType: 'textarea', rendererOptions: { rows: 7 } }],
        } as FormOptions,
      },
      attachTo: document.body,
    });

    expect(wrapper.find('textarea').attributes('rows')).toBe('7');

    wrapper.unmount();
  });
});
