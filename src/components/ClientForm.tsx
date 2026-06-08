/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { UserPlus, CheckCircle } from 'lucide-react';
import { Client, ClientStatus } from '../types';

interface ClientFormProps {
  onAddClient: (clientData: Omit<Client, 'id' | 'createdAt' | 'sentMessagesCount' | 'repliedMessagesCount'>) => void;
}

export const ClientForm: React.FC<ClientFormProps> = ({ onAddClient }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [status, setStatus] = useState<ClientStatus>('Novo');
  const [notes, setNotes] = useState('');
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const statusOptions: ClientStatus[] = [
    'Novo',
    'Em Contato',
    'Respondido',
    'Negociação',
    'Fechado',
    'Perdido',
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!name.trim()) {
      setError('O nome do cliente é obrigatório.');
      return;
    }

    onAddClient({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      company: company.trim(),
      status,
      notes: notes.trim(),
    });

    // Reset Form
    setName('');
    setEmail('');
    setPhone('');
    setCompany('');
    setStatus('Novo');
    setNotes('');
    setSuccess(true);

    setTimeout(() => {
      setSuccess(false);
    }, 4000);
  };

  return (
    <div className="bg-white rounded-xl border border-slate-150 p-6 shadow-sm" id="manual-client-form-card">
      <div className="flex items-center gap-2 mb-4">
        <div className="p-1.5 bg-indigo-50 text-indigo-600 rounded">
          <UserPlus size={18} />
        </div>
        <h2 className="text-lg font-bold text-slate-900">Cadastrar Cliente Manualmente</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 bg-red-50 text-red-700 text-xs font-semibold rounded-lg border border-red-100">
            {error}
          </div>
        )}

        {success && (
          <div className="p-3 bg-emerald-50 text-emerald-800 text-xs font-medium rounded-lg border border-emerald-100 flex items-center gap-2">
            <CheckCircle size={14} className="text-emerald-600" />
            <span>Cliente cadastrado com sucesso no CRM!</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1" htmlFor="client-name">
              NOME DO CLIENTE *
            </label>
            <input
              id="client-name"
              type="text"
              placeholder="Ex: João Silva"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full text-slate-900 border border-slate-200 rounded-lg p-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1" htmlFor="client-email">
              E-MAIL
            </label>
            <input
              id="client-email"
              type="email"
              placeholder="Ex: joao@empresa.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full text-slate-900 border border-slate-200 rounded-lg p-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1" htmlFor="client-phone">
              TELEFONE / CELULAR
            </label>
            <input
              id="client-phone"
              type="text"
              placeholder="Ex: (11) 99999-9999"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full text-slate-900 border border-slate-200 rounded-lg p-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1" htmlFor="client-company">
              EMPRESA
            </label>
            <input
              id="client-company"
              type="text"
              placeholder="Ex: ACME Corp"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className="w-full text-slate-900 border border-slate-200 rounded-lg p-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1" htmlFor="client-status">
              FASE DO FUNIL (STATUS)
            </label>
            <select
              id="client-status"
              value={status}
              onChange={(e) => setStatus(e.target.value as ClientStatus)}
              className="w-full text-slate-900 border border-slate-200 rounded-lg p-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none bg-white transition"
            >
              {statusOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1" htmlFor="client-notes">
            NOTAS / OBSERVAÇÕES INICIAIS
          </label>
          <textarea
            id="client-notes"
            rows={2}
            placeholder="Interesses, histórico breve de contato, observações importantes..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full text-slate-900 border border-slate-200 rounded-lg p-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition resize-none"
          />
        </div>

        <button
          id="btn-register-client-manual"
          type="submit"
          className="w-full md:w-auto px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm rounded-lg transition-all shadow-sm hover:shadow active:scale-95 duration-150 flex items-center justify-center gap-2 cursor-pointer"
        >
          <UserPlus size={16} />
          Cadastrar no CRM
        </button>
      </form>
    </div>
  );
};
