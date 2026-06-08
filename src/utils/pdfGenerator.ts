/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Client, MessageLog } from '../types';

export function exportCRMToPDF(clients: Client[], messageLogs: MessageLog[]) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  // Calculate stats
  const totalClients = clients.length;
  const totalSent = clients.reduce((acc, c) => acc + (c.sentMessagesCount || 0), 0);
  const totalReplied = clients.reduce((acc, c) => acc + (c.repliedMessagesCount || 0), 0);
  const responseRate = totalSent > 0 ? Math.round((totalReplied / totalSent) * 100) : 0;

  // Header design
  doc.setFillColor(30, 41, 59); // Slate-800
  doc.rect(0, 0, 210, 40, 'F');

  // Title in PDF
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text('Relatório Geral - CRM de Clientes', 15, 18);

  // Subtitle
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(203, 213, 225); // Slate-300
  const generationDate = new Date().toLocaleString('pt-BR');
  doc.text(`Gerado em: ${generationDate} | Total de Clientes Cadastrados`, 15, 25);

  // Status metrics background
  doc.setFillColor(248, 250, 252); // Slate-50
  doc.rect(15, 48, 180, 24, 'F');
  doc.setDrawColor(226, 232, 240); // Slate-200
  doc.rect(15, 48, 180, 24, 'S');

  // Metrics Text inside boxes
  doc.setTextColor(71, 85, 105); // Slate-600
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');

  // X offsets for metrics
  const colW = 45;
  doc.text('TOTAL DE CLIENTES', 20, 55);
  doc.text('MENSAGENS ENVIADAS', 20 + colW, 55);
  doc.text('MENSAGENS RESPONDIDAS', 20 + colW * 2, 55);
  doc.text('TAXA DE RESPOSTA', 20 + colW * 3, 55);

  doc.setFontSize(14);
  doc.setTextColor(15, 23, 42); // Slate-900
  doc.text(`${totalClients}`, 20, 64);
  doc.text(`${totalSent}`, 20 + colW, 64);
  doc.text(`${totalReplied}`, 20 + colW * 2, 64);
  doc.text(`${responseRate}%`, 20 + colW * 3, 64);

  // Table header section title
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text('Lista de Clientes Cadastrados', 15, 82);

  // Build rows
  const tableRows = clients.map((client, index) => {
    return [
      String(index + 1),
      client.name,
      client.email || 'N/A',
      client.phone || 'N/A',
      client.company || 'N/A',
      client.status,
      `${client.sentMessagesCount} env / ${client.repliedMessagesCount} resp`,
    ];
  });

  // Call autoTable using casting or direct import to bypass type checking
  autoTable(doc, {
    startY: 86,
    head: [['#', 'Nome do Cliente', 'E-mail', 'Telefone', 'Empresa', 'Status', 'Mensagens']],
    body: tableRows,
    theme: 'striped',
    headStyles: {
      fillColor: [30, 41, 59],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 9,
    },
    bodyStyles: {
      fontSize: 8.5,
      textColor: [51, 65, 85],
    },
    columnStyles: {
      0: { cellWidth: 10 },
      1: { cellWidth: 40 },
      2: { cellWidth: 45 },
      3: { cellWidth: 30 },
      4: { cellWidth: 25 },
      5: { cellWidth: 25 },
      6: { cellWidth: 22 },
    },
    styles: {
      font: 'helvetica',
    },
  });

  // Add a section for recent messages if available
  const finalY = (doc as any).lastAutoTable.finalY + 12;
  if (messageLogs && messageLogs.length > 0 && finalY < 240) {
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text('Últimas Mensagens Registradas', 15, finalY);

    const messageRows = messageLogs.slice(-5).reverse().map((log) => {
      const typeLabel = log.type === 'sent' ? 'Enviada' : 'Respondida';
      return [
        log.timestamp.split('T')[0],
        log.clientName,
        typeLabel,
        log.channel,
        log.content,
      ];
    });

    autoTable(doc, {
      startY: finalY + 4,
      head: [['Data', 'Cliente', 'Tipo', 'Canal', 'Mensagem']],
      body: messageRows,
      theme: 'plain',
      headStyles: {
        fillColor: [71, 85, 105],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 8.5,
      },
      bodyStyles: {
        fontSize: 8,
        textColor: [51, 65, 85],
      },
      columnStyles: {
        0: { cellWidth: 22 },
        1: { cellWidth: 35 },
        2: { cellWidth: 20 },
        3: { cellWidth: 20 },
        4: { cellWidth: 93 },
      },
    });
  }

  // Footer page numbers
  const pageCount = (doc as any).internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184); // Slate-400
    doc.text(
      `Página ${i} de ${pageCount} — Relatório de Clientes CRM exportado de forma dinâmica.`,
      15,
      287
    );
  }

  // Save the PDF
  doc.save('relatorio-crm-clientes.pdf');
}
