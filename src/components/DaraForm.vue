<script setup lang="ts">
import type { DaraFormProps } from '../types';
/**
 * @daracl/form(core)의 DaraForm 인스턴스를 감싸는 Vue 3 wrapper 컴포넌트.
 *
 * core가 실제 필드 DOM(입력/체크박스/드롭다운 등)을 전부 직접 그리고 관리하므로,
 * 이 컴포넌트는 core가 온전히 소유할 빈 컨테이너(<form ref>)를 마운트/언마운트하는
 * 역할만 담당한다 — core의 렌더링 결과를 Vue 템플릿으로 다시 그리지 않는다.
 * 그래서 컨테이너 엘리먼트 자체에는 슬롯을 넣지 않고(같은 부모를 Vue와 core가
 * 동시에 소유하면 안전하지 않다), 슬롯은 컨테이너의 형제로만 노출한다.
 */
import { provide, watch } from 'vue';
import { DARA_FORM_INJECTION_KEY } from '../injectionKey';
import { useDaraForm } from '../useDaraForm';

defineOptions({ name: 'DaraForm' });

const props = defineProps<DaraFormProps>();

const {
  formRef,
  form,
  values,
  getValue,
  getFormDataValue,
  setValue,
  getFieldValue,
  setFieldValue,
  setFieldItems,
  getField,
  getFieldElement,
  getFields,
  setFields,
  isValidForm,
  validForm,
  isValidField,
  resetForm,
  resetField,
  addField,
  removeField,
  setFieldDisabled,
  setFieldDescription,
  changeMode,
  conditionCheck,
  subscribe,
  getOptions,
} = useDaraForm(props.options, props.message);

// options 자체는 mount 시 한 번만 core에 전달되지만, mode는 core가 changeMode()로
// 런타임 변경을 지원하므로 prop 변경을 그대로 반영한다.
watch(
  () => props.options.mode,
  (mode) => {
    if (mode) changeMode(mode);
  },
);

provide(DARA_FORM_INJECTION_KEY, form);

defineExpose({
  form,
  values,
  getValue,
  getFormDataValue,
  setValue,
  getFieldValue,
  setFieldValue,
  setFieldItems,
  getField,
  getFieldElement,
  getFields,
  setFields,
  isValidForm,
  validForm,
  isValidField,
  resetForm,
  resetField,
  addField,
  removeField,
  setFieldDisabled,
  setFieldDescription,
  changeMode,
  conditionCheck,
  subscribe,
  getOptions,
});
</script>

<template>
  <div class="dara-form-vue-container">
    <form ref="formRef"></form>
    <slot :form="form" :values="values"></slot>
  </div>
</template>
