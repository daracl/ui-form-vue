<script setup lang="ts">
/**
 * renderType:"custom" 필드용 예시 Vue 컴포넌트.
 * defineVueRenderer()가 요구하는 getValue/setValue/valid 계약을 expose로 노출한다.
 */
import { ref } from 'vue';
import type { FormField } from '@daracl/form-vue';

defineProps<{ field: FormField }>();

const stars = ref(0);

function getValue() {
  return stars.value;
}

function setValue(value: unknown) {
  stars.value = typeof value === 'number' ? value : 0;
}

function valid() {
  return stars.value > 0 ? true : { message: '별점을 선택해주세요.' };
}

defineExpose({ getValue, setValue, valid });
</script>

<template>
  <span class="rating-field">
    <button v-for="n in 5" :key="n" type="button" :class="{ active: n <= stars }" @click="stars = n">★</button>
  </span>
</template>

<style scoped>
.rating-field button {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 18px;
  color: #ccc;
}
.rating-field button.active {
  color: #f5a623;
}
</style>
