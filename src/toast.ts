export type ToastKind = 'success' | 'error';

export interface ToastData {
  id: number;
  text: string;
  kind: ToastKind;
}

export const TOAST_EVENT = 'app:toast';

let seq = 0;

export function showToast(text: string, kind: ToastKind = 'success'): void {
  window.dispatchEvent(
    new CustomEvent<ToastData>(TOAST_EVENT, {
      detail: { id: ++seq, text, kind },
    }),
  );
}
