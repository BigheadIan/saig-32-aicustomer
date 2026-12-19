import { Children, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Check, ChevronDown, ClipboardList, Copy, Headphones, MessageCircle } from 'lucide-react';
import useAuthStore from '@/stores/authStore';

const replies = [
  ['刚接手，还不清楚需求', '您好，我是值班客服。请问您现在需要什么帮助？',
    'Hello, I’m the agent on duty. How can I help you today?'],
  ['住客想要毛巾，先确认细节', '请问您需要几条毛巾？您方便在大堂还是前台领取？',
    'How many towels would you like? Would you prefer to pick them up in the lobby or at reception?'],
  ['询问延迟退房，还未核实', '请问您希望几点退房？能否延迟退房及是否收费，需要前台确认。',
    'What time would you like to check out? Reception will need to confirm availability and any additional charge.'],
  ['住客反映房间有噪声', '很抱歉打扰您休息了。请问噪声现在还在持续吗？我好请值班同事帮忙排查。',
    'I’m sorry the noise has disturbed your rest. Is it still happening? That will help our team investigate.'],
  ['两条毛巾已备好，确认后再用', '您要的两条毛巾已备好，请到大堂领取。',
    'Your two towels are ready for pickup in the lobby.'],
];

function Reply({ text, language }) {
  const [message, setMessage] = useState('');
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setMessage('已复制');
    } catch {
      setMessage('请手动选取文字复制');
    }
  }
  return <div className="flex flex-wrap items-start gap-2">
    <p lang={language === '英文' ? 'en' : 'zh-Hans'} className="min-w-48 flex-1">{text}</p>
    <button type="button" onClick={copy} onBlur={() => setMessage('')} aria-live="polite"
      className="inline-flex items-center gap-1 rounded-md border bg-white px-3 py-1.5 text-sm font-medium text-primary">
      {message === '已复制' ? <Check size={15} /> : <Copy size={15} />}{message || '复制' + language}
    </button>
  </div>;
}

function Workflow({ icon: Icon, title, place, path, children }) {
  return <section className="flex flex-col rounded-2xl border bg-white p-5 sm:p-6">
    <div className="flex items-center gap-3">
      <span className="rounded-xl bg-slate-100 p-2.5 text-primary"><Icon size={23} aria-hidden="true" /></span>
      <h2 className="text-xl font-bold">{title}</h2>
    </div>
    <ol className="my-5 flex-1 space-y-4">
      {Children.map(children, (step, i) => <li key={i} className="flex items-start gap-3">
        <span aria-hidden="true" className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-sm font-bold">{i + 1}</span>
        <div>{step}</div>
      </li>)}
    </ol>
    <Link to={path} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 font-semibold text-white">
      打开{place}<ArrowRight size={17} aria-hidden="true" />
    </Link>
  </section>;
}

function Tip({ title, children }) {
  return <details className="group border-b last:border-0">
    <summary className="flex cursor-pointer list-none items-center justify-between gap-2 py-4 font-semibold">
      {title}<ChevronDown aria-hidden="true" size={18} className="shrink-0 group-open:rotate-180" />
    </summary>
    <div className="space-y-3 pb-5 text-slate-700">{children}</div>
  </details>;
}

