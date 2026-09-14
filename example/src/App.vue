<script setup lang="ts">
import { ref } from 'vue';
import { DaraForm, defineVueRenderer } from '@daracl/form-vue';
import type { FormOptions } from '@daracl/form-vue';
import RatingField from './RatingField.vue';
import UidSummary from './UidSummary.vue';

const formRef = ref<InstanceType<typeof DaraForm> | null>(null);
const submitResult = ref('');

const options: FormOptions = {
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
    { name: 'rating', label: '만족도', renderType: 'custom', required: true, renderer: defineVueRenderer(RatingField) },
  ],
} as FormOptions;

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
      <p v-if="submitResult">{{ submitResult }}</p>
    </template>
  </DaraForm>
</template>
