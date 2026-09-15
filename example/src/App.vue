<script setup lang="ts">
import { computed, ref } from 'vue';
import { DaraForm, defineVueRenderer } from '@daracl/form-vue';
import type { FormMode, FormOptions } from '@daracl/form-vue';
import RatingField from './RatingField.vue';
import UidSummary from './UidSummary.vue';

const formRef = ref<InstanceType<typeof DaraForm> | null>(null);
const submitResult = ref('');
const mode = ref<FormMode>('new');

const baseOptions: FormOptions = {
  style: { position: 'left-right', labelWidth: 3 },
  fields: [
    { name: 'uid', label: 'ID', renderType: 'text', required: true, placeholder: '아이디를 입력하세요' },
    { name: 'agree', label: '약관 동의', renderType: 'checkbox' },
    {
      name: 'type',
      label: '문의 유형',
      renderType: 'dropdown',
      listItem: {
        list: [
          { label: '일반 문의', value: 'general' },
          { label: '기타', value: 'etc' },
        ],
      },
    },
    { name: 'extra', label: '기타 사유', renderType: 'text', conditional: { field: 'type', eq: 'etc' } },
    { name: 'memo', label: '메모', renderType: 'textarea', rendererOptions: { rows: 4 } },
    { name: 'rating', label: '만족도', renderType: 'custom', required: true, renderer: defineVueRenderer(RatingField) },
  ],
} as FormOptions;

// mode는 core changeMode()로 런타임 변경이 반영된다 (fields 등 나머지 옵션은 mount 시 1회만 사용)
const options = computed(() => ({ ...baseOptions, mode: mode.value }) as FormOptions);

function toggleMode() {
  mode.value = mode.value === 'view' ? 'new' : 'view';
}

function onSubmit() {
  if (!formRef.value?.isValidForm()) {
    submitResult.value = '유효성 검증 실패';
    return;
  }
  submitResult.value = JSON.stringify(formRef.value.getValue(false));
}
</script>

<template>
  <h1>@daracl/form-vue example</h1>

  <DaraForm ref="formRef" :options="options">
    <template #default="{ values }">
      <UidSummary />
      <pre>{{ values }}</pre>
      <button type="button" @click="onSubmit">Submit</button>
      <button type="button" @click="toggleMode">mode: {{ mode }}</button>
      <p v-if="submitResult">{{ submitResult }}</p>
    </template>
  </DaraForm>
</template>
