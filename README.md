# @daracl/form-vue

[@daracl/form](https://github.com/daracl/ui-form) (`DaraForm`)의 **Vue 3 integration**입니다.

이 패키지는 DaraForm을 Vue로 다시 구현한 것이 아닙니다. `@daracl/form`의 Form/Field/Validation/Conditional 로직은
전혀 손대지 않고 그대로 사용하며, 이 패키지는 오직 다음만 담당합니다.

- core `DaraForm` 인스턴스를 Vue 컴포넌트 lifecycle(mount/unmount)에 연결
- core의 값/검증/conditional 결과를 Vue의 reactive 시스템으로 미러링
- `renderType:"custom"` 필드에 Vue 컴포넌트를 마운트하는 어댑터

## Installation

```sh
npm install @daracl/form @daracl/form-vue vue
```

`@daracl/form`의 스타일도 별도로 import해야 합니다.

```ts
import '@daracl/form/dist/daracl.form.css';
```

## Quick Start

```vue
<script setup lang="ts">
import { DaraForm } from '@daracl/form-vue';
import type { FormOptions } from '@daracl/form-vue';

const options: FormOptions = {
  fields: [
    { name: 'uid', label: 'ID', renderType: 'text', required: true },
    { name: 'password', label: 'Password', renderType: 'password', required: true },
  ],
};
</script>

<template>
  <DaraForm :options="options" />
</template>
```

`<DaraForm>`은 core `DaraForm`이 소유하는 빈 컨테이너(`<form>`)만 마운트합니다. 실제 input/checkbox/dropdown
DOM은 지금까지와 동일하게 core의 `Render` 클래스들이 직접 그립니다 — Vue는 그 결과를 다시 그리지 않습니다.

## useDaraForm

`<DaraForm>`은 내부적으로 `useDaraForm()`을 사용합니다. 컴포넌트 대신 composable을 직접 쓸 수도 있습니다.

```ts
import { useDaraForm } from '@daracl/form-vue';

const { formRef, form, values, getValue, setValue, isValidForm, resetForm } = useDaraForm(options);
```

```vue
<template>
  <form ref="formRef"></form>
</template>
```

- `form`: core `DaraForm` 인스턴스(`shallowRef`). mount 이전에는 `null`.
- `values`: `form.getValue(false)`를 기반으로 하는 reactive 미러. **읽기 전용으로만 사용**하세요 — 값을 바꾸려면
  `setValue`/`setFieldValue` 또는 field의 `v-model`을 사용해야 합니다(`values` 자체를 직접 mutate해도 core에는
  반영되지 않습니다).
- 그 외 아래 메서드는 core `DaraForm`의 동명 메서드를 그대로 위임합니다. `<DaraForm ref>`로도 동일하게 노출됩니다.

| 분류 | 메서드 |
| --- | --- |
| 값 | `getValue`, `getFormDataValue`, `setValue`, `getFieldValue`, `setFieldValue`, `setFieldItems` |
| 필드 | `getField`, `getFieldElement`, `getFields`, `setFields`, `addField`, `removeField`, `setFieldDisabled`, `setFieldDescription` |
| 검증 | `isValidForm`, `validForm`, `isValidField` |
| 초기화/상태 | `resetForm`, `resetField`, `changeMode`, `getOptions` |

- `getValue(true)` / `getFormDataValue(true)`는 core와 동일하게 **검증 후 resolve 되는 `Promise`**를 반환합니다
  (검증 실패 시 reject). 인자가 없거나 `false`이면 값을 즉시 반환합니다.
- `removeField`는 group 하위 필드, tab 패널(내부 필드 포함)을 함께 제거하며, 그 안에 `defineVueRenderer`로 마운트된
  Vue 앱도 unmount 합니다. group 하위 필드나 tab 패널 하나만 이름(이름이 없으면 label)으로 제거할 수도 있습니다.
- `setFieldItems`는 core에서 `subscribe` 알림이 발생하지 않으므로 wrapper가 호출 직후 `values`를 갱신합니다.

> `@daracl/form`의 스타일(`style/daracl.form.scss`)을 수정했다면 `dist/daracl.form.css`에 반영되도록 core를 다시 빌드해야 합니다.

### mode

`options.mode`(`new` | `modify` | `view`)는 `<DaraForm>`이 감시하여 변경 시 core `changeMode()`를 호출합니다.
`fields` 등 나머지 옵션은 mount 시 한 번만 core에 전달됩니다 — 필드 구성을 바꾸려면 `addField`/`removeField`/`setFields`를
사용하세요.

```vue
<DaraForm :options="{ ...options, mode: isView ? 'view' : 'modify' }" />
```

### rendererOptions

`@daracl/form`에서 `customOptions`/`gridOptions`가 `rendererOptions`로 통합되었습니다. renderer별 추가 옵션은 모두
`rendererOptions`에 넣으세요.

```ts
{ name: 'memo', renderType: 'textarea', rendererOptions: { rows: 5 } }
{ name: 'type', renderType: 'dropdown', rendererOptions: { disableDefaultOption: true }, listItem: { list } }
{ name: 'items', renderType: 'grid', rendererOptions: { height: '200px', disableAddButton: true }, children: [...] } // GridOptions
{ name: 'birth', renderType: 'date', rendererOptions: { /* @daracl/datetimepicker 옵션 */ } }
```

## Field 단위 사용 (v-model)

`useDaraField(form, name)`으로 필드 하나를 core와 양방향으로 연결할 수 있습니다. `<DaraForm>` 트리 안에서는
`useInjectedDaraForm()`으로 provide된 core 인스턴스를 주입받아 쓰면 됩니다.

```vue
<script setup lang="ts">
import { useDaraField, useInjectedDaraForm } from '@daracl/form-vue';

const form = useInjectedDaraForm();
const uid = useDaraField<string>(form, 'uid');
</script>

<template>
  <input v-model="uid.value" />
  <span v-if="uid.error.value">{{ uid.error.value }}</span>
</template>
```

- `uid.value`는 **core에서 직접 읽고 쓰는** writable computed입니다 — 별도의 독립 상태를 두지 않습니다.
- `uid.error`는 core의 검증 로직(`FieldInfoMap.getFieldValidation`)을 그대로 호출한 결과입니다. 검증 로직 자체는
  재구현하지 않습니다.
- `uid.visible`은 core `conditional` 계산 결과(`Render.isEnableView()`)를 그대로 반영합니다.
- `uid.revalidate()`는 core `DaraForm.isValidField()`를 즉시 호출합니다.

값이 바뀌는 경로(사용자 입력, `setFieldValue`, `resetForm`, conditional 재계산 등)는 core 내부에서 전부
`conditionCheck()`를 거치는데, `@daracl/form`에 새로 추가된 아주 작은 `DaraForm.subscribe(listener)` 훅이 바로 이
지점에서 알려주므로 Vue 쪽 값은 core와 항상 eventually-consistent하게 동기화됩니다.

## Validation

검증 규칙(required/minLength/maxLength/regexp/different/identical 등)은 100% core의 `rule/*` 그대로입니다.
Vue 쪽에서는 계산된 결과만 노출합니다.

```ts
if (!form.value?.isValidForm()) {
  return;
}
const values = form.value?.getValue(false);
```

## Conditional

`conditional`(`field`/`eq`/`custom`)은 core `FieldInfoMap`이 그대로 계산합니다. `useDaraField(...).visible`로
결과만 반영하면 되고, `v-if="field.visible.value"` 형태로 쓸 수 있습니다(다만 실제 DOM show/hide는 core가
이미 `df-hidden` 클래스로 처리하므로, 보통은 `visible`을 별도 UI 상태 표시용으로만 쓰면 충분합니다).

## Submit

core에는 `submit()` API가 없습니다 — 검증 후 값을 구하는 것은 항상 사용자 코드의 책임입니다.

```vue
<template>
  <form @submit.prevent="onSubmit">
    ...
  </form>
</template>

<script setup lang="ts">
function onSubmit() {
  if (!form.value?.isValidForm()) return;
  console.log(form.value?.getValue(false));
}
</script>
```

## Custom Renderer (`renderType:"custom"`)

core의 `field.renderer`는 plain lifecycle-hook 객체(`mounted/getValue/setValue/getElement/valid/focus`) 계약입니다.
`defineVueRenderer()`는 Vue 컴포넌트를 이 계약에 맞게 감싸줍니다.

```vue
<!-- RatingField.vue -->
<script setup lang="ts">
import { ref } from 'vue';
const stars = ref(0);

function getValue() { return stars.value; }
function setValue(v: unknown) { stars.value = (v as number) ?? 0; }
function valid() { return stars.value > 0 ? true : { message: '별점을 선택해주세요.' }; }

defineExpose({ getValue, setValue, valid });
</script>
```

```ts
import { defineVueRenderer } from '@daracl/form-vue';
import RatingField from './RatingField.vue';

const options = {
  fields: [{ name: 'rating', label: '만족도', renderType: 'custom', renderer: defineVueRenderer(RatingField) }],
};
```

컴포넌트는 `getValue`/`setValue`/`valid`/`focus` 중 필요한 것만 `defineExpose`하면 됩니다. 이 Vue 앱은 부모 앱과는
별도의 독립 root로 마운트됩니다(부모의 plugin/provide 컨텍스트는 공유하지 않습니다).

> **알려진 제약**: core `CustomRender`/`TabRender`/`GridRender`의 `valid()`는 커스텀 `valid` 훅이 있을 때
> 검증 결과를 화면에는 반영하면서도 실제로는 버리는(`return;`) 기존 버그가 있어, 해당 필드에 대해
> `isValidForm()`/`validForm()`을 호출하면 예외가 발생할 수 있습니다. 이는 Vue 연동과 무관한 core의
> 기존 동작이며, core가 수정되기 전까지는 `valid` 훅이 있는 custom 필드에서 `isValidForm()`을 피하세요.
> (`useDaraField`는 이 경우 예외를 삼키고 `error`를 `null`로 둡니다 — core 알림 루프가 깨지지 않도록 하기 위함입니다.)

## Provide/Inject

`<DaraForm>`은 자신의 core 인스턴스를 provide합니다. 하위 어디서든:

```ts
import { useInjectedDaraForm } from '@daracl/form-vue';
const form = useInjectedDaraForm(); // <DaraForm> 트리 밖에서 호출하면 에러
```

## TypeScript

`@daracl/form`이 export 하는 타입을 그대로 재노출합니다 — 새로운 타입 체계를 만들지 않습니다.

- `FormOptions`, `FormField`, `Message`, `ValidResult`
- `ConditionInfo`, `ValuesInfo`, `FileInfo`, `FieldStyle`, `GridOptions`, `OptionCallback`
- `FormChangeEvent`, `FormChangeListener`, `Unsubscribe` (core `subscribe()` 관련)
- `FormMode` (`FormOptions['mode']`에서 파생, wrapper 전용 편의 타입)

```ts
import type { FormOptions } from '@daracl/form-vue';

interface FormValues {
  uid: string;
  password: string;
}

const uid = useDaraField<string>(form, 'uid');
```

## Integration notes (마이그레이션 아님)

이 패키지는 `@daracl/form`을 Vue로 마이그레이션한 것이 아닙니다. 기존 Preact 기반(현재는 실제로는 순수 DOM
기반) 사용처와 API는 전혀 변경되지 않았고, 이 패키지는 그 위에 얹는 별도의 Vue adapter/renderer입니다.
