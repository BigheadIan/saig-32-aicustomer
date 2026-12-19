import { HOTEL, DESK, privateText } from './bagong.js';
import { scrub, translateLines } from './bagongDialogue.js';

// This endpoint only produces a preview. Sending remains a separate, authenticated action.
export function deskTranslator({ db, getModel }) {
  return async (req, res) => {
    res.set('Cache-Control', 'private, no-store');
    const { userId, role, regionId } = req.user;
    const { messageId, draft } = req.body || {};
    const incoming = messageId !== undefined;
    const fail = status => res.status(status).json({ success: false });
    if (regionId !== DESK || !userId || !['AGENT','REGION_ADMIN','SUPER_ADMIN'].includes(role)) return fail(403);
    if (incoming === (draft !== undefined) ||
        (incoming && (typeof messageId !== 'string' || !messageId || messageId.length > 128))) return fail(400);
    try {
      const id = req.params.conversationId;
      const conversation = await db.conversation.findFirst({
        where: { id, regionId: DESK, source: 'WEB', status: 'ASSIGNED',
          assignedAgentId: userId,
          region: { tenantId: HOTEL, isActive: true, tenant: { code: HOTEL, isActive: true, industry: 'hotel' } } },
        select: { id: true }
      });
      if (!conversation) return fail(403);
      let text = draft;
      if (incoming) {
        const msg = await db.message.findFirst({
          where: { id: messageId, conversationId: id, senderType: 'CUSTOMER', contentType: 'TEXT' },
          select: { content: true }
        });
        if (!msg) return fail(404);
        text = msg.content;
      }
      if (typeof text !== 'string' || !text.trim() || text.length > 900 ||
          privateText(text) || !(incoming ? /[a-z]/i : /\p{Script=Han}/u).test(text)) return fail(422);
      const privacy = await db.tenantPrivacySetting.findUnique({ where: {tenantId: HOTEL}, select: {terms: true} });
      const clean = scrub(text, Array.isArray(privacy?.terms) ? privacy.terms : []);
      // Never translate redaction markers into a message that could be sent to the guest.
      if (!clean || clean !== text.normalize('NFKC').trim()) return fail(422);
      const [translation] = await translateLines([clean], incoming ? 'zh' : 'en', getModel(req));
      if (!translation || privateText(translation) || (!incoming && !/[a-z]/i.test(translation))) return fail(502);
      return res.json({ success: true, translation });
    } catch {
      return fail(503);
    }
  };
}
