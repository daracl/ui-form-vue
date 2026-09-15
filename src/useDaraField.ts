import type { DaraForm } from '@daracl/form';
import { computed, ref, unref, watchEffect } from 'vue';
import type { Ref, WritableComputedRef } from 'vue';

export type DaraFormLike = DaraForm | Ref<DaraForm | null | undefined> | null | undefined;

function resolveForm(formLike: DaraFormLike): DaraForm | null {
  return (unref(formLike as any) as DaraForm | null | undefined) ?? null;
}

export interface UseDaraFieldReturn<V = any> {
  /** field 값. get은 항상 core(DOM)에서 즉시 읽고, set은 core.setFieldValue()로 위임한다 (v-model 대상) */
  value: WritableComputedRef<V>;
  /** 최근 검증 결과 메시지. 값이 유효하면 null */
  error: Ref<string | null>;
  /** conditional 결과에 따른 필드 노출 여부 */
  visible: Ref<boolean>;
  /** 즉시 재검증하고 결과를 반환한다 (core Render.valid()를 그대로 호출) */
  revalidate: () => boolean;
  /** 필드에 focus */
  focus: () => void;
}

/**
 * 이름으로 지정된 하나의 field를 core DaraForm과 양방향으로 동기화한다.
 *
 * DaraForm에는 필드 단위 이벤트가 없으므로, form.subscribe()가 호출될 때마다
 * (모든 값 커밋/조건부 재계산 경로가 공통으로 거치는 conditionCheck()에서 알림이 온다)
 * value/error/visible을 core에서 다시 읽어와 반영한다. 값 자체는 별도로 캐시하지 않고
 * 항상 core에서 즉시 읽어오는 값을 감싼 computed이며, subscribe 알림 시 증가하는
 * revision을 getter에서 읽어 Vue가 재계산하도록 만든다.
 */
export function useDaraField<V = any>(formLike: DaraFormLike, name: string): UseDaraFieldReturn<V> {
  const revision = ref(0);
  const error = ref<string | null>(null);
  const visible = ref(true);

  function syncMeta() {
    const form = resolveForm(formLike);
    if (!form) return;

    const fieldInfo = form.getField(name) as any;
    if (!fieldInfo) return;

    visible.value = fieldInfo.$instance?.isEnableView?.() ?? true;

    // core CustomRender/TabRender/GridRender.valid()는 커스텀 valid 훅이 있으면 undefined를 반환해
    // getFieldValidation()이 TypeError를 던진다. 이 함수는 core의 notify 루프(conditionCheck) 안에서
    // 실행되므로, 예외가 전파되면 사용자 입력 처리까지 깨진다 — 여기서 막고 error는 비워둔다.
    try {
      const result = form.getFieldInfoMap().getFieldValidation(fieldInfo, false);
      error.value = result === true ? null : ((result as any)?.message ?? null);
    } catch {
      error.value = null;
    }
  }

  watchEffect((onCleanup) => {
    const form = resolveForm(formLike);
    if (!form) return;

    const unsubscribe = form.subscribe(() => {
      revision.value += 1;
      syncMeta();
    });
    syncMeta();

    onCleanup(() => {
      // <DaraForm>의 onBeforeUnmount(부모)가 하위 컴포넌트(자식)보다 먼저 실행되어
      // core 인스턴스가 이미 destroy()된 뒤 이 cleanup이 호출될 수 있다(Vue의 unmount는
      // 부모 beforeUnmount 이후 자식 subtree를 정리한다). destroy()는 리스너 배열을 포함한
      // 인스턴스 프로퍼티를 전부 지우므로, 그 경우 unsubscribe는 이미 의미가 없어 무시한다.
      try {
        unsubscribe();
      } catch {
        // form already destroyed by an ancestor; nothing left to unsubscribe from.
      }
    });
  });

  const value = computed<V>({
    get() {
      // eslint-disable-next-line @typescript-eslint/no-unused-expressions
      revision.value; // reactive dependency: subscribe 알림마다 재계산되게 한다
      const form = resolveForm(formLike);
      return form?.getFieldValue(name) as V;
    },
    set(next) {
      const form = resolveForm(formLike);
      form?.setFieldValue(name, next);
    },
  });

  function revalidate(): boolean {
    const form = resolveForm(formLike);
    return form?.isValidField(name) ?? true;
  }

  function focus() {
    const form = resolveForm(formLike);
    const fieldInfo = form?.getField(name) as any;
    fieldInfo?.$instance?.focus?.();
  }

  return { value, error, visible, revalidate, focus };
}
