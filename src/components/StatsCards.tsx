/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { Users, Send, MessageSquare, Percent } from 'lucide-react';
import { CRMStats } from '../types';

interface StatsCardsProps {
  stats: CRMStats;
}

export const StatsCards: React.FC<StatsCardsProps> = ({ stats }) => {
  const cards = [
    {
      id: 'total-clients',
      title: 'Clientes Cadastrados',
      value: stats.totalClients,
      icon: Users,
      color: 'bg-indigo-50 border-indigo-100 text-indigo-700 dark:text-indigo-600',
      description: 'Total na sua base de contatos',
    },
    {
      id: 'sent-messages',
      title: 'Mensagens Enviadas',
      value: stats.totalSentMessages,
      icon: Send,
      color: 'bg-emerald-50 border-emerald-100 text-emerald-700 dark:text-emerald-600',
      description: 'Prospecções e contatos ativos',
    },
    {
      id: 'replied-messages',
      title: 'Mensagens Respondidas',
      value: stats.totalRepliedMessages,
      icon: MessageSquare,
      color: 'bg-blue-50 border-blue-100 text-blue-700 dark:text-blue-600',
      description: 'Retornos de clientes registrados',
    },
    {
      id: 'response-rate',
      title: 'Taxa de Retorno',
      value: `${stats.responseRate}%`,
      icon: Percent,
      color: 'bg-amber-50 border-amber-100 text-amber-700 dark:text-amber-600',
      description: `Média de engajamento atual`,
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {cards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <motion.div
            key={card.id}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: idx * 0.05 }}
            className="bg-white rounded-xl p-5 border border-slate-100 shadow-sm flex flex-col justify-between"
            id={`stat-card-${card.id}`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{card.title}</span>
              <div className={`p-2 rounded-lg ${card.color}`}>
                <Icon size={18} />
              </div>
            </div>
            
            <div>
              <div className="text-3xl font-extrabold text-slate-900 tracking-tight mb-1">
                {card.value}
              </div>
              <p className="text-xs text-slate-400 font-medium">
                {card.description}
              </p>
            </div>

            {/* Optional mini visual indicator */}
            {card.id === 'response-rate' && (
              <div className="w-full bg-slate-100 h-1.5 rounded-full mt-3 overflow-hidden">
                <div 
                  className="bg-amber-500 h-full rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, stats.responseRate)}%` }}
                />
              </div>
            )}
            {card.id === 'total-clients' && (
              <div className="w-full bg-slate-100 h-1.5 rounded-full mt-3 overflow-hidden">
                <div 
                  className="bg-indigo-500 h-full rounded-full transition-all duration-300"
                  style={{ width: '100%' }}
                />
              </div>
            )}
            {card.id === 'sent-messages' && (
              <div className="w-full bg-slate-100 h-1.5 rounded-full mt-3 overflow-hidden">
                <div 
                  className="bg-emerald-500 h-full rounded-full transition-all duration-300"
                  style={{ width: stats.totalSentMessages > 0 ? '100%' : '0%' }}
                />
              </div>
            )}
            {card.id === 'replied-messages' && (
              <div className="w-full bg-slate-100 h-1.5 rounded-full mt-3 overflow-hidden">
                <div 
                  className="bg-blue-500 h-full rounded-full transition-all duration-300"
                  style={{ width: stats.totalRepliedMessages > 0 ? '100%' : '0%' }}
                />
              </div>
            )}
          </motion.div>
        );
      })}
    </div>
  );
};
