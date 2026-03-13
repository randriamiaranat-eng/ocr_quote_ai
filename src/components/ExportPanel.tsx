import React, { useState } from 'react';
import { MatchData } from '../types';
import { Download, Copy, CheckCircle2 } from 'lucide-react';

interface ExportPanelProps {
  matches: MatchData[];
  onClear: () => void;
}

export function ExportPanel({ matches, onClear }: ExportPanelProps) {
  const [copied, setCopied] = useState(false);

  // Normaliser les données avant l'export
  const normalizeData = (data: MatchData[]) => {
    return data.map(m => ({
      ...m,
      quote_1: m.quote_1.replace(',', '.'),
      quote_X: m.quote_X.replace(',', '.'),
      quote_2: m.quote_2.replace(',', '.'),
    }));
  };

  const generateCSV = () => {
    const normalized = normalizeData(matches);
    const headers = ['match_', 'equipe_dom', 'equipe_ext', 'quote_1', 'quote_X', 'quote_2'];
    const rows = normalized.map(m => [
      m.match_,
      `"${m.equipe_dom.replace(/"/g, '""')}"`,
      `"${m.equipe_ext.replace(/"/g, '""')}"`,
      m.quote_1,
      m.quote_X,
      m.quote_2
    ].join(','));

    return [headers.join(','), ...rows].join('\n');
  };

  const handleDownload = () => {
    const csvContent = generateCSV();
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `cotes_export_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopy = async () => {
    const csvContent = generateCSV();
    try {
      await navigator.clipboard.writeText(csvContent);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  if (matches.length === 0) return null;

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between bg-slate-50 p-4 rounded-xl border border-slate-200 mt-6 shadow-sm">
      <div className="mb-4 sm:mb-0 text-slate-600 font-medium">
        <span className="text-indigo-600 font-bold">{matches.length}</span> matchs prêts à être exportés
      </div>
      
      <div className="flex flex-wrap gap-3">
        <button
          onClick={handleCopy}
          className="flex items-center space-x-2 px-4 py-2 bg-white border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors shadow-sm font-medium"
        >
          {copied ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4 text-slate-500" />}
          <span>{copied ? 'Copié !' : 'Copier CSV'}</span>
        </button>
        
        <button
          onClick={handleDownload}
          className="flex items-center space-x-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-sm font-medium"
        >
          <Download className="w-4 h-4" />
          <span>Télécharger CSV</span>
        </button>

        <button
          onClick={onClear}
          className="px-4 py-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors font-medium ml-2"
        >
          Effacer tout
        </button>
      </div>
    </div>
  );
}
