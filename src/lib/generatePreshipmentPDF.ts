import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const LABEL_STYLE = { font: 'helvetica', fontStyle: 'bold' as const, fontSize: 7, textColor: [80, 80, 80] as [number, number, number] };
const VALUE_STYLE = { font: 'helvetica', fontStyle: 'normal' as const, fontSize: 8, textColor: [30, 30, 30] as [number, number, number] };
const BORDER_COLOR: [number, number, number] = [180, 180, 180];

function drawCell(doc: jsPDF, x: number, y: number, w: number, h: number, label: string, value: any, labelWidth = 0) {
    doc.setDrawColor(...BORDER_COLOR);
    doc.setLineWidth(0.3);
    doc.rect(x, y, w, h);

    const valStr = String(value ?? '');

    if (labelWidth > 0) {
        doc.setFont(LABEL_STYLE.font, LABEL_STYLE.fontStyle);
        doc.setFontSize(LABEL_STYLE.fontSize);
        doc.setTextColor(...LABEL_STYLE.textColor);
        doc.text(label, x + 2, y + h / 2 + 1, { baseline: 'middle' });

        doc.setFont(VALUE_STYLE.font, VALUE_STYLE.fontStyle);
        doc.setFontSize(VALUE_STYLE.fontSize);
        doc.setTextColor(...VALUE_STYLE.textColor);
        doc.text(valStr, x + labelWidth, y + h / 2 + 1, { baseline: 'middle' });
    } else {
        doc.setFont(LABEL_STYLE.font, LABEL_STYLE.fontStyle);
        doc.setFontSize(LABEL_STYLE.fontSize);
        doc.setTextColor(...LABEL_STYLE.textColor);
        doc.text(label, x + 2, y + 3);

        doc.setFont(VALUE_STYLE.font, VALUE_STYLE.fontStyle);
        doc.setFontSize(VALUE_STYLE.fontSize);
        doc.setTextColor(...VALUE_STYLE.textColor);
        const lines = doc.splitTextToSize(valStr, w - 4);
        doc.text(lines, x + 2, y + 7);
    }
}