export default function BagongHelp() {
  const { hasFeature } = useAuthStore();
  const chat = hasFeature('workbench');
  const cases = hasFeature('case_center');
  return <article className="mx-auto max-w-6xl space-y-5 p-4 text-base leading-7 text-slate-900 sm:p-7">
    <header className="flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-2xl font-bold sm:text-3xl">客服快速上手</h1>
      <a className="inline-flex items-center gap-1 text-sm font-semibold text-primary underline underline-offset-4"
        href="/bagong.html" target="_blank" rel="noreferrer">查看住客页面<ArrowUpRight size={16} aria-hidden="true" /></a>
    </header>
    {chat && <section className="flex items-start gap-3 rounded-xl border bg-amber-50 p-4 text-amber-900">
      <Headphones className="mt-1 shrink-0" size={21} aria-hidden="true" />
      <p><strong>开始值班：</strong>点上方「上线」，看到「客服已上线」后，点「测试铃声」确认能听见提醒。</p>
    </section>}
    <div className={'grid gap-5' + (chat && cases ? ' lg:grid-cols-2' : '')}>
      {chat && <Workflow icon={MessageCircle} title="接待实时对话" place="客服接待" path="/workbench">
        <p><strong>接取对话。</strong>住客转人工后，在「客服接待」点「接取」，或在上方提醒点「接取文字客服」。先看住客最后一条消息。</p>
        <p><strong>核对后发送。</strong>直接输入回复，或在「推荐回复 · 知识库」点「使用」填入草稿。核对时间、费用和数量，按 Enter 发送，Shift + Enter 换行。</p>
        <p><strong>确认是否还有需要。</strong>问题解决后，点对话里的「结案」并确认。{cases && '聊天结案不会关闭服务单。'}</p>
      </Workflow>}
      {cases && <Workflow icon={ClipboardList} title="处理服务单和留言" place="住客服务案件" path="/case-center">
        <p><strong>找到并接单。</strong>在「住客服务案件」筛选「等待客服」，点开对应的服务单，核对需求、数量和交接方式，再点「接单」。</p>
        <p><strong>核实处理结果。</strong>在「给住客的回复」写明结果和下一步。点「预览回复」，有误点「继续编辑」。不要写内部备注。</p>
        <p><strong>发布结果。</strong>点「确认回复并标记已处理」，住客就能在「进度」看到回复。确认服务完成后再点「结案」。</p>
      </Workflow>}
    </div>
    {!chat && !cases && <p>当前账号没有接待或接单权限，请联系主管核对值班账号。</p>}
    <section className="rounded-2xl border bg-white px-5 pt-5 sm:px-6">
      <h2 className="mb-1 text-xl font-bold">值班速查</h2>
      {chat && <Tip title="住客发来英文，怎么用中文起草回复？">
        <p>在「客服接待」查看消息下方的「中文译文」。若有「翻译成中文」按钮，点它查看译文。以原文为准，特别留意日期、时间和否定词。</p>
        <p>输入中文 →「翻译成英文」→ 在「英文预览」里核对、修改 → 按 Enter 发送。「返回中文」可改草稿。翻译失败时点「重新翻译」，不要直接把中文发出去。</p>
        {cases && <p>服务单的公开回复不会自动翻译。请按「住客需求」标示的语言填写。</p>}
      </Tip>}
      <Tip title="怎么开口？常用中英文话术">
        <p>复制后粘贴到回复框，按实际情况修改。复制不会发送消息。</p>
        {replies.map(([label, zh, en]) => <section key={label} className="space-y-2 rounded-xl bg-slate-50 p-4">
          <h3 className="font-semibold text-slate-900">{label}</h3>
          <Reply text={zh} language="中文" /><Reply text={en} language="英文" />
        </section>)}
      </Tip>
      {cases && <Tip title="住客说已经提过需求，为什么找不到服务单？">
        <p>先清除案件筛选条件，输入 BG- 开头的单号，按 Enter 搜寻。若已有单号，请住客用提交时的浏览器打开「进度」，不要重复提交。</p>
        <p>聊天或转人工不会自动建单。若只是口头提出需求，请住客打开「住客服务 · 留言」，选服务、填需求，点「核对需求」再点「确认提交」。客服离线时也能留言。</p>
        <p>后台「已解决」对应住客看到的「已处理」。接单时提示案件已更新？刷新列表，先确认是否已由同事接手。只有接单人可以发布回复和结案。</p>
      </Tip>}
      {chat && <Tip title="有来电或消息发送失败，怎么办？">
        <p>有来电时点「接听」，按浏览器提示允许麦克风。若未接通，改用文字沟通。这里接通的是值班客服，不是酒店前台或市话。</p>
        <p>发送失败时先检查网络，恢复后查看对话里是否已有这条消息，只补发缺少的内容。</p>
      </Tip>}
      <Tip title="房价、延迟退房或投诉，哪些事要先核实？">
        <p>当前住宿政策是示例。房价、房态、额外费用和延迟退房都要请前台确认。没有核实前，不承诺免费、已预订或具体送达时间。</p>
        <p>遇到投诉，先复述问题和住客期望，再请值班主管跟进。不要在聊天或公开回复中索取、记录房号、证件、照片或联系方式。需要核验时走酒店认可的渠道。</p>
      </Tip>
    </section>
    <footer className="pb-3 text-slate-700"><strong>交班前：</strong>把未完成事项{cases && '的单号、当前进度和下一步'}交给值班主管，未完成的事项不要结案。{chat && '完成交接后，点上方「下线」，确认显示「客服已离线」。'}</footer>
  </article>;
}
