import { useEffect, useRef } from 'react';
import './bagong-desk.css';

export default function BagongTheme({ login = false, collapsed = false }) {
  const button = useRef(null);
  useEffect(() => {
    let dispose, cancelled = false;
    const moduleUrl = '/bagong-theme.js?v=1';
    import(/* @vite-ignore */ moduleUrl).then(({ mountTheme }) => {
      if (!cancelled) dispose = mountTheme(button.current);
    });
    return () => { cancelled = true; dispose?.(); };
  }, []);
  return <button ref={button} type="button" hidden
    className={'bagong-switch no-print ' + (login ? 'login-switch' : collapsed ? 'compact' : '')} />;
}
