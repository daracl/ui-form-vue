<script setup lang="ts">
/**
 * @daracl/form(core)의 DaraForm 인스턴스를 감싸는 Vue 3 wrapper 컴포넌트.
 *
 * core가 실제 필드 DOM(입력/체크박스/드롭다운 등)을 전부 직접 그리고 관리하므로,
 * 이 컴포넌트는 core가 온전히 소유할 빈 컨테이너(<form ref>)를 마운트/언마운트하는
 * 역할만 담당한다 — core의 렌더링 결과를 Vue 템플릿으로 다시 그리지 않는다.
 * 그래서 컨테이너 엘리먼트 자체에는 슬롯을 넣지 않고(같은 부모를 Vue와 core가
 * 동시에 소유하면 안전하지 않다), 슬롯은 컨테이너의 형제로만 노출한다.
 */
import { provide } from 'vue';
import type { DaraFormProps } from '../types';
import { useDaraForm } from '../useDaraForm';
import { DARA_FORM_INJECTION_KEY } from '../injectionKey';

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
  isValidForm,
  validForm,
  resetForm,
  resetField,
  addField,
  removeField,
} = useDaraForm(props.options, props.message);

provide(DARA_FORM_INJECTION_KEY, form);

defineExpose({
  form,
  values,
  getValue,
  getFormDataValue,
  setValue,
  getFieldValue,
  setFieldValue,
  isValidForm,
  validForm,
  resetForm,
  resetField,
  addField,
  removeField,
});
</script>

<template>
  <div class="dara-form-vue-container">
    <form ref="formRef"></form>
    <slot :form="form" :values="values"></slot>
  </div>
</template>
