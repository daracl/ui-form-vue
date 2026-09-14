import type { DaraForm } from '@daracl/form';
import { inject } from 'vue';
import type { ShallowRef } from 'vue';
import { DARA_FORM_INJECTION_KEY } from './injectionKey';

/**
 * <DaraForm> 하위 컴포넌트에서 provide된 core DaraForm 인스턴스를 주입받는다.
 *
 * <DaraForm> 트리 바깥에서 호출하면 명확한 에러를 던진다.
 */
export function useInjectedDaraForm(): ShallowRef<DaraForm | null> {
  const form = inject(DARA_FORM_INJECTION_KEY, null);

  if (!form) {
    throw new Error('useInjectedDaraForm() must be called inside a <DaraForm> component tree.');
  }

  return form;
}
