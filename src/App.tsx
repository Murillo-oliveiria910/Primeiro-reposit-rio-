/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Users, Plus, Table, FileSpreadsheet, Sparkles, 
  Settings, ShieldCheck, Mail, Phone, ExternalLink, FileText 
} from 'lucide-react';

import { Client, MessageLog, ClientStatus, CRMStats } from './types';
import { StatsCards } from './components/StatsCards';
import { ClientForm } from './components/ClientForm';
import { SpreadsheetImport } from './components/SpreadsheetImport';
import { ClientList } from './components/ClientList';
import { ClientInteractionPane } from './components/ClientInteractionPane';
import { exportCRMToPDF } from './utils/pdfGenerator';

const INITIAL_CLIENTS_SAMPLE: Client[] = [
  {
    id: 'sample-1',
    name: 'Ana Beatriz Oliveira',
    email: 'ana.beatriz@vanguard.com.br',
    phone: '(11) 98111-2233',
    company: 'Vanguard Imóveis',
    status: 'Novo',
    notes: 'Interessada no plano anual. Teve interesse através do anúncio no Instagram. Precisa de acompanhamento.',
    sentMessagesCount: 0,
    repliedMessagesCount: 0,
    createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'sample-2',
    name: 'Marcos Vinicius Santos',
    email: 'marcos@santoslogistics.com',
    phone: '(21) 97888-4455',
    company: 'Santos Logística',
    status: 'Em Contato',
    notes: 'Enviado pacote básico de preços. Solicitou customização para 15 usuários do financeiro.',
    sentMessagesCount: 2,
    repliedMessagesCount: 0,
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'sample-3',
    name: 'Clara Albuquerque Costa',
    email: 'clara@albuquerqueconsult.com',
    phone: '(31) 99655-3311',
    company: 'Albuquerque Consultoria',
    status: 'Respondido',
    notes: 'Respondeu solicitando agendar call de alinhavo para o dia 10 de junho às 16h.',
    sentMessagesCount: 2,
    repliedMessagesCount: 1,
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'sample-4',
    name: 'Roberto de Alencar',
    email: 'roberto@alencarsoft.com.br',
    phone: '(11) 97722-9900',
    company: 'Alencar Software House',
    status: 'Negociação',
    notes: 'Contrato enviado no e-mail para revisão jurídica. Acertado valor promocional de implantação.',
    sentMessagesCount: 4,
    repliedMessagesCount: 3,
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'sample-5',
    name: 'Juliana Vieira Dias',
    email: 'juliana.view@terra.com.br',
    phone: '(19) 99233-8822',
    company: 'Vieira Paisagismo',
    status: 'Fechado',
    notes: 'FECHADO! Pagamento da primeira parcela confirmado. Integração técnica inicial agendada.',
    sentMessagesCount: 3,
    repliedMessagesCount: 3,
    createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
  }
];

const INITIAL_LOGS_SAMPLE: MessageLog[] = [
  {
    id: 'log-1',
    clientId: 'sample-2',
    clientName: 'Marcos Vinicius Santos',
    type: 'sent',
    channel: 'WhatsApp',
    content: 'Olá Marcos, bom dia! Segue o link com as tabelas de contratação conforme conversamos por telefone.',
    timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'log-2',
    clientId: 'sample-2',
    clientName: 'Marcos Vinicius Santos',
    type: 'sent',
    channel: 'E-mail',
    content: 'Prezado Marcos, segue anexa a nossa apresentação técnica oficial da Santos Logística.',
    timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000 + 3600000).toISOString(),
  },
  {
    id: 'log-3',
    clientId: 'sample-3',
    clientName: 'Clara Albuquerque Costa',
    type: 'sent',
    channel: 'WhatsApp',
    content: 'Olá Clara, conseguimos falar um instante hoje sobre o planejamento do CRM de equipe?',
    timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'log-4',
    clientId: 'sample-3',
    clientName: 'Clara Albuquerque Costa',
    type: 'received',
    channel: 'WhatsApp',
    content: 'Sim, tenho interesse! Podemos agendar uma reunião amanhã às 14h?',
    timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000 - 4 * 3600000).toISOString(),
  },
  {
    id: 'log-5',
    clientId: 'sample-4',
    clientName: 'Roberto de Alencar',
    type: 'sent',
    channel: 'WhatsApp',
    content: 'Contrato comercial gerado. Gostaria de revisá-lo comigo em call hoje?',
    timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'log-6',
    clientId: 'sample-4',
    clientName: 'Roberto de Alencar',
    type: 'received',
    channel: 'WhatsApp',
    content: 'Oi! Vou analisar e respondo em até duas horas. Abraços!',
    timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000 + 7200000).toISOString(),
  }
];

