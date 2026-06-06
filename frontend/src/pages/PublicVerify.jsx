import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { CheckCircle2, XCircle, ShieldCheck, Loader2, Copy, ExternalLink } from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

/**
 * Public verification page — no authentication required.
 * Anyone with a SHA-256 certification hash can verify it by visiting /verify/:hash.
 * Designed to be linked from generated documents (QR code or plain URL).
 */
export default function PublicVerify() {
  const { hash } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    axios
      .get(`${API}/verify/public/${hash}`)
      .then((r) => { if (!cancelled) setData(r.data); })
      .catch((e) => { if (!cancelled) setData({ verified: false, error: e.message || 'Eroare rețea' }); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [hash]);

  const copyHash = () => {
    navigator.clipboard.writeText(hash || '');
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const fmtDate = (iso) => {
    if (!iso) return '—';
    try {
      const d = new Date(iso);
      return d.toLocaleString('ro-RO', { timeZone: 'Europe/Bucharest' });
    } catch {
      return iso;
    }
  };

  const verified = !!data?.verified;
  const status = loading ? 'loading' : verified ? 'ok' : 'fail';

  return (
    <div className="min-h-screen bg-white" data-testid="public-verify-page">
      {/* Header */}
      <header className="border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-6 py-5 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5 group" data-testid="header-home-link">
            <span className="inline-block w-9 h-9 bg-amber-400 rounded-sm flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-black" />
            </span>
            <span className="font-bold text-lg tracking-tight">Energy Project <span className="text-amber-500">Design</span></span>
          </Link>
          <div className="text-xs text-gray-500 font-mono uppercase tracking-wider">// verificare publică</div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-12 md:py-16">
        <div className="text-xs font-mono text-amber-600 uppercase tracking-widest mb-3">
          // certificare internă · sha-256
        </div>
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-2" data-testid="verify-title">
          Verificare autenticitate document
        </h1>
        <p className="text-gray-600 mb-10 leading-relaxed">
          Această pagină permite oricui să verifice dacă un document a fost certificat intern prin platforma
          Energy Project Design. Toate certificările sunt hash-uite SHA-256 și înregistrate cu rol, semnatar și marcaj temporal.
        </p>

        {/* Hash card */}
        <div className="border border-gray-200 rounded-lg p-5 mb-8 bg-gray-50">
          <div className="text-xs uppercase tracking-wider text-gray-500 font-mono mb-2">Hash verificat</div>
          <div className="flex items-center justify-between gap-3">
            <code className="font-mono text-xs md:text-sm break-all text-gray-800" data-testid="verify-hash-display">
              {hash}
            </code>
            <button
              onClick={copyHash}
              className="shrink-0 px-3 py-1.5 text-xs border border-gray-300 rounded hover:bg-white transition flex items-center gap-1.5"
              data-testid="verify-copy-hash-btn"
            >
              <Copy className="w-3.5 h-3.5" />
              {copied ? 'Copiat!' : 'Copiază'}
            </button>
          </div>
        </div>

        {/* Status panel */}
        {status === 'loading' && (
          <div className="border border-gray-200 rounded-lg p-8 flex items-center justify-center gap-3 text-gray-500" data-testid="verify-loading">
            <Loader2 className="w-5 h-5 animate-spin" />
            Se verifică…
          </div>
        )}

        {status === 'ok' && (
          <div className="border-2 border-emerald-500 rounded-lg overflow-hidden" data-testid="verify-result-ok">
            <div className="bg-emerald-50 px-6 py-4 flex items-center gap-3 border-b border-emerald-200">
              <CheckCircle2 className="w-7 h-7 text-emerald-600" />
              <div>
                <div className="text-xs font-mono uppercase tracking-wider text-emerald-700">Status</div>
                <div className="text-xl font-bold text-emerald-900">Document AUTENTIC — certificare validă</div>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 p-6 text-sm">
              <Field label="Titlu document" value={data.document_title} testid="verify-doc-title" />
              <Field label="Rol semnatar" value={data.role_label} testid="verify-role" />
              <Field label="Nume semnatar" value={data.signer_name} testid="verify-signer" />
              <Field label="Data certificării" value={fmtDate(data.created_at)} testid="verify-date" />
              <Field label="Firmă emitentă" value={data.issuer_company} testid="verify-issuer" />
              <Field label="Identificator proiect" value={data.project_id || '—'} testid="verify-project" />
            </div>
            <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 text-xs text-gray-600 font-mono">
              Platformă: <span className="text-gray-900">{data.platform}</span> ·{' '}
              {data.platform_company}
            </div>
          </div>
        )}

        {status === 'fail' && (
          <div className="border-2 border-red-500 rounded-lg overflow-hidden" data-testid="verify-result-fail">
            <div className="bg-red-50 px-6 py-4 flex items-center gap-3 border-b border-red-200">
              <XCircle className="w-7 h-7 text-red-600" />
              <div>
                <div className="text-xs font-mono uppercase tracking-wider text-red-700">Status</div>
                <div className="text-xl font-bold text-red-900">Certificare NEGĂSITĂ</div>
              </div>
            </div>
            <div className="p-6 text-sm text-gray-700 leading-relaxed">
              <p className="mb-3">{data?.error || 'Hash-ul furnizat nu corespunde niciunei certificări înregistrate în platformă.'}</p>
              <p className="text-gray-500">
                Verificați că hash-ul a fost copiat integral (64 caractere hexazecimale). Dacă problema persistă, contactați emitentul documentului.
              </p>
            </div>
          </div>
        )}

        {/* CTA */}
        <div className="mt-12 pt-8 border-t border-gray-200">
          <div className="text-xs font-mono text-gray-500 uppercase tracking-widest mb-2">// despre platformă</div>
          <h3 className="text-lg font-bold mb-2">Generați documente certificate prin Energy Project Design</h3>
          <p className="text-sm text-gray-600 mb-4 leading-relaxed">
            Platformă pentru ingineri și firme din construcții, gaze naturale, electric, apă-canal și alte domenii.
            Generați documentație tehnică completă, semnați digital și certificați intern fiecare document cu hash SHA-256 publicabil.
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-amber-400 hover:bg-amber-500 transition text-black font-semibold text-sm rounded"
            data-testid="verify-cta-platform"
          >
            Descoperă platforma
            <ExternalLink className="w-4 h-4" />
          </Link>
        </div>
      </main>

      <footer className="mt-16 border-t border-gray-200 py-6 text-center text-xs text-gray-500 font-mono">
        © ENERGY PROJECT DESIGN SRL · CUI 43151074 · J40/12982/2020
      </footer>
    </div>
  );
}

function Field({ label, value, testid }) {
  return (
    <div>
      <div className="text-xs uppercase tracking-wider text-gray-500 font-mono mb-1">{label}</div>
      <div className="text-gray-900 font-medium break-words" data-testid={testid}>{value || '—'}</div>
    </div>
  );
}
