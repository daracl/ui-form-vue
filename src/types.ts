import type { FormField, FormOptions, Message } from '@daracl/form';

export type { FormField, FormOptions, Message };

export interface DaraFormProps {
  /** core FormOptions 그대로 전달한다 (fields 포함) */
  options: FormOptions;
  /** 검증 메시지 커스터마이즈 (DaraForm.setMessage와 동일한 대상) */
  message?: Message;
}
