import { useState } from 'react';
import { Button } from '@/components/ui/button';

export const hotelTypes = {
  hotel_towels:'毛巾补充',hotel_supplies:'用品借用',hotel_cleaning:'客房清洁',
  hotel_luggage:'行李寄存',hotel_checkout:'延迟退房',hotel_repair:'设施报修',
  hotel_taxi:'叫车协助',hotel_complaint:'投诉与建议',hotel_message:'客服留言'
};
export default function BagongCase({ item, saving, userId, patch }) {
  const [reply, setReply] = useState('');
  const [preview, setPreview] = useState(false);
  const mine = item.assigneeId === userId;
  return <section className="space-y-4">
    <h3 className="font-semibold">住客需求 · {item.slots?.lang==='en'?'English':'中文'}</h3>
    <p data-verbatim className="whitespace-pre-wrap break-words rounded-xl bg-slate-50 p-4">{item.description}</p>
    {item.assignee && <p>承办人：{item.assignee.name}</p>}
    {item.status==='WAITING' && <Button disabled={saving}
      onClick={()=>patch({action:'accept'},'已接单，住客可查看处理进度。')}>接单</Button>}
    {mine && item.status==='IN_PROGRESS' && <>
      <p>实际地点及房间信息请通过酒店认可的方式核实。请不要在回复中写入个人信息。</p>
      <label className="block">给住客的回复（对方可见）
        <textarea className="mt-2 w-full rounded-lg border p-3" value={reply} rows={4} maxLength={240}
          disabled={preview||saving} onChange={e=>setReply(e.target.value)} />
      </label>
      {preview ? <div className="flex flex-wrap gap-3">
        <Button disabled={saving} onClick={()=>patch({status:'RESOLVED',resolution:reply.trim()},'已处理，回复已发布至住客进度页。')}>确认回复并标记已处理</Button>
        <Button variant="outline" disabled={saving} onClick={()=>setPreview(false)}>继续编辑</Button>
      </div> : <Button disabled={saving||!reply.trim()} onClick={()=>setPreview(true)}>预览回复</Button>}
    </>}
    {item.resolution && <p className="whitespace-pre-wrap break-words" data-verbatim>已回复：{item.resolution}</p>}
    {mine && item.status==='RESOLVED' && <Button disabled={saving}
      onClick={()=>patch({status:'CLOSED'},'已结案。')}>结案</Button>}
  </section>;
}
