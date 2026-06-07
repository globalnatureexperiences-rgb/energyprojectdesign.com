/**
 * V5.3 — Inbox aplicație/mail intern (`/inbox`).
 *
 * Mesaje primite: aplicații noi, acceptări, respingeri, sistem.
 * La acceptare → buton „Vezi proiectul" (cu nr proiect auto-creat).
 */
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AppShell from '../components/AppShell';
import api from '../lib/api';
import { toast } from 'sonner';
import { Inbox as InboxIcon, Mail, CheckCircle2, XCircle, FileText, Trash2 } from 'lucide-react';

const KIND_ICON = {
  new_application: { icon: Mail, color: 'text-blue-500', label: 'Aplicație nouă' },
  application_accepted: { icon: CheckCircle2, color: 'text-emerald-500', label: 'Aplicație acceptată' },
  application_rejected: { icon: XCircle, color: 'text-red-500', label: 'Aplicație respinsă' },
  project_send: { icon: FileText, color: 'text-amber-500', label: 'Documentație trimisă' },
  system: { icon: InboxIcon, color: 'text-gray-500', label: 'Sistem' },
};

export default function InboxPage() {
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);

  const load = async () => {
    try {
      const { data } = await api.get('/inbox');
      setItems(data.items || []);
      setUnread(data.unread || 0);
    } catch { toast.error('Eroare încărcare inbox'); }
  };
  useEffect(() => { load(); }, []);

  const markRead = async (msg_id) => {
    await api.put(`/inbox/${msg_id}/read`);
    load();
  };
  const del = async (msg_id) => {
    await api.delete(`/inbox/${msg_id}`);
    load();
  };

  return (
    <AppShell title="Inbox aplicație" subtitle={`${unread} mesaje necitite · acceptări, respingeri, sistem (V5.3)`}>
      <div className="bg-black text-white p-5 mb-5 rounded-sm flex items-center gap-3" data-testid="inbox-header">
        <InboxIcon className="w-7 h-7 text-[#FFB300]" />
        <div>
          <div className="text-[10px] uppercase tracking-[0.25em] text-[#FFB300]">// mail intern aplicație</div>
          <h2 className="text-lg font-bold">{items.length} mesaje · <span className="text-amber-300">{unread} necitite</span></h2>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-sm divide-y divide-gray-100">
        {items.length === 0 ? (
          <div className="p-10 text-center text-gray-400">
            <InboxIcon className="w-10 h-10 mx-auto mb-2 opacity-30" />
            Inbox gol — aplică la o lucrare din <Link to="/marketplace" className="underline">/marketplace</Link>
          </div>
        ) : items.map(msg => {
          const cfg = KIND_ICON[msg.kind] || KIND_ICON.system;
          const Icon = cfg.icon;
          return (
            <div key={msg.msg_id} data-testid={`inbox-msg-${msg.msg_id}`}
              className={`p-4 flex items-start gap-3 hover:bg-gray-50 transition ${!msg.read ? 'bg-amber-50/30' : ''}`}>
              <Icon className={`w-5 h-5 ${cfg.color} shrink-0 mt-0.5`} />
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline gap-2 mb-0.5">
                  <div className={`font-semibold text-sm ${!msg.read ? 'text-black' : 'text-gray-600'}`}>{msg.subject}</div>
                  <div className="text-[10px] uppercase tracking-wider text-gray-400 font-mono">{cfg.label}</div>
                </div>
                <div className="text-xs text-gray-600 mb-2">{msg.body}</div>
                <div className="text-[10px] text-gray-400">{new Date(msg.created_at).toLocaleString('ro-RO')}</div>
                {msg.ref?.project_no && (
                  <Link to="/projects-database" data-testid={`go-project-${msg.msg_id}`}
                    className="inline-block mt-2 text-xs text-[#FFB300] hover:underline">
                    → Vezi proiectul {msg.ref.project_no}
                  </Link>
                )}
                {msg.ref?.job_id && msg.kind === 'new_application' && (
                  <Link to={`/marketplace/jobs/${msg.ref.job_id}`} data-testid={`go-job-${msg.msg_id}`}
                    className="inline-block mt-2 text-xs text-[#FFB300] hover:underline">
                    → Vezi lucrarea + aplicații
                  </Link>
                )}
              </div>
              <div className="flex flex-col gap-1 shrink-0">
                {!msg.read && (
                  <button onClick={() => markRead(msg.msg_id)} data-testid={`mark-read-${msg.msg_id}`}
                    className="text-[10px] text-gray-500 hover:text-black uppercase tracking-wider">Marchează citit</button>
                )}
                <button onClick={() => del(msg.msg_id)} data-testid={`del-msg-${msg.msg_id}`}
                  className="text-red-400 hover:text-red-600">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </AppShell>
  );
}