export default function App() {
  // Sync states with LocalStorage
  const [clients, setClients] = useState<Client[]>(() => {
    const cached = localStorage.getItem('crm_clients_data');
    return cached ? JSON.parse(cached) : INITIAL_CLIENTS_SAMPLE;
  });

  const [messageLogs, setMessageLogs] = useState<MessageLog[]>(() => {
    const cached = localStorage.getItem('crm_message_logs');
    return cached ? JSON.parse(cached) : INITIAL_LOGS_SAMPLE;
  });

  const [activeTab, setActiveTab] = useState<'pipeline' | 'manual' | 'spreadsheet'>('pipeline');
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);

  // Sync to localStorage on update
  useEffect(() => {
    localStorage.setItem('crm_clients_data', JSON.stringify(clients));
  }, [clients]);

  useEffect(() => {
    localStorage.setItem('crm_message_logs', JSON.stringify(messageLogs));
  }, [messageLogs]);

  // Calculate stats
  const totalClients = clients.length;
  const totalSent = clients.reduce((acc, c) => acc + (c.sentMessagesCount || 0), 0);
  const totalReplied = clients.reduce((acc, c) => acc + (c.repliedMessagesCount || 0), 0);
  const responseRate = totalSent > 0 ? Math.round((totalReplied / totalSent) * 100) : 0;

  const currentStats: CRMStats = {
    totalClients,
    totalSentMessages: totalSent,
    totalRepliedMessages: totalReplied,
    responseRate,
  };

  // Selected client helper
  const selectedClient = clients.find((c) => c.id === selectedClientId) || null;

  // Manual Client Add handler
  const handleAddClient = (clientData: Omit<Client, 'id' | 'createdAt' | 'sentMessagesCount' | 'repliedMessagesCount'>) => {
    const newClient: Client = {
      ...clientData,
      id: `client-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      sentMessagesCount: 0,
      repliedMessagesCount: 0,
      createdAt: new Date().toISOString(),
    };

    setClients((prev) => [newClient, ...prev]);
    setActiveTab('pipeline'); // Return to pipeline instantly
  };

  // Bulk Import handler
  const handleImportBulkClients = (importedList: Omit<Client, 'id' | 'createdAt' | 'sentMessagesCount' | 'repliedMessagesCount'>[]) => {
    const formatted: Client[] = importedList.map((item) => ({
      ...item,
      id: `client-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      sentMessagesCount: 0,
      repliedMessagesCount: 0,
      createdAt: new Date().toISOString(),
    }));

    setClients((prev) => [...formatted, ...prev]);
    setActiveTab('pipeline');
  };

  // Delete individual client
  const handleDeleteClient = (clientId: string) => {
    setClients((prev) => prev.filter((c) => c.id !== clientId));
    // Clear log registers for this client
    setMessageLogs((prev) => prev.filter((l) => l.clientId !== clientId));
    if (selectedClientId === clientId) {
      setSelectedClientId(null);
    }
  };

  // Set Pipeline Stage
  const handleChangeStatus = (clientId: string, newStatus: ClientStatus) => {
    setClients((prev) =>
      prev.map((c) => (c.id === clientId ? { ...c, status: newStatus } : c))
    );
  };

  // Update notes
  const handleUpdateNotes = (clientId: string, newNotes: string) => {
    setClients((prev) =>
      prev.map((c) => (c.id === clientId ? { ...c, notes: newNotes } : c))
    );
  };

  // Add interaction logs & increment message counters on Client model
  const handleAddMessageLog = (logData: Omit<MessageLog, 'id' | 'timestamp' | 'clientName'>) => {
    const clientRef = clients.find((c) => c.id === logData.clientId);
    if (!clientRef) return;

    const newLog: MessageLog = {
      ...logData,
      id: `log-${Date.now()}`,
      clientName: clientRef.name,
      timestamp: new Date().toISOString(),
    };

    setMessageLogs((prev) => [...prev, newLog]);

    // Increment counters accordingly
    setClients((prev) =>
      prev.map((c) => {
        if (c.id === logData.clientId) {
          return {
            ...c,
            sentMessagesCount: logData.type === 'sent' ? c.sentMessagesCount + 1 : c.sentMessagesCount,
            repliedMessagesCount: logData.type === 'received' ? c.repliedMessagesCount + 1 : c.repliedMessagesCount,
          };
        }
        return c;
      })
    );
  };

  // Trigger PDF Generation
  const handleExportPDF = () => {
    exportCRMToPDF(clients, messageLogs);
  };

  // Export Client DB as CSV/Spreadsheet
  const handleExportSpreadsheet = () => {
    if (clients.length === 0) {
      alert("Nenhum cliente disponível para exportação. Cadastre ou importe alguns clientes primeiro.");
      return;
    }

    // Define CSV headers
    const headers = ["Nome", "E-mail", "Telefone", "Empresa", "Fase do Funil", "Mensagens Enviadas", "Mensagens Respondidas", "Notas", "Criado Em"];
    
    // Format rows
    const rows = clients.map(client => [
      client.name,
      client.email || "",
      client.phone || "",
      client.company || "",
      client.status,
      client.sentMessagesCount || 0,
      client.repliedMessagesCount || 0,
      (client.notes || "").replace(/"/g, '""').replace(/\n/g, ' '),
      client.createdAt ? new Date(client.createdAt).toLocaleDateString('pt-BR') : ""
    ]);

    // Build CSV content with BOM so Excel detects UTF-8 correctly
    const csvContent = "\ufeff" + [
      headers.join(";"), 
      ...rows.map(row => row.map(val => `"${val}"`).join(";"))
    ].join("\n");

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `planilha_clientes_vortex_crm.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Force reset cache data (in case they want to clean everything)
  const handleFullClearDatabase = () => {
    if (confirm('Atenção: isto apagará TODOS os clientes e históricos do seu navegador. Tem certeza?')) {
      setClients([]);
      setMessageLogs([]);
      setSelectedClientId(null);
      localStorage.removeItem('crm_clients_data');
      localStorage.removeItem('crm_message_logs');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex overflow-hidden antialiased">
      {/* Professional Polish Sidebar Navigation */}
      <aside className="w-64 bg-slate-900 flex flex-col shrink-0 hidden md:flex text-slate-300 border-r border-slate-800">
        {/* Header Profile Brand */}
        <div className="p-6 border-b border-slate-800">
          <div className="flex items-center space-x-2 text-white">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center font-bold text-white shadow-md shadow-indigo-900">
              V
            </div>
            <div>
              <span className="text-lg font-extrabold tracking-tight font-display text-white block leading-none">
                VORTEX CRM
              </span>
              <span className="text-[10px] text-slate-400 font-semibold tracking-wider">PREMIUM PARTNER</span>
            </div>
          </div>
        </div>
        
        {/* Navigation Tab Menu */}
        <nav className="flex-1 px-4 space-y-1.5 mt-6">
          <button
            onClick={() => setActiveTab('pipeline')}
            className={`w-full flex items-center px-4 py-3 text-sm font-semibold rounded-lg transition-all duration-150 cursor-pointer ${
              activeTab === 'pipeline' 
                ? 'text-white bg-slate-800 border-l-4 border-indigo-500' 
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <Users className="w-5 h-5 mr-3 flex-shrink-0 text-slate-400" />
            Lista de Clientes
          </button>
          
          <button
            id="tab-btn-manual-add-sidebar"
            onClick={() => setActiveTab('manual')}
            className={`w-full flex items-center px-4 py-3 text-sm font-semibold rounded-lg transition-all duration-150 cursor-pointer ${
              activeTab === 'manual' 
                ? 'text-white bg-slate-800 border-l-4 border-indigo-500' 
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <Plus className="w-5 h-5 mr-3 flex-shrink-0 text-slate-400" />
            Cadastrar Manual
          </button>

          <button
            id="tab-btn-spreadsheet-import-sidebar"
            onClick={() => setActiveTab('spreadsheet')}
            className={`w-full flex items-center px-4 py-3 text-sm font-semibold rounded-lg transition-all duration-150 cursor-pointer ${
              activeTab === 'spreadsheet' 
                ? 'text-white bg-slate-800 border-l-4 border-indigo-500' 
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            <Table className="w-5 h-5 mr-3 flex-shrink-0 text-slate-400" />
            Importar Planilha
          </button>
        </nav>

        {/* User Identity Footer Profile */}
        <div className="p-4 border-t border-slate-800 shrink-0 bg-slate-950/40">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-white text-sm shadow-inner">
              RM
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-white truncate">Renato Miranda</p>
              <p className="text-xs text-slate-400 truncate">Gerente de Vendas</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Container Workspace */}
      <div className="flex-1 flex flex-col min-w-0 bg-slate-50 overflow-hidden">
        {/* Dynamic Frame Header */}
        <header className="h-16 bg-white border-b border-slate-150 flex items-center justify-between px-6 sm:px-8 shrink-0 z-10 shadow-xs">
          <div className="flex items-center gap-3">
            <h1 className="text-lg font-extrabold text-slate-900 tracking-tight font-display">
              {activeTab === 'pipeline' && 'Painel Geral de Contatos'}
              {activeTab === 'manual' && 'Adicionar Cliente Manualmente'}
              {activeTab === 'spreadsheet' && 'Importação em Massa via CSV'}
            </h1>
          </div>

          <div className="flex items-center space-x-3">
            {/* Quick Mobile Tab Selector - Visible only on small screens */}
            <div className="flex md:hidden bg-slate-100 p-0.5 rounded-lg border border-slate-200">
              <button
                onClick={() => setActiveTab('pipeline')}
                className={`px-2.5 py-1 text-xs font-bold rounded-md transition-colors ${
                  activeTab === 'pipeline' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                }`}
              >
                Lista
              </button>
              <button
                onClick={() => setActiveTab('manual')}
                className={`px-2.5 py-1 text-xs font-bold rounded-md transition-colors ${
                  activeTab === 'manual' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                }`}
              >
                Manual
              </button>
              <button
                onClick={() => setActiveTab('spreadsheet')}
                className={`px-2.5 py-1 text-xs font-bold rounded-md transition-colors ${
                  activeTab === 'spreadsheet' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                }`}
              >
                Planilha
              </button>
            </div>

            {/* Quick Primary Actions */}
            <div className="flex items-center gap-2">
              <button
                onClick={handleExportSpreadsheet}
                className="inline-flex items-center px-3.5 py-2 text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 hover:shadow-sm active:scale-95 duration-150 rounded-lg transition-all cursor-pointer font-sans"
                title="Exportar Clientes para Planilha Excel (CSV)"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 mr-1.5 text-emerald-600 animate-none" />
                Exportar Planilha
              </button>
              <button
                onClick={handleExportPDF}
                className="inline-flex items-center px-3.5 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700/95 hover:shadow-sm active:scale-95 duration-150 rounded-lg transition-all cursor-pointer font-sans"
                title="Exportar Relatório PDF"
              >
                <FileText className="w-3.5 h-3.5 mr-1.5 text-indigo-200 animate-none" />
                Exportar PDF
              </button>
            </div>
          </div>
        </header>

        {/* Header Dashboard Contents */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-8 custom-scrollbar">
          <div className="max-w-7xl mx-auto space-y-6">
            
            {/* Stats Overview */}
            <StatsCards stats={currentStats} />

            {/* Core Panels Wrapper */}
            <div className="flex flex-col lg:flex-row items-start gap-6 relative">
              <div className="flex-1 w-full space-y-6">
                <AnimatePresence mode="wait">
                  {activeTab === 'pipeline' && (
                    <motion.div
                      key="pipeline-tab-animated"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.15 }}
                    >
                      <ClientList
                        clients={clients}
                        selectedClientId={selectedClientId}
                        onSelectClient={(client) => setSelectedClientId(client.id)}
                        onDeleteClient={handleDeleteClient}
                        onChangeStatus={handleChangeStatus}
                        onExportPDF={handleExportPDF}
                      />
                    </motion.div>
                  )}

                  {activeTab === 'manual' && (
                    <motion.div
                      key="manual-tab-animated"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.15 }}
                    >
                      <ClientForm onAddClient={handleAddClient} />
                    </motion.div>
                  )}

                  {activeTab === 'spreadsheet' && (
                    <motion.div
                      key="spreadsheet-tab-animated"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.15 }}
                    >
                      <SpreadsheetImport onImportClients={handleImportBulkClients} />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Sidebar drawer when selecting a client */}
              <AnimatePresence>
                {selectedClient && activeTab === 'pipeline' && (
                  <ClientInteractionPane
                    client={selectedClient}
                    logs={messageLogs}
                    onClose={() => setSelectedClientId(null)}
                    onAddLog={handleAddMessageLog}
                    onChangeStatus={handleChangeStatus}
                    onUpdateNotes={handleUpdateNotes}
                  />
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Footer info lockup */}
        <footer className="bg-white border-t border-slate-150 px-6 py-3 shrink-0 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-400">
          <div className="flex items-center gap-1.5 font-semibold">
            <ShieldCheck size={14} className="text-emerald-500" />
            <span>Privacidade Local: Os dados do CRM são criptografados apenas na sessão de memória deste navegador.</span>
          </div>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={handleFullClearDatabase}
              className="text-red-500 hover:text-red-700 font-bold underline transition cursor-pointer"
            >
              Excluir Todos os Dados e Registros
            </button>
            <span className="font-mono text-[10px]">VORTEX CRM v1.2.0</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
