/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type ClientStatus = 'Novo' | 'Em Contato' | 'Respondido' | 'Negociação' | 'Fechado' | 'Perdido';

export interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  status: ClientStatus;
  notes: string;
  sentMessagesCount: number;
  repliedMessagesCount: number;
  createdAt: string;
}

export interface MessageLog {
  id: string;
  clientId: string;
  clientName: string;
  type: 'sent' | 'received'; // 'sent' = enviada, 'received' = respondida
  channel: 'WhatsApp' | 'E-mail' | 'Telefone' | 'Sistema';
  content: string;
  timestamp: string;
}

export interface CRMStats {
  totalClients: number;
  totalSentMessages: number;
  totalRepliedMessages: number;
  responseRate: number; // percentage
}
