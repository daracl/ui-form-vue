import type {
  ConditionInfo,
  FieldStyle,
  FileInfo,
  FormChangeEvent,
  FormChangeListener,
  FormField,
  FormOptions,
  GridOptions,
  Message,
  OptionCallback,
  Unsubscribe,
  ValidResult,
  ValuesInfo,
} from '@daracl/form';

export type {
  ConditionInfo,
  FieldStyle,
  FileInfo,
  FormChangeEvent,
  FormChangeListener,
  FormField,
  FormOptions,
  GridOptions,
  Message,
  OptionCallback,
  Unsubscribe,
  ValidResult,
  ValuesInfo,
};

/** core FormOptions.mode 값 (core는 FORM_MODE 타입을 index에서 export 하지 않아 여기서 파생한다) */
export type FormMode = NonNullable<FormOptions['mode']>;

export interface DaraFormProps {
  /** core FormOptions 그대로 전달한다 (fields 포함) */
  options: FormOptions;
  /** 검증 메시지 커스터마이즈 (DaraForm.setMessage와 동일한 대상) */
  message?: Message;
}