export function generatePreshipmentPDF(invoice: any) {
    console.log('Generating Preshipment PDF...', invoice);
    try {
        const data = invoice.invoice_data || {};
        const items = data.items || [];
        const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
        const pw = doc.internal.pageSize.getWidth();
        const margin = 8;
        const contentW = pw - margin * 2;
        const halfW = contentW / 2;
        let y = margin;

        if (data.logo) {
            try {
                doc.addImage(data.logo, 'PNG', (pw / 2) - 20, y, 40, 15);
                y += 18;
            } catch (e) {
                console.error('Logo render failed:', e);
            }
        }

        // ─── TITLE ───
        doc.setFillColor(20, 60, 100);
        doc.rect(margin, y, contentW, 10, 'F');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(12);
        doc.setTextColor(255, 255, 255);
        doc.text('PRE-SHIPMENT INVOICE CUM PACKING LIST', pw / 2, y + 7, { align: 'center' });
        y += 12;

        // ─── ROW 1: Exporter + Invoice Details ───
        const row1H = 35;
        const rX = margin + halfW;
        const lw = 36;

        // Exporter Box
        const exporterInfo = `${data.exporterName || ''}\n${data.exporterCompany || ''}\n${data.exporterAddress || ''}\nGSTIN: ${data.gstin || ''}\nIEC: ${data.iecNo || ''}`;
        drawCell(doc, margin, y, halfW, row1H, 'Exporter', exporterInfo);

        // Invoice details stack
        const detailH = row1H / 5;
        drawCell(doc, rX, y, halfW, detailH, 'Invoice No.', invoice.invoice_no || '', lw);
        drawCell(doc, rX, y + detailH, halfW, detailH, 'Invoice Date', invoice.invoice_date ? new Date(invoice.invoice_date).toLocaleDateString() : '', lw);
        drawCell(doc, rX, y + detailH * 2, halfW, detailH, 'P.O. Number', data.poNumber || '', lw);
        drawCell(doc, rX, y + detailH * 3, halfW, detailH, 'Conv. Rate', String(data.conversionRate || ''), lw);
        drawCell(doc, rX, y + detailH * 4, halfW, detailH, 'RCMC No.', String(data.rcmcNumber || ''), lw);
        y += row1H;

        // ─── ROW 2: Importer + Shipping Info ───
        const row2H = 35;
        const importerInfo = `${data.importerName || ''}\n${data.importerCompany || ''}\n${data.importerAddress || ''}\n${data.importerCountry || ''}\nContact: ${data.importerContact || ''}`;
        drawCell(doc, margin, y, halfW, row2H, 'Importer / Consignee', importerInfo);

        // Shipping info stack
        const shipH = row2H / 5;
        drawCell(doc, rX, y, halfW, shipH, 'Pre-Carriage', data.preCarriageBy || '', lw);
        drawCell(doc, rX, y + shipH, halfW, shipH, 'Place of Receipt', data.placeOfReceipt || '', lw);
        drawCell(doc, rX, y + shipH * 2, halfW, shipH, 'Vessel / Flight', data.vesselFlight || '', lw);
        drawCell(doc, rX, y + shipH * 3, halfW, shipH, 'Port of Loading', data.portOfLoading || '', lw);
        drawCell(doc, rX, y + shipH * 4, halfW, shipH, 'Port of Discharge', data.portOfDischarge || '', lw);
        y += row2H;

        // ─── ROW 3: Notify Party + Destination ───
        const row3H = 15;
        drawCell(doc, margin, y, halfW, row3H, 'Notify Party', data.notifyParty || 'SAME AS IMPORTER');

        const d3H = row3H / 2;
        drawCell(doc, rX, y, halfW, d3H, 'Final Destination', data.finalDestination || '', lw);
        drawCell(doc, rX, y + d3H, halfW, d3H, 'Country of Origin', data.countryOfOrigin || 'INDIA', lw);
        y += row3H + 2;

        // ─── LINE ITEMS TABLE ───
        const itemsTotal = items.reduce((sum: number, item: any) => sum + (Number(item.qty || 0) * Number(item.rate || 0)), 0);

        autoTable(doc, {
            startY: y,
            margin: { left: margin, right: margin },
            head: [[
                { content: '#', styles: { halign: 'center' } },
                { content: 'Description of Goods', styles: { halign: 'left' } },
                { content: 'HSN Code', styles: { halign: 'center' } },
                { content: 'UOM', styles: { halign: 'center' } },
                { content: 'Qty', styles: { halign: 'center' } },
                { content: 'Rate', styles: { halign: 'right' } },
                { content: 'Total Value', styles: { halign: 'right' } },
            ]],
            body: items.map((item: any, i: number) => [
                String(i + 1),
                String(item.description || ''),
                String(item.hsnCode || ''),
                String(item.uom || ''),
                String(item.qty || '0'),
                String(Number(item.rate || 0).toFixed(2)),
                String((Number(item.qty || 0) * Number(item.rate || 0)).toFixed(2)),
            ]),
            foot: [[
                { content: '', colSpan: 5 },
                { content: 'SUBTOTAL:', styles: { halign: 'right', fontStyle: 'bold' } },
                { content: itemsTotal.toFixed(2), styles: { halign: 'right', fontStyle: 'bold' } },
            ]],
            headStyles: { fillColor: [20, 60, 100], textColor: [255, 255, 255], fontSize: 8, fontStyle: 'bold' },
            bodyStyles: { fontSize: 8, textColor: [30, 30, 30] },
            footStyles: { fillColor: [240, 240, 240], fontSize: 9 },
            theme: 'grid',
            styles: { lineColor: BORDER_COLOR, lineWidth: 0.2 },
        });

        y = (doc as any).lastAutoTable.finalY + 5;

        // ─── TAX & TOTALS ───
        const calcIGST = (itemsTotal * (Number(data.igstPercent || 0))) / 100;
        const grandTotal = itemsTotal + calcIGST;

        if (y + 30 > doc.internal.pageSize.getHeight()) { doc.addPage(); y = margin; }

        const taxRowH = 6;
        drawCell(doc, margin + halfW, y, halfW, taxRowH, 'IGST Value:', calcIGST.toFixed(2), lw);
        y += taxRowH;

        doc.setFillColor(20, 60, 100);
        doc.rect(margin + halfW, y, halfW, taxRowH + 2, 'F');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9);
        doc.setTextColor(255, 255, 255);
        doc.text('GRAND TOTAL:', margin + halfW + 2, y + 5);
        doc.text(String(grandTotal.toFixed(2)), pw - margin - 3, y + 5, { align: 'right' });
        y += taxRowH + 8;

        // ─── DECLARATIONS Box ───
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8);
        doc.setTextColor(20, 60, 100);
        doc.text('DECLARATIONS & SCHEMES:', margin, y);
        y += 4;

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7);
        doc.setTextColor(60, 60, 60);
        const decls = [
            `RoDTEP: ${data.rodtep ? 'YES' : 'NO'}`,
            `Duty Drawback: ${data.dutyDrawback ? 'YES' : 'NO'}`,
            `TMA Scheme: ${data.tmaScheme ? 'YES' : 'NO'}`,
            `EPG Licence: ${data.epcgLicence || 'N/A'}`,
            data.lutApplicable ? 'SUPPLY MEANT FOR EXPORT AGAINST LETTER OF UNDERTAKING (LUT)' : 'SUPPLY MEANT FOR EXPORT ON PAYMENT OF INTEGRATED TAX'
        ];
        decls.forEach(d => { doc.text(d, margin, y); y += 4; });

        y += 5;
        // ─── SIGNATURE ───
        const sigW = 60;
        const sigH = 25;
        doc.setDrawColor(...BORDER_COLOR);
        doc.rect(pw - margin - sigW, y, sigW, sigH);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7);
        doc.setTextColor(80, 80, 80);
        doc.text('AUTHORIZED SIGNATORY', pw - margin - sigW / 2, y + 4, { align: 'center' });
        doc.text(String(`For, ${data.exporterCompany || ''}`), pw - margin - sigW / 2, y + 20, { align: 'center' });

        doc.save(`Preshipment_Invoice_${invoice.invoice_no}.pdf`);
    } catch (error) {
        console.error('Error generating PDF:', error);
    }
}
