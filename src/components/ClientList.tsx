/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Search, Filter, List, Kanban, FileDown, 
  Trash2, MessageSquare, ChevronRight, User, Mail, 
  Phone, Plus, Calendar, AlertCircle
} from 'lucide-react';
import { Client, ClientStatus } from '../types';

interface ClientListProps {
  clients: Client[];
  selectedClientId: string | null;
  onSelectClient: (client: Client) => void;
  onDeleteClient: (id: string) => void;
  onChangeStatus: (clientId: string, newStatus: ClientStatus) => void;
  onExportPDF: () => void;
}

export const ClientList: React.FC<ClientListProps> = ({
  clients,
  selectedClientId,
  onSelectClient,
  onDeleteClient,
  onChangeStatus,
  onExportPDF,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('Todos');
  const [viewMode, setViewMode] = useState<'table' | 'kanban'>('table');

  const statusOptions: ClientStatus[] = [
    'Novo',
    'Em Contato',
    'Respondido',
    'Negociação',
    'Fechado',
    'Perdido',
  ];

  // Map status colors for badges
  const getStatusColor = (status: ClientStatus) => {
    switch (status) {
      case 'Novo':
        return 'bg-indigo-50 text-indigo-700 border-indigo-150';
      case 'Em Contato':
        return 'bg-amber-50 text-amber-700 border-amber-100';
      case 'Respondido':
        return 'bg-blue-50 text-blue-700 border-blue-100';
      case 'Negociação':
        return 'bg-purple-50 text-purple-700 border-purple-100';
      case 'Fechado':
        return 'bg-emerald-50 text-emerald-700 border-emerald-100';
      case 'Perdido':
        return 'bg-red-50 text-red-700 border-red-100';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-100';
    }
  };

  // Filtered list
  const filteredClients = clients.filter((client) => {
    const matchesSearch = 
      client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.phone.includes(searchTerm) ||
      client.company.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'Todos' || client.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="bg-white rounded-xl border border-slate-150 shadow-sm overflow-hidden" id="clients-crm-view-card">
      {/* Search and view toggle menu */}
      <div className="p-5 border-b border-slate-150 bg-slate-50/50 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        
        {/* Left Side: Search Bar & Status Select */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1 max-w-2xl">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 text-slate-400" size={16} />
            <input
              type="text"
              placeholder="Pesquisar cliente por nome, empresa, e-mail ou telefone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full text-slate-900 border border-slate-200 rounded-lg pl-9 pr-4 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-100 outline-none transition bg-white"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter size={14} className="text-slate-400 flex-shrink-0" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border border-slate-200 text-slate-700 rounded-lg px-3 py-2 text-xs font-bold focus:border-indigo-500 outline-none bg-white transition cursor-pointer"
            >
              <option value="Todos">Filtro: Todas Etapas</option>
              {statusOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Right Side: Tab Mode & Export Button */}
        <div className="flex flex-wrap items-center gap-3">
          {/* List/Kanban Mode toggle */}
          <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200">
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 px-3 text-xs font-bold rounded-md transition flex items-center gap-1.5 cursor-pointer ${
                viewMode === 'table' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <List size={14} />
              Tabela
            </button>
            <button
              onClick={() => setViewMode('kanban')}
              className={`p-1.5 px-3 text-xs font-bold rounded-md transition flex items-center gap-1.5 cursor-pointer ${
                viewMode === 'kanban' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Kanban size={14} />
              Funil (Kanban)
            </button>
          </div>

          {/* Export PDF */}
          <button
            onClick={onExportPDF}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg transition-all shadow-sm hover:shadow active:scale-95 duration-100 flex items-center gap-1.5 cursor-pointer"
          >
            <FileDown size={14} />
            Exportar como PDF
          </button>
        </div>
      </div>

      {/* Main Panel views */}
      {filteredClients.length === 0 ? (
        <div className="p-12 text-center text-slate-400">
          <AlertCircle size={36} className="mx-auto text-slate-300 mb-3" />
          <p className="text-base font-bold text-slate-700">Nenhum cliente encontrado</p>
          <p className="text-xs text-slate-400 mt-1">Experimente limpar filtros de busca ou cadastrar um novo cliente acima.</p>
        </div>
      ) : viewMode === 'table' ? (
        
        /* Table Mode */
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-600 border-b border-slate-150 text-[11px] uppercase tracking-wider font-extrabold">
                <th className="py-3 px-4">Nome / Empresa</th>
                <th className="py-3 px-4">Contatos</th>
                <th className="py-3 px-4">Fase do Funil</th>
                <th className="py-3 px-4 text-center">Mensagens (Env/Resp)</th>
                <th className="py-3 px-4">Data Registro</th>
                <th className="py-3 px-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
              {filteredClients.map((client) => {
                const isSelected = selectedClientId === client.id;
                return (
                  <tr 
                    key={client.id}
                    className={`hover:bg-slate-50/70 transition cursor-pointer ${
                      isSelected ? 'bg-indigo-50/40 hover:bg-indigo-50/50' : ''
                    }`}
                    onClick={() => onSelectClient(client)}
                  >
                    {/* Client Name and Company */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold text-sm">
                          {client.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="font-extrabold text-slate-900 text-sm hover:underline">
                            {client.name}
                          </div>
                          <div className="text-slate-400 font-medium">
                            {client.company || <span className="italic text-slate-300">Pessoa Física</span>}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Email and Phone */}
                    <td className="py-3.5 px-4 space-y-1 font-sans" onClick={(e) => e.stopPropagation()}>
                      {client.email ? (
                        <a 
                          href={`mailto:${client.email}`}
                          className="flex items-center gap-1.5 text-slate-500 hover:text-indigo-600 transition font-medium group"
                          title="Enviar E-mail"
                        >
                          <Mail size={12} className="text-slate-350 cursor-pointer group-hover:text-indigo-500" />
                          <span className="hover:underline">{client.email}</span>
                        </a>
                      ) : (
                        <div className="text-slate-350 italic">Sem e-mail</div>
                      )}
                      {client.phone ? (
                        <a 
                          href={`https://wa.me/${client.phone.replace(/\D/g, '')}`}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-1.5 text-slate-500 hover:text-emerald-600 transition font-mono text-[11px] group"
                          title="Falar no WhatsApp"
                        >
                          <Phone size={12} className="text-slate-350 cursor-pointer group-hover:text-emerald-500" />
                          <span className="hover:underline">{client.phone}</span>
                          <span className="text-[9px] bg-emerald-50 text-emerald-700 px-1 py-0.2 rounded border border-emerald-100 uppercase tracking-widest font-extrabold scale-95 origin-left">Zap</span>
                        </a>
                      ) : (
                        <div className="text-slate-350 italic">Sem telefone</div>
                      )}
                    </td>

                    {/* Status selection pill */}
                    <td className="py-3.5 px-4" onClick={(e) => e.stopPropagation()}>
                      <select
                        value={client.status}
                        onChange={(e) => onChangeStatus(client.id, e.target.value as ClientStatus)}
                        className={`text-[11px] font-extrabold rounded-full px-2.5 py-1 border outline-none bg-white font-sans cursor-pointer transition ${getStatusColor(client.status)}`}
                      >
                        {statusOptions.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </td>

                    {/* Send & Reply Count bubbles */}
                    <td className="py-3.5 px-4 text-center">
                      <div className="inline-flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-2.5 py-1 rounded-full text-[11px] font-bold">
                        <span className="text-emerald-700" title="Mensagens Enviadas">
                          {client.sentMessagesCount} env
                        </span>
                        <span className="text-slate-300 font-normal">|</span>
                        <span className="text-blue-700" title="Respostas Registradas">
                          {client.repliedMessagesCount} resp
                        </span>
                      </div>
                    </td>

                    {/* Creation Date */}
                    <td className="py-3.5 px-4 text-slate-450 font-medium">
                      <div className="flex items-center gap-1">
                        <Calendar size={12} className="text-slate-350" />
                        <span>{new Date(client.createdAt).toLocaleDateString('pt-BR')}</span>
                      </div>
                    </td>

                    {/* Action buttons */}
                    <td className="py-3.5 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                      <div className="inline-flex items-center gap-1">
                        {client.phone && (
                          <a
                            href={`https://wa.me/${client.phone.replace(/\D/g, '')}`}
                            target="_blank"
                            rel="noreferrer"
                            className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition inline-flex items-center justify-center"
                            title="Falar no WhatsApp"
                          >
                            <Phone size={15} />
                          </a>
                        )}
                        {client.email && (
                          <a
                            href={`mailto:${client.email}`}
                            className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition inline-flex items-center justify-center animate-none"
                            title="Enviar E-mail"
                          >
                            <Mail size={15} />
                          </a>
                        )}
                        <button
                          onClick={() => onSelectClient(client)}
                          className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
                          title="Inserir Logs / Detalhes"
                        >
                          <MessageSquare size={15} />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Excluir o cliente "${client.name}" do CRM?`)) {
                              onDeleteClient(client.id);
                            }
                          }}
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                          title="Apagar Cliente"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        
        /* Funil Kanban Mode */
        <div className="p-4 grid grid-cols-1 md:grid-cols-3 xl:grid-cols-6 gap-3 overflow-x-auto min-w-[1200px] xl:min-w-0 bg-slate-50">
          {statusOptions.map((columnStatus) => {
            const columnClients = filteredClients.filter((c) => c.status === columnStatus);
            
            return (
              <div 
                key={columnStatus}
                className="bg-slate-100 rounded-xl p-3 border border-slate-200 flex flex-col min-h-[480px] max-h-[640px]"
              >
                {/* Column Header */}
                <div className="flex items-center justify-between mb-3 border-b border-slate-200 pb-2 flex-shrink-0">
                  <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <span className={`w-2.5 h-2.5 rounded-full ${
                      columnStatus === 'Novo' ? 'bg-indigo-500' :
                      columnStatus === 'Em Contato' ? 'bg-amber-500' :
                      columnStatus === 'Respondido' ? 'bg-blue-500' :
                      columnStatus === 'Negociação' ? 'bg-purple-500' :
                      columnStatus === 'Fechado' ? 'bg-emerald-500' :
                      'bg-red-500'
                    }`} />
                    {columnStatus}
                  </span>
                  <span className="bg-slate-200 text-slate-600 font-bold px-2 py-0.5 rounded text-[10px]">
                    {columnClients.length}
                  </span>
                </div>

                {/* Column Body Cards */}
                <div className="space-y-2.5 overflow-y-auto flex-1 pr-0.5 custom-scrollbar">
                  {columnClients.length === 0 ? (
                    <div className="text-center py-8 text-slate-400 text-[10px] italic border-2 border-dashed border-slate-200/50 rounded-lg">
                      Sem clientes nesta fase
                    </div>
                  ) : (
                    columnClients.map((client) => {
                      const isSelected = selectedClientId === client.id;
                      return (
                        <div
                          key={client.id}
                          onClick={() => onSelectClient(client)}
                          className={`bg-white rounded-lg p-3 border border-slate-150 hover:border-slate-800 transition shadow-sm hover:shadow cursor-pointer relative group ${
                            isSelected ? 'ring-2 ring-indigo-500 border-transparent shadow' : ''
                          }`}
                        >
                          {/* Inner Card content */}
                          <div className="font-extrabold text-slate-800 text-xs mb-1 group-hover:text-indigo-600 truncate">
                            {client.name}
                          </div>
                          
                          {client.company && (
                            <div className="text-[10px] text-slate-450 font-medium truncate mb-2">
                              {client.company}
                            </div>
                          )}

                          {/* Quick details */}
                          <div className="space-y-1 text-[10px] text-slate-500" onClick={(e) => e.stopPropagation()}>
                            {client.phone && (
                              <a 
                                href={`https://wa.me/${client.phone.replace(/\D/g, '')}`}
                                target="_blank"
                                rel="noreferrer"
                                className="font-mono flex items-center gap-1 hover:text-emerald-600 transition hover:underline"
                                title="Falar no WhatsApp"
                              >
                                <span>{client.phone}</span>
                                <span className="text-[8px] bg-emerald-50 text-emerald-700 px-1 py-0.2 rounded border border-emerald-100 uppercase tracking-wider font-extrabold font-sans">Zap</span>
                              </a>
                            )}
                          </div>

                          {/* Message count indicators at bottom of card */}
                          <div className="flex items-center justify-between border-t border-slate-100 pt-2 mt-2">
                            <span className="text-[9px] text-slate-400 font-medium font-mono">
                              Msg: {client.sentMessagesCount} env / {client.repliedMessagesCount} resp
                            </span>
                            
                            {/* Actions menu shortcut inside cards */}
                            <div className="opacity-0 group-hover:opacity-100 transition flex items-center gap-0.5">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (confirm(`Excluir ${client.name}?`)) {
                                    onDeleteClient(client.id);
                                  }
                                }}
                                className="text-red-500 hover:text-red-700 p-0.5 hover:bg-slate-100 rounded"
                                title="Excluir"
                              >
                                <Trash2 size={11} />
                              </button>
                              <ChevronRight size={12} className="text-slate-400" />
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
