import React, { useState, useEffect } from 'react';
import { MatchData } from '../types';
import { AlertTriangle, CheckCircle2, Edit2, Save, X } from 'lucide-react';

interface MatchTableProps {
  matches: MatchData[];
  onUpdateMatch: (id: string, field: keyof MatchData, value: string) => void;
  confidenceThreshold?: number;
}

export function MatchTable({ matches, onUpdateMatch, confidenceThreshold = 0.60 }: MatchTableProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValues, setEditValues] = useState<Partial<MatchData>>({});

  const handleEditClick = (match: MatchData) => {
    setEditingId(match.id);
    setEditValues({ ...match });
  };

  const handleSaveClick = (id: string) => {
    if (editingId === id) {
      Object.entries(editValues).forEach(([key, value]) => {
        if (key !== 'id' && key !== 'match_' && key !== 'confidence' && key !== 'sourceImageId') {
          onUpdateMatch(id, key as keyof MatchData, value as string);
        }
      });
      setEditingId(null);
    }
  };

  const handleCancelClick = () => {
    setEditingId(null);
    setEditValues({});
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>, field: keyof MatchData) => {
    setEditValues({ ...editValues, [field]: e.target.value });
  };

  const isLowConfidence = (confidence: number) => confidence < confidenceThreshold;

  if (matches.length === 0) {
    return (
      <div className="text-center py-12 bg-slate-50 rounded-xl border border-slate-200 border-dashed">
        <p className="text-slate-500">Aucun match analysé pour le moment.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 shadow-sm bg-white">
      <table className="min-w-full divide-y divide-slate-200 text-sm">
        <thead className="bg-slate-50">
          <tr>
            <th scope="col" className="px-4 py-3 text-left font-semibold text-slate-700 uppercase tracking-wider">Match #</th>
            <th scope="col" className="px-4 py-3 text-left font-semibold text-slate-700 uppercase tracking-wider">Équipe Domicile</th>
            <th scope="col" className="px-4 py-3 text-left font-semibold text-slate-700 uppercase tracking-wider">Équipe Extérieur</th>
            <th scope="col" className="px-4 py-3 text-left font-semibold text-slate-700 uppercase tracking-wider">Cote 1</th>
            <th scope="col" className="px-4 py-3 text-left font-semibold text-slate-700 uppercase tracking-wider">Cote X</th>
            <th scope="col" className="px-4 py-3 text-left font-semibold text-slate-700 uppercase tracking-wider">Cote 2</th>
            <th scope="col" className="px-4 py-3 text-center font-semibold text-slate-700 uppercase tracking-wider">Confiance</th>
            <th scope="col" className="px-4 py-3 text-right font-semibold text-slate-700 uppercase tracking-wider">Actions</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-slate-200">
          {matches.map((match) => {
            const isEditing = editingId === match.id;
            const lowConf = isLowConfidence(match.confidence);
            const rowClass = lowConf ? "bg-red-50/50" : "hover:bg-slate-50 transition-colors";

            return (
              <tr key={match.id} className={rowClass}>
                <td className="px-4 py-3 whitespace-nowrap text-slate-500 font-mono">{match.match_}</td>
                
                <td className="px-4 py-3">
                  {isEditing ? (
                    <input
                      type="text"
                      value={editValues.equipe_dom || ''}
                      onChange={(e) => handleChange(e, 'equipe_dom')}
                      className="w-full border-slate-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm px-2 py-1"
                    />
                  ) : (
                    <span className="text-slate-900 font-medium">{match.equipe_dom}</span>
                  )}
                </td>

                <td className="px-4 py-3">
                  {isEditing ? (
                    <input
                      type="text"
                      value={editValues.equipe_ext || ''}
                      onChange={(e) => handleChange(e, 'equipe_ext')}
                      className="w-full border-slate-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm px-2 py-1"
                    />
                  ) : (
                    <span className="text-slate-900 font-medium">{match.equipe_ext}</span>
                  )}
                </td>

                <td className="px-4 py-3">
                  {isEditing ? (
                    <input
                      type="text"
                      value={editValues.quote_1 || ''}
                      onChange={(e) => handleChange(e, 'quote_1')}
                      className="w-20 border-slate-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm px-2 py-1"
                    />
                  ) : (
                    <span className={`font-mono ${match.quote_1 === 'NULL' ? 'text-red-500 font-bold' : 'text-slate-700'}`}>
                      {match.quote_1}
                    </span>
                  )}
                </td>

                <td className="px-4 py-3">
                  {isEditing ? (
                    <input
                      type="text"
                      value={editValues.quote_X || ''}
                      onChange={(e) => handleChange(e, 'quote_X')}
                      className="w-20 border-slate-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm px-2 py-1"
                    />
                  ) : (
                    <span className={`font-mono ${match.quote_X === 'NULL' ? 'text-red-500 font-bold' : 'text-slate-700'}`}>
                      {match.quote_X}
                    </span>
                  )}
                </td>

                <td className="px-4 py-3">
                  {isEditing ? (
                    <input
                      type="text"
                      value={editValues.quote_2 || ''}
                      onChange={(e) => handleChange(e, 'quote_2')}
                      className="w-20 border-slate-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm px-2 py-1"
                    />
                  ) : (
                    <span className={`font-mono ${match.quote_2 === 'NULL' ? 'text-red-500 font-bold' : 'text-slate-700'}`}>
                      {match.quote_2}
                    </span>
                  )}
                </td>

                <td className="px-4 py-3 text-center">
                  <div className="flex items-center justify-center space-x-1">
                    {lowConf ? (
                      <AlertTriangle className="w-4 h-4 text-amber-500" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    )}
                    <span className={`font-mono ${lowConf ? 'text-amber-600 font-semibold' : 'text-slate-500'}`}>
                      {(match.confidence * 100).toFixed(0)}%
                    </span>
                  </div>
                </td>

                <td className="px-4 py-3 text-right whitespace-nowrap">
                  {isEditing ? (
                    <div className="flex items-center justify-end space-x-2">
                      <button
                        onClick={() => handleSaveClick(match.id)}
                        className="text-emerald-600 hover:text-emerald-900 bg-emerald-50 p-1 rounded"
                        title="Enregistrer"
                      >
                        <Save className="w-4 h-4" />
                      </button>
                      <button
                        onClick={handleCancelClick}
                        className="text-slate-400 hover:text-slate-600 bg-slate-100 p-1 rounded"
                        title="Annuler"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => handleEditClick(match)}
                      className="text-indigo-600 hover:text-indigo-900 bg-indigo-50 p-1.5 rounded-md transition-colors"
                      title="Modifier"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
