import { Injectable } from '@angular/core';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ExportService {
  constructor() {}

  exportExcel(data: any[], fileName: string) {
    const body = data.map((row, index) => ({
      'S.No': index + 1,
      ...row,
    }));

    const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(body);

    const workbook: XLSX.WorkBook = {
      Sheets: { data: worksheet },
      SheetNames: ['data'],
    };

    const excelBuffer = XLSX.write(workbook, {
      bookType: 'xlsx',
      type: 'array',
    });

    const blob = new Blob([excelBuffer], {
      type: 'application/octet-stream',
    });

    saveAs(blob, fileName + '.xlsx');
  }

  exportCSV(data: any[], fileName: string) {
    const body = data.map((row, index) => ({
      'S.No': index + 1,
      ...row,
    }));

    const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(body);

    const csv = XLSX.utils.sheet_to_csv(worksheet);

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });

    saveAs(blob, fileName + '.csv');
  }

  exportPDF(data: any[], fileName: string) {
    const doc = new jsPDF('l', 'mm', 'a4');
    const body = data.map((row, index) => ({
      'S.No': index + 1,
      ...row,
    }));

    const columns = Object.keys(body[0]).map((key) => ({
      header: key,
      dataKey: key,
    }));
    autoTable(doc, {
      columns: columns,
      body: body,

      startY: 12,

      theme: 'grid',

      tableWidth: 'auto',

      styles: {
        fontSize: 7,
        cellPadding: 2,
        overflow: 'linebreak',
        minCellWidth: 18,
      },

      headStyles: {
        fillColor: [41, 128, 185],
        textColor: 255,
        fontSize: 8,
        halign: 'center',
        valign: 'middle',
      },

      margin: {
        left: 5,
        right: 5,
      },

      horizontalPageBreak: true,

      horizontalPageBreakRepeat: ['S.No'],

      // 🔥 repeat header
      showHead: 'everyPage',

      didDrawPage: function () {
        doc.setFontSize(10);
        doc.text('Leads Report', 14, 8);
      },
    });
    doc.save(fileName + '.pdf');
  }
}
