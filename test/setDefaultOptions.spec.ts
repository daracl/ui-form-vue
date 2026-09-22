import { mount } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vitest';

import { DaraForm, setDefaultOptions } from '../src';
import type { FormOptions } from '../src';

const baseOptions = {
  fields: [{ name: 'uid', label: 'ID', renderType: 'text' }],
} as unknown as FormOptions;

// core DEFAULT_OPTIONS/메시지는 모듈 전역이므로 테스트 사이에 기본값으로 되돌려 둔다.
afterEach(() => {
  setDefaultOptions({
    style: { width: '100%', labelWidth: 3, valueWidth: 9, position: 'left-right' },
    mode: 'new',
  }, {} as any);
});

describe('setDefaultOptions', () => {
  it('전역 기본 옵션이 이후 mount 되는 폼에 적용된다', () => {
    setDefaultOptions({ style: { position: 'top' } });

    const wrapper = mount(DaraForm, {
      props: { options: baseOptions },
      attachTo: document.body,
    });

    expect((wrapper.vm as any).getOptions().style.position).toBe('top');

    wrapper.unmount();
  });

  it('지정하지 않은 항목은 core 기본값이 유지된다', () => {
    setDefaultOptions({ style: { labelWidth: 5 } });

    const wrapper = mount(DaraForm, {
      props: { options: baseOptions },
      attachTo: document.body,
    });

    const style = (wrapper.vm as any).getOptions().style;
    expect(style.labelWidth).toBe(5);
    expect(style.width).toBe('100%');
    expect(style.position).toBe('left-right');

    wrapper.unmount();
  });

  it('폼 자체 options가 전역 기본 옵션보다 우선한다', () => {
    setDefaultOptions({ style: { position: 'top' } });

    const wrapper = mount(DaraForm, {
      props: { options: { ...baseOptions, style: { position: 'left' } } as unknown as FormOptions },
      attachTo: document.body,
    });

    expect((wrapper.vm as any).getOptions().style.position).toBe('left');

    wrapper.unmount();
  });

  it('message를 함께 넘기면 검증 메시지가 교체된다', () => {
    setDefaultOptions({}, { required: 'required custom message' } as any);

    const wrapper = mount(DaraForm, {
      props: { options: { fields: [{ name: 'uid', label: 'ID', renderType: 'text', required: true }] } as unknown as FormOptions },
      attachTo: document.body,
    });

    expect((wrapper.vm as any).isValidForm()).toBe(false);
    expect(wrapper.find('.df-help-message').text()).toContain('required custom message');

    wrapper.unmount();
  });
});
