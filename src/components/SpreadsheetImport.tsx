/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { Table, Copy, Upload, HelpCircle, FileSpreadsheet, CheckCircle2, ChevronRight, AlertCircle, RefreshCw } from 'lucide-react';
import { Client, ClientStatus } from '../types';
import { parseSpreadsheetData } from '../utils/spreadsheetParser';

interface SpreadsheetImportProps {
  onImportClients: (clients: Omit<Client, 'id' | 'createdAt' | 'sentMessagesCount' | 'repliedMessagesCount'>[]) => void;
}

export const SpreadsheetImport: React.FC<SpreadsheetImportProps> = ({ onImportClients }) => {
  const [importTab, setImportTab] = useState<'paste' | 'csv'>('paste');
  const [pasteContent, setPasteContent] = useState('');
  const [previewList, setPreviewList] = useState<Partial<Client>[]>([]);
  const [successCount, setSuccessCount] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Parse direct paste text
  const handleProcessPaste = () => {
    setErrorMessage('');
    setSuccessCount(null);
    if (!pasteContent.trim()) {
      setErrorMessage('Por favor, cole algum conteúdo de sua planilha antes de processar.');
      return;
    }

    try {
      const parsed = parseSpreadsheetData(pasteContent);
      if (parsed.length === 0) {
        setErrorMessage('Não foi possível extrair nenhum cliente válido. Verifique se a planilha possui uma linha de cabeçalho (ex: Nome, E-mail, Telefone).');
        setPreviewList([]);
      } else {
        setPreviewList(parsed);
      }
    } catch (err: any) {
      setErrorMessage(`Ocorreu um erro ao processar os dados: ${err?.message || 'Formato inválido'}`);
    }
  };

  // Handle CSV file upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMessage('');
    setSuccessCount(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (text) {
        setPasteContent(text);
        try {
          const parsed = parseSpreadsheetData(text);
          if (parsed.length === 0) {
            setErrorMessage('Nenhum dado válido extraído do arquivo CSV. Verifique a codificação e as colunas.');
            setPreviewList([]);
          } else {
            setPreviewList(parsed);
          }
        } catch (err: any) {
          setErrorMessage(`Falha na leitura do CSV: ${err?.message || 'Formato incorreto'}`);
        }
      }
    };
    reader.onerror = () => {
      setErrorMessage('Erro ao ler o arquivo selecionado.');
    };
    reader.readAsText(file, 'utf-8');
  };

  const executeImport = () => {
    if (previewList.length === 0) return;

    // Filter out rows without a name
    const validToImport = previewList.filter(p => !!p.name) as Omit<Client, 'id' | 'createdAt' | 'sentMessagesCount' | 'repliedMessagesCount'>[];
    
    if (validToImport.length === 0) {
      setErrorMessage('Nenhum registro contém o campo obrigatório "Nome". Calibre os cabeçalhos.');
      return;
    }

    onImportClients(validToImport);
    setSuccessCount(validToImport.length);
    setPreviewList([]);
    setPasteContent('');
    if (fileInputRef.current) fileInputRef.current.value = '';

    // Clear success message after some seconds
    setTimeout(() => {
      setSuccessCount(null);
    }, 5000);
  };

  const handleClearPreview = () => {
    setPreviewList([]);
    setPasteContent('');
    setErrorMessage('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Pre-fill clean copy-paste template for easy test
  const handleInsertTemplate = () => {
    const templateText = 
`Nome\tE-mail\tTelefone\tEmpresa\tStatus\tObservações
Carlos Souza\tcarlos@email.com\t(11) 98888-7777\tSouza Tech\tNovo\tInteresse no produto standard.
Roberta Lima\troberta.l@advogados.com\t(21) 97777-6666\tLima Advogados\tEm Contato\tSolicitou orçamento de plano corporativo.
Fernando Costa\tfernando.costa@vendas.com\t(31) 96666-5555\tCosta Distribuidora\tNegociação\tAgendamento de reunião na próxima terça.`;
    setPasteContent(templateText);
    setErrorMessage('');
  };

  return (
    <div className="bg-white rounded-xl border border-slate-150 p-6 shadow-sm mb-6" id="spreadsheet-import-card">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-emerald-50 text-emerald-600 rounded">
            <FileSpreadsheet size={18} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">Importar Clientes de Planilha</h2>
            <p className="text-xs text-slate-500 font-medium">Cadastre dezenas de clientes de uma única vez em poucos cliques</p>
          </div>
        </div>

        {/* Tab Selection */}
        <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200 self-start sm:self-center">
          <button
            type="button"
            onClick={() => { setImportTab('paste'); handleClearPreview(); }}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition flex items-center gap-1.5 cursor-pointer ${
              importTab === 'paste' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Copy size={13} />
            Colar da Planilha
          </button>
          <button
            type="button"
            onClick={() => { setImportTab('csv'); handleClearPreview(); }}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition flex items-center gap-1.5 cursor-pointer ${
              importTab === 'csv' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Upload size={13} />
            Enviar Arquivo CSV
          </button>
        </div>
      </div>

      {/* Instructions Accordion Helper */}
      <div className="bg-slate-50 rounded-lg p-3.5 border border-slate-200 mb-4 text-xs font-medium text-slate-600 space-y-1.5">
        <div className="flex items-center gap-1.5 text-slate-800 font-semibold mb-1">
          <HelpCircle size={14} className="text-slate-500" />
          <span>Formato sugerido para a sua planilha:</span>
        </div>
        <p>Certifique-se de que a primeira linha contém cabeçalhos correspondentes, como:</p>
        <div className="inline-flex flex-wrap gap-1.5 mt-1 font-mono text-[10px] text-slate-700">
          <span className="bg-white border border-slate-200 px-1.5 py-0.5 rounded">Nome </span>
          <span className="bg-white border border-slate-200 px-1.5 py-0.5 rounded">E-mail</span>
          <span className="bg-white border border-slate-200 px-1.5 py-0.5 rounded">Telefone</span>
          <span className="bg-white border border-slate-200 px-1.5 py-0.5 rounded">Empresa</span>
          <span className="bg-white border border-slate-200 px-1.5 py-0.5 rounded">Status</span>
          <span className="bg-white border border-slate-200 px-1.5 py-0.5 rounded">Observações</span>
        </div>
        <p className="text-slate-500 pt-1">
          {importTab === 'paste' 
            ? "💡 Selecione as colunas no seu Excel ou Google Sheets, copie (Ctrl+C) e cole no campo abaixo."
            : "💡 Exporte sua planilha no formato CSV padrão. O sistema aceita separação por vírgula (,) ou ponto-e-vírgula (;)."}
        </p>
      </div>

      {successCount !== null && (
        <div className="p-4 bg-emerald-50 text-emerald-800 font-medium text-sm rounded-lg border border-emerald-100 flex items-center gap-3 mb-4">
          <div className="bg-emerald-600 text-white rounded-full p-1">
            <CheckCircle2 size={16} />
          </div>
          <div>
            <div className="font-bold">Importação Concluída com Sucesso!</div>
            <div>Foram integrados <span className="underline font-bold text-emerald-950">{successCount} novos clientes</span> ao seu pipeline no CRM.</div>
          </div>
        </div>
      )}

      {errorMessage && (
        <div className="p-4 bg-red-50 text-red-900 font-semibold text-xs rounded-lg border border-red-100 flex items-center gap-2.5 mb-4">
          <AlertCircle size={15} className="text-red-600 flex-shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Tab Forms */}
      {previewList.length === 0 ? (
        <div className="space-y-4">
          {importTab === 'paste' ? (
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block text-xs font-bold text-slate-700" htmlFor="paste-area">
                  COLE AS LINHAS DA PLANILHA (INCLUINDO CABEÇALHOS):
                </label>
                <button
                  type="button"
                  onClick={handleInsertTemplate}
                  className="text-indigo-600 hover:text-indigo-800 text-xs font-semibold underline flex items-center gap-1 cursor-pointer"
                >
                  Carregar Exemplo de Planilha
                </button>
              </div>
              <textarea
                id="paste-area"
                rows={4}
                value={pasteContent}
                onChange={(e) => setPasteContent(e.target.value)}
                placeholder="Clique aqui e cole (Ctrl+V) as células copiadas do Excel ou Google Sheets..."
                className="w-full text-slate-900 border border-slate-200 font-mono text-xs rounded-lg p-3 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition"
              />
              <button
                type="button"
                id="btn-process-pasted-data"
                onClick={handleProcessPaste}
                className="mt-3 px-5 py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-lg transition active:scale-95 flex items-center gap-1.5 cursor-pointer shadow-sm"
              >
                <Table size={14} />
                Analisar Dados da Planilha
              </button>
            </div>
          ) : (
            <div className="border-2 border-dashed border-slate-200 rounded-xl p-8 text-center bg-slate-50 hover:bg-slate-100 transition relative">
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,text/csv"
                onChange={handleFileUpload}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <div className="flex flex-col items-center justify-center pointer-events-none">
                <div className="bg-emerald-50 text-emerald-600 p-3 rounded-full mb-3">
                  <Upload size={24} />
                </div>
                <p className="text-sm font-bold text-slate-800">Clique para selecionar seu arquivo CSV</p>
                <p className="text-xs text-slate-400 mt-1">Sugerido codificação UTF-8 ou ISO-8859-1</p>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Preview Grid Section */
        <div className="border border-slate-200 rounded-xl overflow-hidden mt-2 bg-slate-50 p-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-3 bg-white p-3 rounded-lg border border-slate-150">
            <div>
              <div className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                Destaque de Pré-visualização ({previewList.length} clientes detectados)
              </div>
              <p className="text-xs text-slate-400 mt-0.5">Revise os dados abaixo e confirme para concluir a carga no CRM.</p>
            </div>
            
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleClearPreview}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg transition flex items-center gap-1 cursor-pointer"
              >
                <RefreshCw size={12} />
                Limpar / Reiniciar
              </button>
              <button
                type="button"
                id="btn-confirm-bulk-import"
                onClick={executeImport}
                className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg transition flex items-center gap-1 cursor-pointer shadow active:scale-95 duration-100"
              >
                <CheckCircle2 size={13} />
                Concluir Importação
              </button>
            </div>
          </div>

          <div className="overflow-x-auto rounded-lg border border-slate-200 max-h-60 shadow-inner">
            <table className="w-full text-left border-collapse bg-white">
              <thead className="bg-slate-100 text-slate-700 sticky top-0 text-[10px] uppercase font-bold border-b border-slate-200">
                <tr>
                  <th className="p-2 border-r border-slate-200">#</th>
                  <th className="p-2 border-r border-slate-200">Nome do Cliente *</th>
                  <th className="p-2 border-r border-slate-200">E-mail</th>
                  <th className="p-2 border-r border-slate-200">Telefone</th>
                  <th className="p-2 border-r border-slate-200">Empresa</th>
                  <th className="p-2 border-r border-slate-200">Status Mapeado</th>
                  <th className="p-2">Obs / Notas</th>
                </tr>
              </thead>
              <tbody className="text-xs text-slate-700 divide-y divide-slate-100">
                {previewList.map((client, idx) => (
                  <tr key={idx} className="hover:bg-slate-50">
                    <td className="p-2 bg-slate-50 text-slate-400 font-mono text-[10px] text-center border-r border-slate-150">{idx + 1}</td>
                    <td className="p-2 font-semibold text-slate-900 border-r border-slate-150">
                      {client.name ? (
                        client.name
                      ) : (
                        <span className="text-red-500 italic bg-red-50 px-1 rounded flex items-center gap-0.5">
                          ⚠️ Nome ausente ou em branco
                        </span>
                      )}
                    </td>
                    <td className="p-2 text-slate-500 border-r border-slate-150">{client.email || <span className="text-slate-350 italic">Não inf.</span>}</td>
                    <td className="p-2 font-mono text-[11px] text-slate-600 border-r border-slate-150">{client.phone || <span className="text-slate-350 italic">Não inf.</span>}</td>
                    <td className="p-2 text-slate-600 border-r border-slate-150">{client.company || <span className="text-slate-350 italic">—</span>}</td>
                    <td className="p-1 border-r border-slate-150 text-center">
                      <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        client.status === 'Novo' ? 'bg-indigo-50 text-indigo-700 border border-indigo-150' :
                        client.status === 'Em Contato' ? 'bg-amber-50 text-amber-700 border border-amber-100' :
                        client.status === 'Respondido' ? 'bg-blue-50 text-blue-700 border border-blue-100' :
                        client.status === 'Negociação' ? 'bg-purple-50 text-purple-700 border border-purple-100' :
                        client.status === 'Fechado' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' :
                        'bg-red-50 text-red-700 border border-red-100'
                      }`}>
                        {client.status || 'Novo'}
                      </span>
                    </td>
                    <td className="p-2 truncate max-w-xs text-slate-400 italic font-medium">{client.notes || <span className="text-slate-300">Nenhuma</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
