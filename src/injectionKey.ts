import type { DaraForm } from '@daracl/form';
import type { InjectionKey, ShallowRef } from 'vue';

export const DARA_FORM_INJECTION_KEY: InjectionKey<ShallowRef<DaraForm | null>> = Symbol('daracl-form');
