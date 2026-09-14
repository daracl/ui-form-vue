<script setup lang="ts">
/**
 * <DaraForm> 하위 어디서든 useInjectedDaraForm() + useDaraField()로
 * 특정 필드 하나만 뽑아서 양방향으로 바인딩할 수 있음을 보여주는 예시.
 */
import { useDaraField, useInjectedDaraForm } from '@daracl/form-vue';

const form = useInjectedDaraForm();
const uid = useDaraField<string>(form, 'uid');
</script>

<template>
  <p>
    입력한 ID: <strong>{{ uid.value.value || '(empty)' }}</strong>
    <span v-if="uid.error.value" style="color: #d33"> — {{ uid.error.value }}</span>
  </p>
</template>
