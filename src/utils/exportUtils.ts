import { Tape } from '../types/Tape';

/**
 * Export tapes data to CSV format
 */
export function exportToCSV(tapes: Tape[], filename: string = 'tapes-export.csv'): void {
  const headers = [
    'ID',
    'Title',
    'Artist',
    'Album',
    'Year',
    'Genre',
    'Format',
    'Condition',
    'Location',
    'Notes',
    'Purchase Date',
    'Purchase Price',
    'Current Value',
    'Created At',
    'Updated At'
  ];

  const csvContent = [
    headers.join(','),
    ...tapes.map(tape => [
      tape.id,
      `"${tape.title?.replace(/"/g, '""') || ''}"`,
      `"${tape.artist?.replace(/"/g, '""') || ''}"`,
      `"${tape.album?.replace(/"/g, '""') || ''}"`,
      tape.year || '',
      `"${tape.genre?.replace(/"/g, '""') || ''}"`,
      `"${tape.format?.replace(/"/g, '""') || ''}"`,
      `"${tape.condition?.replace(/"/g, '""') || ''}"`,
      `"${tape.location?.replace(/"/g, '""') || ''}"`,
      `"${tape.notes?.replace(/"/g, '""') || ''}"`,
      tape.purchase_date || '',
      tape.purchase_price || '',
      tape.current_value || '',
      tape.created_at || '',
      tape.updated_at || ''
    ].join(','))
  ].join('\n');

  downloadFile(csvContent, filename, 'text/csv');
}

/**
 * Export tapes data to JSON format
 */
export function exportToJSON(tapes: Tape[], filename: string = 'tapes-export.json'): void {
  const jsonContent = JSON.stringify(tapes, null, 2);
  downloadFile(jsonContent, filename, 'application/json');
}

/**
 * Helper function to trigger file download
 */
function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  URL.revokeObjectURL(url);
}

/**
 * Format data for Excel import template
 */
export function generateExcelTemplate(): void {
  const headers = [
    'Title',
    'Artist', 
    'Album',
    'Year',
    'Genre',
    'Format',
    'Condition',
    'Location',
    'Notes',
    'Purchase Date (YYYY-MM-DD)',
    'Purchase Price',
    'Current Value'
  ];

  const csvContent = headers.join(',');
  downloadFile(csvContent, 'tape-import-template.csv', 'text/csv');
}