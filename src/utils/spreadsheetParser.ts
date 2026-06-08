/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Client, ClientStatus } from '../types';

/**
 * Normalizes string keys to match core Client properties
 */
function mapHeaderToKey(header: string): string {
  const norm = header.toLowerCase().trim()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, ""); // strip accents
  
  if (norm.includes('nome') || norm === 'name' || norm === 'cliente') return 'name';
  if (norm.includes('email') || norm === 'e-mail' || norm === 'mail') return 'email';
  if (norm.includes('tel') || norm.includes('phone') || norm.includes('cel') || norm.includes('contato')) return 'phone';
  if (norm.includes('empresa') || norm === 'company' || norm === 'corp' || norm === 'organizacao') return 'company';
  if (norm.includes('status') || norm === 'fase' || norm === 'etapa') return 'status';
  if (norm.includes('nota') || norm.includes('obs') || norm === 'notes' || norm.includes('comentario')) return 'notes';
  
  return '';
}

/**
 * Safely parses string into ClientStatus
 */
function parseStatusValue(val: string): ClientStatus {
  const norm = val.trim().toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "");

  if (norm.includes('novo') || norm.includes('lead')) return 'Novo';
  if (norm.includes('contato') || norm.includes('contact')) return 'Em Contato';
  if (norm.includes('respondido') || norm.includes('reply') || norm.includes('respondeu')) return 'Respondido';
  if (norm.includes('negocia') || norm.includes('negotiat')) return 'Negociação';
  if (norm.includes('fechado') || norm.includes('ganho') || norm.includes('won') || norm === 'fechou') return 'Fechado';
  if (norm.includes('perdido') || norm.includes('lost') || norm.includes('desistiu')) return 'Perdido';

  return 'Novo'; // default
}

/**
 * Parses raw copy-pasted or uploaded data (either Comma , Semicolon ; or Tab \t separated)
 */
export function parseSpreadsheetData(rawText: string): Partial<Client>[] {
  if (!rawText || !rawText.trim()) return [];

  // Split lines
  const lines = rawText.split(/\r?\n/).map(line => line.trim()).filter(line => line.length > 0);
  if (lines.length === 0) return [];

  // Detect delimiter of first line: Tab is most common for copy-paste. Comma or Semicolon for CSVs
  const firstLine = lines[0];
  let delimiter = '\t';
  
  const tabCount = (firstLine.match(/\t/g) || []).length;
  const semicolonCount = (firstLine.match(/;/g) || []).length;
  const commaCount = (firstLine.match(/,/g) || []).length;

  if (tabCount > 0 && tabCount >= semicolonCount && tabCount >= commaCount) {
    delimiter = '\t';
  } else if (semicolonCount > 0 && semicolonCount >= commaCount) {
    delimiter = ';';
  } else if (commaCount > 0) {
    delimiter = ',';
  }

  // Parse headers
  const headers = firstLine.split(delimiter).map(h => h.trim());
  const keyMapping = headers.map(h => mapHeaderToKey(h));

  const parsedClients: Partial<Client>[] = [];

  // Parse trailing data lines
  for (let i = 1; i < lines.length; i++) {
    const cells = lines[i].split(delimiter).map(c => c.trim());
    if (cells.length === 0 || (cells.length === 1 && cells[0] === '')) continue;

    const proposedClient: Partial<Client> = {
      name: '',
      email: '',
      phone: '',
      company: '',
      status: 'Novo',
      notes: '',
      sentMessagesCount: 0,
      repliedMessagesCount: 0,
    };

    let hasAnyData = false;

    cells.forEach((val, colIndex) => {
      // Find the corresponding mapped key for this absolute column index
      if (colIndex < keyMapping.length) {
        const key = keyMapping[colIndex];
        if (key && val) {
          hasAnyData = true;
          if (key === 'status') {
            proposedClient.status = parseStatusValue(val);
          } else if (key === 'name' || key === 'email' || key === 'phone' || key === 'company' || key === 'notes') {
            proposedClient[key] = val;
          }
        }
      }
    });

    // If there headers match but couldn't parse keys, lets try positional heuristic if first column has content
    if (!keyMapping.some(k => k === 'name') && cells[0]) {
      // No header matched "name", let's assume Column 0 is Name, Column 1 is Email, Column 2 is Phone
      proposedClient.name = cells[0];
      if (cells[1] && cells[1].includes('@')) proposedClient.email = cells[1];
      if (cells[2]) proposedClient.phone = cells[2];
      if (cells[3]) proposedClient.company = cells[3];
      hasAnyData = true;
    }

    if (hasAnyData && proposedClient.name) {
      parsedClients.push(proposedClient);
    }
  }

  return parsedClients;
}
