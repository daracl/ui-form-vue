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

/**
 * `setDefaultOptions()`에 넘기는 전역 기본 옵션.
 * core static 시그니처는 `FormOptions`(style/fields 필수)지만 실제로는 기존 기본값 위에 merge 하므로
 * 바꾸고 싶은 항목만 지정할 수 있도록 부분 타입으로 노출한다.
 */
export type DefaultFormOptions = Partial<Omit<FormOptions, 'style'>> & {
  style?: Partial<FormOptions['style']>;
};

export interface DaraFormProps {
  /** core FormOptions 그대로 전달한다 (fields 포함) */
  options: FormOptions;
  /** 검증 메시지 커스터마이즈 (DaraForm.setMessage와 동일한 대상) */
  message?: Message;
}
