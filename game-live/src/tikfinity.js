// Membaca event TikTok LIVE dari aplikasi TikFinity di PC yang sama.
export const TIKFINITY_URL = 'ws://localhost:21213/';

/** Ubah pesan TikFinity menjadi event game, atau null bila tidak dipakai. */
export function parseEvent(raw) {
  let msg;
  try {
    msg = JSON.parse(raw);
  } catch {
    return null;
  }
  const d = msg?.data;
  if (!d || typeof d !== 'object') return null;
  const u = d.user ?? d;
  const id = u.uniqueId ?? u.userId ?? d.uniqueId ?? d.userId;
  if (id == null || id === '') return null;
  const avatar = u.profilePictureUrl ?? d.profilePictureUrl;
  const who = {
    user: String(id),
    name: String(u.nickname || id),
    avatar: typeof avatar === 'string' && avatar.startsWith('https://') ? avatar : '',
  };

  if (msg.event === 'chat') return { type: 'chat', who, text: String(d.comment ?? '') };
  if (msg.event === 'like') {
    const count = Number(d.likeCount ?? 1);
    return count > 0 ? { type: 'like', who, count } : null;
  }
  if (msg.event === 'gift') {
    const g = d.giftDetails ?? d.gift ?? d;
    const giftType = d.giftType ?? g.giftType ?? g.gift_type;
    // Streak mengirim event berulang; yang dihitung hanya event penutupnya.
    const streakable = giftType == null || Number(giftType) === 1;
    if (streakable && d.repeatEnd != null && !Number(d.repeatEnd)) return null;
    const count = Math.max(1, Number(d.repeatCount) || 1);
    const each = Number(d.diamondCount ?? g.diamondCount ?? g.diamond_count) || 0;
    return { type: 'gift', who, gift: String(d.giftName ?? g.giftName ?? 'Gift'), count, diamonds: each * count };
  }
  return null;
}

/** Sambung ke TikFinity dan sambung ulang terus bila putus. */
export function connect({ onEvent, onStatus, url = TIKFINITY_URL, retryMs = 3000 }) {
  const open = () => {
    const ws = new WebSocket(url);
    ws.onopen = () => onStatus(true);
    ws.onmessage = (m) => {
      const e = parseEvent(m.data);
      if (e) onEvent(e);
    };
    ws.onclose = () => {
      onStatus(false);
      setTimeout(open, retryMs);
    };
  };
  open();
}
