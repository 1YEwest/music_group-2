import { useEffect, useState } from 'react';
import { TOAST_EVENT, type ToastData } from '../toast';

export function ToastHost() {
  const [items, setItems] = useState<ToastData[]>([]);

  useEffect(() => {
    const handler = (event: Event) => {
      const data = (event as CustomEvent<ToastData>).detail;
      setItems((prev) => [...prev, data]);
      window.setTimeout(() => {
        setItems((prev) => prev.filter((item) => item.id !== data.id));
      }, 3500);
    };

    window.addEventListener(TOAST_EVENT, handler);
    return () => window.removeEventListener(TOAST_EVENT, handler);
  }, []);

  return (
    <div className="toast-root" aria-live="polite">
      {items.map((item) => (
        <div key={item.id} className={`toast toast-${item.kind}`}>
          {item.text}
        </div>
      ))}
    </div>
  );
}
