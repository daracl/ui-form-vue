import { DaraForm } from '@daracl/form';
import type { FormOptions, Message } from '@daracl/form';
import { onBeforeUnmount, onMounted, reactive, ref, shallowRef } from 'vue';
import type { Ref, ShallowRef } from 'vue';

export interface UseDaraFormReturn<T extends Record<string, any> = Record<string, any>> {
  /** <form>/<div> 컨테이너에 바인딩할 template ref */
  formRef: Ref<HTMLElement | null>;
  /** 실제 core DaraForm 인스턴스 (mount 이전에는 null) */
  form: ShallowRef<DaraForm | null>;
  /** form.getValue(false)를 기반으로 하는 reactive 값 미러(읽기 전용으로 사용 권장) */
  values: T;
  getValue: (isValid?: boolean) => any;
  getFormDataValue: (isValid?: boolean) => any;
  setValue: (values: Record<string, any>, dataClear?: boolean) => void;
  getFieldValue: (name: string) => any;
  setFieldValue: (name: string, value: any) => void;
  isValidForm: () => boolean;
  validForm: () => any[];
  resetForm: () => void;
  resetField: (name: string) => void;
  addField: (field: any) => void;
  removeField: (name: string) => void;
}

/**
 * renderType:"custom" 필드에서 defineVueRenderer()로 마운트된 하위 Vue 앱들을
 * (탭 안에 중첩된 폼까지) 재귀적으로 모아서 destroy 전에 unmount 할 수 있게 한다.
 *
 * core(Render/CustomRender)는 커스텀 렌더러에 대한 unmount 훅이 없고 destroy()도
 * DOM만 지울 뿐이라, 여기서 직접 걷지 않으면 하위 Vue 앱이 계속 살아있게 된다.
 * grid 타입(GridRender) 내부의 자식 DaraForm은 core가 외부에 노출하지 않아 여기서는
 * 다루지 못한다 — 이는 core의 한계이며 문서에 남겨둔다.
 */
function collectNestedVueApps(instance: DaraForm, apps: { unmount: () => void }[] = []) {
  const allFieldInfo = instance.getFieldInfoMap().getAllFieldInfo() as Record<string, any>;

  Object.values(allFieldInfo).forEach((fieldInfo) => {
    const vueApp = fieldInfo?.$instance?.__vueApp;
    if (vueApp) {
      apps.push(vueApp);
    }
    if (fieldInfo?.$tabForm) {
      collectNestedVueApps(fieldInfo.$tabForm, apps);
    }
  });

  return apps;
}

/**
 * 기존 @daracl/form의 DaraForm 인스턴스를 Vue 3 컴포넌트 lifecycle/reactivity에 연결한다.
 *
 * Form/Field 로직(값 저장, 검증, conditional)은 전부 core에 위임하고, 이 composable은
 * 컨테이너 mount/unmount와 core.subscribe()를 통한 reactive 미러링만 담당한다.
 */
export function useDaraForm<T extends Record<string, any> = Record<string, any>>(options: FormOptions, message?: Message): UseDaraFormReturn<T> {
  const formRef = ref<HTMLElement | null>(null);
  const form = shallowRef<DaraForm | null>(null);
  const values = reactive({}) as T;

  let unsubscribe: (() => void) | null = null;

  function refreshValues() {
    if (!form.value) return;

    const next = form.value.getValue(false) as Record<string, any>;
    const current = values as Record<string, any>;

    Object.keys(current).forEach((key) => {
      if (!(key in next)) delete current[key];
    });
    Object.assign(current, next);
  }

  onMounted(() => {
    if (!formRef.value) return;

    const instance = new DaraForm(formRef.value, options, message);
    form.value = instance;
    unsubscribe = instance.subscribe(() => refreshValues());
    refreshValues();
  });

  onBeforeUnmount(() => {
    unsubscribe?.();
    unsubscribe = null;

    const instance = form.value;
    if (instance) {
      collectNestedVueApps(instance).forEach((app) => app.unmount());
      instance.destroy();
    }
    form.value = null;
  });

  return {
    formRef,
    form,
    values,
    getValue: (isValid) => form.value?.getValue(isValid as boolean),
    getFormDataValue: (isValid) => form.value?.getFormDataValue(isValid as boolean),
    setValue: (v, dataClear) => form.value?.setValue(v, dataClear),
    getFieldValue: (name) => form.value?.getFieldValue(name),
    setFieldValue: (name, value) => form.value?.setFieldValue(name, value),
    isValidForm: () => form.value?.isValidForm() ?? true,
    validForm: () => form.value?.validForm() ?? [],
    resetForm: () => form.value?.resetForm(),
    resetField: (name) => form.value?.resetField(name),
    addField: (field) => form.value?.addField(field),
    removeField: (name) => form.value?.removeField(name),
  };
}
