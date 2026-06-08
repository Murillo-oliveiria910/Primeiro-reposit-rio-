/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  X, Send, CornerDownLeft, MessageSquare, Phone, Mail, 
  Clock, Plus, Star, Tag, Check, AlertCircle 
} from 'lucide-react';
import { Client, MessageLog, ClientStatus } from '../types';

interface ClientInteractionPaneProps {
  client: Client;
  logs: MessageLog[];
  onClose: () => void;
  onAddLog: (logData: Omit<MessageLog, 'id' | 'timestamp' | 'clientName'>) => void;
  onChangeStatus: (clientId: string, newStatus: ClientStatus) => void;
  onUpdateNotes: (clientId: string, newNotes: string) => void;
}

export const ClientInteractionPane: React.FC<ClientInteractionPaneProps> = ({
  client,
  logs,
  onClose,
  onAddLog,
  onChangeStatus,
  onUpdateNotes,
}) => {
  const [activeTab, setActiveTab] = useState<'send' | 'receive'>('send');
  const [content, setContent] = useState('');
  const [channel, setChannel] = useState<'WhatsApp' | 'E-mail' | 'Telefone'>('WhatsApp');
  const [localNotes, setLocalNotes] = useState(client.notes);
  const [isNotesSaved, setIsNotesSaved] = useState(false);

  // Short message templates to make it fast for the user!
  const sentTemplates = {
    WhatsApp: [
      'Olá, vi seu interesse em nosso sistema e gostaria de agendar uma demonstração rápida. Podemos falar hoje?',
      'Bom dia! Gostaria de acompanhar nossa última proposta. Alguma dúvida sobre as condições enviadas?',
      'Seja bem-vindo! Seu cadastro já foi ativado. Gostaria de receber nosso guia de primeiros passos?',
    ],
    'E-mail': [
      'Prezado(a), estou acompanhando sua solicitação. Segue anexo nossa apresentação técnica e comercial completa.',
      'Olá! Identificamos o registro de sua empresa e gostaríamos de detalhar as integrações disponíveis.',
      'Agradecemos a oportunidade de negócio. Seguem os termos contratuais para sua revisão e assinatura eletrônica.',
    ],
    Telefone: [
      'Ligação ativa realizada para apresentação inicial. Proprietário sem tempo, solicitou retorno em outro horário.',
      'Apresentação telefônica de funcionalidades concluída. Cliente demonstrou interesse no módulo de cadastro.',
      'Tentativa de contato telefônico frustrada (caixa postal). Deixado recado por outro canal de comunicação.',
    ],
  };

  const receivedTemplates = {
    WhatsApp: [
      'Sim, tenho interesse! Podemos agendar uma reunião amanhã às 14h?',
      'Recebi sim. Qual o valor aproximado para uma equipe de 10 usuários no CRM?',
      'Obrigado pelo retorno. No momento já fechamos com outro fornecedor concorrente.',
    ],
    'E-mail': [
      'Prezado, analisei a proposta e gostaria de solicitar um desconto de 15% para fechar o plano semestral.',
      'Respondido. Entre em contato com meu gerente técnico no e-mail: ti@nossaempresa.com para avançar.',
      'Agradecemos o contato, mas no momento não possuímos orçamento aprovado para essa contratação.',
    ],
    Telefone: [
      'Ligação recebida. Solicitando esclarecimento de dúvidas sobre a integração de planilhas Excel.',
      'Telefonema de retorno. Cliente aprovou o orçamento verbalmente e solicitou o contrato oficial por e-mail.',
      'Retorno rápido. Solicitou alteração de dados de faturamento da empresa no cadastro.',
    ],
  };

  const handleApplyTemplate = (tpl: string) => {
    setContent(tpl);
  };

  const handleSaveNotes = () => {
    onUpdateNotes(client.id, localNotes);
    setIsNotesSaved(true);
    setTimeout(() => setIsNotesSaved(false), 2000);
  };

  const handleAddLogSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    onAddLog({
      clientId: client.id,
      type: activeTab === 'send' ? 'sent' : 'received',
      channel,
      content: content.trim(),
    });

    // If a response is received, we can intelligently promote status to "Respondido"
    if (activeTab === 'receive' && client.status === 'Em Contato') {
      onChangeStatus(client.id, 'Respondido');
    }

    setContent('');
  };

  const currentTemplates = activeTab === 'send' 
    ? sentTemplates[channel] 
    : receivedTemplates[channel];

  const filteredLogs = logs.filter((log) => log.clientId === client.id);

  return (
    <motion.div
      initial={{ opacity: 0, x: 80 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 80 }}
      transition={{ type: 'spring', damping: 25, stiffness: 200 }}
      className="w-full lg:w-96 bg-white border-l border-slate-200 h-full flex flex-col shadow-2xl relative"
      id="client-interaction-sidebar"
    >
      {/* Header section of Sidebar */}
      <div className="p-4 border-b border-slate-150 bg-slate-50 flex items-center justify-between">
        <div>
          <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full inline-block mb-1">
            {client.status}
          </span>
          <h3 className="text-sm font-extrabold text-slate-900 truncate max-w-[220px]" title={client.name}>
            {client.name}
          </h3>
          <p className="text-[11px] text-slate-400 font-medium truncate max-w-[220px]">
            {client.company || 'Investidor / Pessoa Física'}
          </p>
        </div>
        
        <button
          onClick={onClose}
          className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-200 rounded-lg transition"
          aria-label="Close panel"
        >
          <X size={16} />
        </button>
      </div>

      {/* Pane Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        {/* Contact Metadata Fast Block */}
        <div className="bg-slate-50 rounded-xl p-3 border border-slate-150 space-y-1.5 text-xs">
          {client.email && (
            <div className="flex items-center gap-2 text-slate-600">
              <Mail size={12} className="text-slate-400" />
              <span className="truncate inline-block" title={client.email}>{client.email}</span>
            </div>
          )}
          {client.phone && (
            <div className="flex items-center gap-2 text-slate-600 font-mono text-[11px]">
              <Phone size={12} className="text-slate-400" />
              <span>{client.phone}</span>
            </div>
          )}
          <div className="flex items-center gap-2 text-slate-400 text-[10px] pt-1 border-t border-slate-200">
            <Clock size={10} />
            <span>Cadastrado em: {new Date(client.createdAt).toLocaleDateString('pt-BR')}</span>
          </div>
        </div>

        {/* Quick External Actions */}
        <div className="space-y-1.5">
          <span className="block text-[10px] font-bold text-slate-700 uppercase tracking-wider">
            Contato Imediato Direto
          </span>
          <div className="grid grid-cols-2 gap-2" onClick={(e) => e.stopPropagation()}>
            {client.phone ? (
              <a
                href={`https://wa.me/${client.phone.replace(/\D/g, '')}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 text-[11px] font-bold text-white bg-emerald-600 hover:bg-emerald-700 active:scale-95 duration-100 rounded-lg transition-all shadow-sm hover:shadow cursor-pointer text-center"
              >
                <Phone size={12} />
                WhatsApp (Zap)
              </a>
            ) : (
              <button
                disabled
                className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 text-[11px] font-bold text-slate-350 bg-slate-50 border border-slate-200 rounded-lg cursor-not-allowed"
              >
                <Phone size={12} />
                Sem Telefone
              </button>
            )}

            {client.email ? (
              <a
                href={`mailto:${client.email}`}
                className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 text-[11px] font-bold text-white bg-indigo-600 hover:bg-indigo-700 active:scale-95 duration-100 rounded-lg transition-all shadow-sm hover:shadow cursor-pointer text-center"
              >
                <Mail size={12} />
                Enviar E-mail
              </a>
            ) : (
              <button
                disabled
                className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 text-[11px] font-bold text-slate-350 bg-slate-50 border border-slate-200 rounded-lg cursor-not-allowed"
              >
                <Mail size={12} />
                Sem E-mail
              </button>
            )}
          </div>
        </div>

        {/* Change Stage Select */}
        <div>
          <label className="block text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1">
            Mudar Fase do Funil CRM
          </label>
          <select
            value={client.status}
            onChange={(e) => onChangeStatus(client.id, e.target.value as ClientStatus)}
            className="w-full text-slate-800 font-bold border border-slate-200 rounded-lg p-2 text-xs focus:border-indigo-500 outline-none bg-white transition"
          >
            <option value="Novo">Novo (Lead)</option>
            <option value="Em Contato">Em Contato (Prospecção)</option>
            <option value="Respondido">Respondido (Feedback)</option>
            <option value="Negociação">Negociação (Proposta comercial)</option>
            <option value="Fechado">Fechado (Ganho 👍)</option>
            <option value="Perdido">Perdido (Perdido 👎)</option>
          </select>
        </div>

        {/* Notes quick editing inside sidebar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="block text-[10px] font-bold text-slate-700 uppercase tracking-wider">
              Notas do Cliente
            </label>
            <button
              onClick={handleSaveNotes}
              className={`text-[10px] font-bold px-2 py-0.5 rounded transition ${
                isNotesSaved 
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' 
                  : 'text-indigo-600 hover:text-indigo-800'
              }`}
            >
              {isNotesSaved ? 'Salvo!' : 'Salvar notas'}
            </button>
          </div>
          <textarea
            value={localNotes}
            onChange={(e) => setLocalNotes(e.target.value)}
            rows={2}
            placeholder="Anote detalhes de preferência ou histórico de reuniões..."
            className="w-full text-slate-800 border border-slate-200 rounded-lg p-2 text-xs focus:border-indigo-500 focus:ring-1 focus:ring-indigo-100 outline-none transition resize-none font-medium"
          />
        </div>

        {/* Log Communication Form */}
        <div className="border border-indigo-100 bg-indigo-50/20 rounded-xl p-3.5 space-y-3">
          <div className="flex items-center justify-between border-b border-indigo-100/50 pb-2">
            <h4 className="text-xs font-extrabold text-slate-900 flex items-center gap-1">
              <MessageSquare size={13} className="text-indigo-600" />
              Registrar Interação
            </h4>
            
            {/* Communication Type Tab */}
            <div className="flex bg-slate-100 p-0.5 rounded-md border border-slate-200">
              <button
                type="button"
                onClick={() => setActiveTab('send')}
                className={`px-2 py-0.5 text-[10px] font-bold rounded transition cursor-pointer ${
                  activeTab === 'send' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Enviada
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('receive')}
                className={`px-2 py-0.5 text-[10px] font-bold rounded transition cursor-pointer ${
                  activeTab === 'receive' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Respondida
              </button>
            </div>
          </div>

          <form onSubmit={handleAddLogSubmit} className="space-y-3">
            {/* Channel selection */}
            <div>
              <div className="flex gap-2">
                {(['WhatsApp', 'E-mail', 'Telefone'] as const).map((ch) => (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => setChannel(ch)}
                    className={`flex-1 py-1.5 rounded-lg border text-[11px] font-bold transition flex items-center justify-center gap-1 cursor-pointer ${
                      channel === ch 
                        ? 'bg-white border-slate-800 text-slate-800 shadow-sm' 
                        : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50'
                    }`}
                  >
                    {ch === 'WhatsApp' ? <MessageSquare size={11} className="text-emerald-600" /> :
                     ch === 'E-mail' ? <Mail size={11} className="text-blue-600" /> :
                     <Phone size={11} className="text-purple-600" />}
                    {ch}
                  </button>
                ))}
              </div>
            </div>

            {/* Template Selector */}
            <div className="space-y-1">
              <span className="block text-[9px] font-extrabold text-slate-400 uppercase tracking-widest">
                💡 MODELOS RÁPIDOS ({channel})
              </span>
              <div className="max-h-20 overflow-y-auto border border-dashed border-slate-200 p-1.5 rounded bg-white space-y-1">
                {currentTemplates.map((tpl, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => handleApplyTemplate(tpl)}
                    className="w-full text-left p-1 text-[10px] text-slate-600 hover:bg-indigo-50 hover:text-slate-900 rounded border border-transparent hover:border-indigo-100 transition truncate block cursor-pointer"
                    title={tpl}
                  >
                    {i+1}. {tpl}
                  </button>
                ))}
              </div>
            </div>

            {/* Rich text logger */}
            <div>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder={
                  activeTab === 'send' 
                    ? `Cole ou digite a mensagem ENVIADA via ${channel}...` 
                    : `Escreva o resumo da resposta RECEBIDA via ${channel}...`
                }
                rows={2}
                className="w-full border text-slate-800 border-slate-200 rounded-lg p-2 text-xs focus:ring-1 focus:ring-indigo-100 outline-none bg-white transition resize-none"
                required
              />
            </div>

            <button
              type="submit"
              className={`w-full py-1.5 text-white font-bold text-xs rounded-lg transition flex items-center justify-center gap-1.5 shadow active:scale-95 duration-100 cursor-pointer ${
                activeTab === 'send' 
                  ? 'bg-indigo-600 hover:bg-indigo-700' 
                  : 'bg-emerald-600 hover:bg-emerald-700'
              }`}
            >
              {activeTab === 'send' ? <Send size={12} /> : <CornerDownLeft size={12} />}
              Salvar Registro de Mensagem
            </button>
          </form>
        </div>

        {/* History timeline */}
        <div className="space-y-3">
          <h4 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider flex items-center gap-1 border-b border-slate-100 pb-1.5">
            Historico de Comunicações ({filteredLogs.length})
          </h4>
          
          {filteredLogs.length === 0 ? (
            <div className="text-center py-6 text-slate-400">
              <AlertCircle size={20} className="mx-auto text-slate-300 mb-1.5" />
              <p className="text-[11px] font-medium">Nenhum registro de contato.</p>
              <p className="text-[10px] text-slate-350">Use os controles acima para iniciar o acompanhamento.</p>
            </div>
          ) : (
            <div className="relative border-l-2 border-slate-150 pl-3.5 ml-2.5 space-y-4">
              {filteredLogs.slice().reverse().map((log) => {
                const isSent = log.type === 'sent';
                return (
                  <div key={log.id} className="relative group">
                    {/* Timestamp Dot */}
                    <div className={`absolute -left-[22.5px] top-1 w-2.5 h-2.5 rounded-full border-2 border-white ${
                      isSent ? 'bg-indigo-600' : 'bg-emerald-600'
                    }`} />

                    {/* Timeline Item Content */}
                    <div className="text-[11px]">
                      <div className="flex items-center justify-between font-bold text-slate-800 mb-0.5">
                        <span className="flex items-center gap-1">
                          {log.channel} 
                          <span className={`text-[9px] px-1 rounded ${
                            isSent ? 'bg-indigo-50 text-indigo-700' : 'bg-emerald-50 text-emerald-800'
                          }`}>
                            {isSent ? 'Enviada' : 'Respondida'}
                          </span>
                        </span>
                        <span className="text-[9px] text-slate-400 font-normal">
                          {new Date(log.timestamp).toLocaleDateString('pt-BR')} às {new Date(log.timestamp).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-slate-600 font-medium whitespace-pre-wrap leading-relaxed bg-slate-50 border border-slate-100 rounded-lg p-2 mt-1">
                        {log.content}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};
