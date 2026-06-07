/**
 * V5.3 — Caritate (`/charity`).
 *
 * Listă cauze caritabile + buton „Susține" (donație recurentă din profit).
 */
import { useEffect, useState } from 'react';
import AppShell from '../components/AppShell';
import api from '../lib/api';
import { toast } from 'sonner';
import { Heart, X, Check } from 'lucide-react';

const CAT_COLORS = {
  copii: 'bg-pink-100 text-pink-700',
  sanatate: 'bg-red-100 text-red-700',
  umanitar: 'bg-blue-100 text-blue-700',
  mediu: 'bg-green-100 text-green-700',
  general: 'bg-gray-100 text-gray-700',
};

export default function Charity() {
  const [causes, setCauses] = useState([]);
  const [mine, setMine] = useState([]);
  const [pledging, setPledging] = useState(null); // charity_id selectat pentru modal
  const [pledgeForm, setPledgeForm] = useState({ percentage_of_profit: 1, period: 'monthly', fixed_amount_eur: '' });

  const load = async () => {
    try {
      const [{ data: c }, { data: m }] = await Promise.all([
        api.get('/charity/causes'),
        api.get('/charity/my-donations'),
      ]);
      setCauses(c.items || []);
      setMine(m.items || []);
    } catch { toast.error('Eroare încărcare cauze'); }
  };
  useEffect(() => { load(); }, []);

  const submitPledge = async () => {
    try {
      const body = {
        charity_id: pledging,
        period: pledgeForm.period,
        percentage_of_profit: Number(pledgeForm.percentage_of_profit) || 0,
      };
      if (pledgeForm.fixed_amount_eur) body.fixed_amount_eur = Number(pledgeForm.fixed_amount_eur);
      await api.post('/charity/pledge', body);
      toast.success('Angajament înregistrat — mulțumim!');
      setPledging(null);
      setPledgeForm({ percentage_of_profit: 1, period: 'monthly', fixed_amount_eur: '' });
      load();
    } catch (e) { toast.error(e?.response?.data?.detail || 'Eroare angajament'); }
  };

  const mineByCharity = mine.reduce((acc, d) => { acc[d.charity_id] = d; return acc; }, {});

  return (
    <AppShell title="Caritate — redirectare profit" subtitle="Donează % din profitul firmei către cauze caritabile (V5.3)">
      <div className="bg-gradient-to-br from-pink-600 to-red-600 text-white p-5 mb-5 rounded-sm" data-testid="charity-header">
        <div className="flex items-center gap-3">
          <Heart className="w-8 h-8 text-white" />
          <div>
            <div className="text-[10px] uppercase tracking-[0.25em] text-pink-200">// impact social</div>
            <h2 className="text-xl font-bold tracking-tight">Folosește profitul pentru a face bine</h2>
            <p className="text-pink-100 text-xs md:text-sm mt-1">Setează un % din profitul firmei să meargă lunar către cauze verificate.</p>
          </div>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {causes.map(c => {
          const mine = mineByCharity[c.charity_id];
          return (
            <div key={c.charity_id} className="bg-white border border-gray-200 rounded-sm p-5 flex flex-col" data-testid={`charity-${c.charity_id}`}>
              <div className="flex items-start justify-between mb-3">
                <div className="font-semibold">{c.name}</div>
                <span className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-sm ${CAT_COLORS[c.category] || CAT_COLORS.general}`}>
                  {c.category}
                </span>
              </div>
              <p className="text-xs text-gray-600 mb-3 flex-1">{c.description}</p>
              {c.iban && <div className="text-[10px] font-mono text-gray-500 mb-1">IBAN: {c.iban}</div>}
              {c.cui && <div className="text-[10px] font-mono text-gray-500 mb-3">CUI: {c.cui}</div>}
              {mine ? (
                <div className="bg-emerald-50 border border-emerald-200 px-2 py-1.5 rounded-sm text-xs flex items-center gap-1">
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                  Susții cu {mine.fixed_amount_eur ? `${mine.fixed_amount_eur} EUR ${mine.period}` : `${mine.percentage_of_profit}% / ${mine.period}`}
                </div>
              ) : (
                <button onClick={() => setPledging(c.charity_id)} data-testid={`pledge-${c.charity_id}`}
                  className="amber-btn justify-center">
                  <Heart className="w-4 h-4" /> Susține
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Pledge modal */}
      {pledging && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" data-testid="pledge-modal">
          <div className="bg-white rounded-sm max-w-md w-full p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold">Angajament donație</h3>
              <button onClick={() => setPledging(null)} data-testid="close-pledge"><X className="w-4 h-4" /></button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-[10px] uppercase tracking-wider text-gray-500 font-mono">% din profit (alegere principală)</label>
                <input type="number" min="0" max="100" step="0.5" value={pledgeForm.percentage_of_profit}
                  onChange={e => setPledgeForm({ ...pledgeForm, percentage_of_profit: e.target.value })}
                  data-testid="pledge-percentage"
                  className="mt-1 w-full border border-gray-300 px-3 py-2 text-sm rounded-sm" />
              </div>
              <div>
                <label className="text-[10px] uppercase tracking-wider text-gray-500 font-mono">SAU sumă fixă EUR (opțional)</label>
                <input type="number" min="0" value={pledgeForm.fixed_amount_eur}
                  onChange={e => setPledgeForm({ ...pledgeForm, fixed_amount_eur: e.target.value })}
                  data-testid="pledge-fixed"
                  className="mt-1 w-full border border-gray-300 px-3 py-2 text-sm rounded-sm" />
              </div>
              <div>
                <label className="text-[10px] uppercase tracking-wider text-gray-500 font-mono">Perioadă</label>
                <select value={pledgeForm.period} onChange={e => setPledgeForm({ ...pledgeForm, period: e.target.value })}
                  data-testid="pledge-period"
                  className="mt-1 w-full border border-gray-300 px-3 py-2 text-sm rounded-sm">
                  <option value="monthly">Lunar</option>
                  <option value="yearly">Anual</option>
                  <option value="one_time">O singură dată</option>
                </select>
              </div>
              <button onClick={submitPledge} data-testid="submit-pledge-btn" className="amber-btn w-full justify-center">
                <Heart className="w-4 h-4" /> Confirmă angajamentul
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
