import { DaraForm } from '@daracl/form';
import type { FormOptions, Message } from '@daracl/form';
import type { DefaultFormOptions } from './types';

let defaultMessage: Message | undefined;

/**
 * core `DaraForm.setDefaultOptions()`를 그대로 위임한다 — 이후 생성되는 모든 폼의 기본 옵션을
 * 전역으로 바꾼다(이미 mount 된 폼에는 반영되지 않는다).
 *
 * 앱 진입점(main.ts)처럼 `<DaraForm>`이 mount 되기 전에 한 번 호출하는 것을 전제로 한다.
 * core는 기존 기본값 위에 merge 하므로 바꾸고 싶은 항목만 넘기면 된다.
 *
 * @param options 전역 기본 옵션 (부분 지정 가능)
 * @param message 함께 적용할 검증 메시지 (core `setMessage`와 동일한 대상)
 */
export function setDefaultOptions(options: DefaultFormOptions, message?: Message): void {
  // core static 시그니처는 FormOptions(style/fields 필수)로 선언돼 있지만 내부 구현은 Partial을 merge 한다.
  DaraForm.setDefaultOptions(options as FormOptions, message);

  if (message) {
    defaultMessage = message;
  }
}

/**
 * core는 `new DaraForm(...)` 마다 `Language.set(message)`를 호출해 전역 메시지를 덮어쓰므로,
 * message prop 없이 폼을 만들면 여기서 설정한 전역 메시지가 사라진다.
 * wrapper가 마지막 전역 메시지를 기억했다가 기본값으로 넘겨 이를 보정한다.
 */
export function getDefaultMessage(): Message | undefined {
  return defaultMessage;
}
