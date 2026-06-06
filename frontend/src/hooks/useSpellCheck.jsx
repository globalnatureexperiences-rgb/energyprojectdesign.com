/**
 * Toggle Autocorector — controlează atributul `spellCheck` pentru toate input-urile
 * de pe pagină. Discreet, persistent în localStorage.
 *
 * Folosire:
 *   const { spellCheckOn, toggleSpellCheck, SpellCheckBanner } = useSpellCheck();
 *   <SpellCheckBanner />
 *   <input spellCheck={spellCheckOn} ... />
 *
 * Sau, pentru aplicare globală pe pagina activă: setează `data-spellcheck` pe body.
 */
import { useCallback, useEffect, useState } from 'react';
import { SpellCheck, SpellCheck2 } from 'lucide-react';

const STORAGE_KEY = 'epd_spellcheck_enabled';

export function useSpellCheck() {
  const [spellCheckOn, setSpellCheckOn] = useState(() => {
    if (typeof window === 'undefined') return true;
    const v = localStorage.getItem(STORAGE_KEY);
    return v === null ? true : v === 'true';
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, String(spellCheckOn));
    // Aplicare retroactivă pe toate input/textarea-urile existente
    if (typeof document !== 'undefined') {
      document.querySelectorAll('input, textarea').forEach(el => {
        el.setAttribute('spellcheck', String(spellCheckOn));
      });
    }
  }, [spellCheckOn]);

  const toggleSpellCheck = useCallback(() => setSpellCheckOn(v => !v), []);

  const SpellCheckBanner = ({ className = '' }) => (
    <div className={`flex items-center justify-end gap-3 mb-4 ${className}`} data-testid="spellcheck-banner">
      <button
        type="button"
        onClick={toggleSpellCheck}
        data-testid="spellcheck-toggle"
        className={`flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider px-3 py-1.5 border rounded-sm transition ${
          spellCheckOn
            ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
            : 'border-gray-200 bg-gray-50 text-gray-500 hover:bg-gray-100'
        }`}
        title={spellCheckOn ? 'Dezactivează autocorectorul' : 'Activează autocorectorul'}
      >
        {spellCheckOn ? <SpellCheck className="w-3.5 h-3.5" /> : <SpellCheck2 className="w-3.5 h-3.5" />}
        Autocorector: {spellCheckOn ? 'ACTIV' : 'DEZACTIVAT'}
      </button>
    </div>
  );

  return { spellCheckOn, toggleSpellCheck, SpellCheckBanner };
}
