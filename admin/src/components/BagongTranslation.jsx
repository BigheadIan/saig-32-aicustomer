import { useEffect, useRef, useState } from 'react';
import api from '@/services/api';

async function translate(id, body, signal) {
  const { data } = await api.post('/agent/conversation/' + encodeURIComponent(id) + '/translate', body, { signal });
  if (!data?.success || !data.translation?.trim()) throw new Error('No translation');
  return data.translation;
}

export function GuestTranslation({ conversationId, messageId, automatic }) {
  const [state, setState] = useState({});
  const [requested, setRequested] = useState(automatic ? 1 : 0);
  useEffect(() => { if (automatic) setRequested(n => n || 1); }, [automatic]);
  useEffect(() => {
    if (!requested) return;
    const ctrl = new AbortController();
    setState({ pending: true });
    translate(conversationId, { messageId }, ctrl.signal).then(text => {
      if (!ctrl.signal.aborted) setState({ text });
    }).catch(() => {
      if (!ctrl.signal.aborted) setState({ error: true });
    });
    return () => ctrl.abort();
  }, [conversationId, messageId, requested]);
  return <div className="border-t mt-2 pt-1 text-sm text-teal-800" role="status">
    {state.text ? <span data-verbatim>中文译文 · {state.text}</span> : state.pending ? '正在翻译…' :
      <button type="button" className="underline" onClick={() => setRequested(n => n+1)}>
        {state.error ? '暂时无法翻译，重试' : '翻译成中文'}
      </button>}
  </div>;
}

// State is scoped to one selection. No automatic send or silent fallback to the source text.
export function useDeskDraft(id, draft, setDraft) {
  const [preview, setPreview] = useState(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const request = useRef(null);
  useEffect(() => {
    setPreview(null);
    setError('');
    setPending(false);
    if (id) setDraft('');
    return () => request.current?.abort();
  }, [id, setDraft]);

  function change(value) {
    request.current?.abort();
    setPending(false);
    setError('');
    setPreview(null);
    setDraft(value);
  }
  async function prepare() {
    if (!id || !draft.trim() || pending) return;
    const ctrl = new AbortController();
    request.current = ctrl;
    setPending(true);
    setError('');
    try {
      const text = await translate(id, {draft}, ctrl.signal);
      if (!ctrl.signal.aborted) setPreview({id, original: draft, text});
    } catch (e) {
      if (!ctrl.signal.aborted) setError(e.response?.status === 422 ?
        '请检查隐私信息或文字长度，未发送。' : '翻译失败，草稿已保留。');
    } finally {
      if (!ctrl.signal.aborted) setPending(false);
    }
  }
  const ready = preview && preview.id === id && draft === preview.original;
  const english = ready ? preview.text : null;
  const blocked = pending || !!error || (ready && (!/[a-z]/i.test(english) || /\p{Script=Han}/u.test(english)));
  return {change, english, blocked, pending, edit: text => setPreview(prev => ({ ...prev, text })),
    controls: (sending) => <div className="flex items-center gap-3 text-xs px-2 py-1 bg-teal-50 text-teal-900" role="status">
      {ready ? <>
        <strong>英文预览 · 可编辑</strong>
        <span data-verbatim className="truncate flex-1" title={draft}>原文：{draft}</span>
        <button type="button" disabled={sending} onClick={() => change(draft)}>返回中文</button>
      </> : <>
        <button type="button" className="underline font-semibold" disabled={sending || pending || !/\p{Script=Han}/u.test(draft)}
          onClick={prepare}>{pending ? '正在翻译…' : error ? '重新翻译' : '翻译成英文'}</button>
        <span>{error || '预览后再发送'}</span>
        {error && <button type="button" onClick={() => change(draft)}>改用原文</button>}
      </>}
    </div>
  };
}
