import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export interface QuoteLineItem {
    category: string;
    description: string;
    hsCode: string;
    weight: string;
    quantity: string;
    rate: number | string;
    totalAmt: number;
}

export interface QuoteFormData {
    // Header
    quote_number: string;
    lead_id: string;
    status: string;
    valid_until: string;
    total_amount: number;

    // Exporter
    exporterName: string;
    exporterAddress: string;

    // Invoice Details
    invoiceDate: string;
    invoiceNumber: string;
    iecNumber: string;
    billOfLading: string;
    shippingBillNumber: string;
    portOfLoading: string;

    // Importer
    importerName: string;
    importerAddress: string;

    // Shipping Details
    portOfDischarge: string;
    finalDestination: string;
    modeOfShipment: string;
    paymentTerm: string;
    deliveryTerm: string;
    fclLcl: string;

    // Consignee
    consigneeName: string;
    consigneeAddress: string;

    // Additional fields
    currencyOfSale: string;
    totalPackages: string;
    totalGrossWeight: string;

    // Notify Party
    notifyPartyName: string;
    notifyPartyAddress: string;

    // Line Items
    lineItems: QuoteLineItem[];

    // Footer notes
    insurancePolicyNo: string;
    certificateOfOriginNo: string;
    transhipment: string;
    partialShipment: string;
    deliveryOnOriginPort: string;

    // Costs
    packagingCost: number | string;
    freightCost: number | string;
    otherTransportCosts: number | string;
    handlingClearance: number | string;
    insuranceCost: number | string;
    assists: number | string;
    dutiesAndTaxes: number | string;

    // Bank Details
    bankName: string;
    beneficiary: string;
    bankSwiftCode: string;
    bankAccountNo: string;

    // Company signature
    companyName: string;
}

const LABEL_STYLE = { font: 'helvetica', fontStyle: 'bold' as const, fontSize: 7, textColor: [80, 80, 80] as [number, number, number] };
const VALUE_STYLE = { font: 'helvetica', fontStyle: 'normal' as const, fontSize: 8, textColor: [30, 30, 30] as [number, number, number] };
const BORDER_COLOR: [number, number, number] = [180, 180, 180];

function drawCell(doc: jsPDF, x: number, y: number, w: number, h: number, label: string, value: any, labelWidth = 0) {
    const valStr = String(value ?? '');
    // Draw border
    doc.setDrawColor(...BORDER_COLOR);
    doc.setLineWidth(0.3);
    doc.rect(x, y, w, h);

    if (labelWidth > 0) {
        // label on left, value on right
        doc.setFont(LABEL_STYLE.font, LABEL_STYLE.fontStyle);
        doc.setFontSize(LABEL_STYLE.fontSize);
        doc.setTextColor(...LABEL_STYLE.textColor);
        doc.text(label, x + 2, y + h / 2 + 1, { baseline: 'middle' });

        doc.setFont(VALUE_STYLE.font, VALUE_STYLE.fontStyle);
        doc.setFontSize(VALUE_STYLE.fontSize);
        doc.setTextColor(...VALUE_STYLE.textColor);
        doc.text(valStr, x + labelWidth, y + h / 2 + 1, { baseline: 'middle' });
    } else {
        // Just label (section header)
        doc.setFont(LABEL_STYLE.font, LABEL_STYLE.fontStyle);
        doc.setFontSize(LABEL_STYLE.fontSize);
        doc.setTextColor(...LABEL_STYLE.textColor);
        doc.text(label, x + 2, y + 3);
        // Value below
        doc.setFont(VALUE_STYLE.font, VALUE_STYLE.fontStyle);
        doc.setFontSize(VALUE_STYLE.fontSize);
        doc.setTextColor(...VALUE_STYLE.textColor);
        const lines = doc.splitTextToSize(valStr, w - 4);
        doc.text(lines, x + 2, y + 7);
    }
}

export function generateQuotePDF(data: QuoteFormData): jsPDF {
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const pageW = doc.internal.pageSize.getWidth();
    const margin = 8;
    const contentW = pageW - margin * 2;
    const halfW = contentW / 2;
    let y = margin;

    // ─── TITLE ───
    doc.setFillColor(20, 60, 100);
    doc.rect(margin, y, contentW, 10, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(255, 255, 255);
    doc.text('COMMERCIAL INVOICE', pageW / 2, y + 7, { align: 'center' });
    y += 12;

    // ─── ROW 1: Exporter + Invoice Details ───
    const row1H = 32;
    // Left: Exporter
    drawCell(doc, margin, y, halfW, row1H, 'Exporter (Consignor)', data.exporterName + '\n' + data.exporterAddress);

    // Right: Invoice details stacked
    const detailH = row1H / 5;
    const rX = margin + halfW;
    const lw = 36;
    drawCell(doc, rX, y, halfW, detailH, 'Invoice Date', data.invoiceDate, lw);
    drawCell(doc, rX, y + detailH, halfW, detailH, 'Invoice Number', data.invoiceNumber, lw);
    drawCell(doc, rX, y + detailH * 2, halfW, detailH, 'IEC Number', data.iecNumber, lw);
    drawCell(doc, rX, y + detailH * 3, halfW, detailH, 'Bill of Lading', data.billOfLading, lw);
    drawCell(doc, rX, y + detailH * 4, halfW, detailH, 'Shipping Bill No.', data.shippingBillNumber, lw);
    y += row1H;

    // ─── ROW 2: Importer + Shipping Details ───
    const row2H = 38;
    // Left: Importer
    drawCell(doc, margin, y, halfW, row2H, 'Importer (Who makes payment)', data.importerName + '\n' + data.importerAddress);

    // Right: Shipping details
    const d2H = row2H / 6;
    drawCell(doc, rX, y, halfW, d2H, 'Port of Loading', data.portOfLoading, lw);
    drawCell(doc, rX, y + d2H, halfW, d2H, 'Port of Discharge', data.portOfDischarge, lw);
    drawCell(doc, rX, y + d2H * 2, halfW, d2H, 'Final Destination', data.finalDestination, lw);
    drawCell(doc, rX, y + d2H * 3, halfW, d2H, 'Mode of Shipment', data.modeOfShipment, lw);
    drawCell(doc, rX, y + d2H * 4, halfW, d2H, 'Payment Term', data.paymentTerm, lw);
    drawCell(doc, rX, y + d2H * 5, halfW, d2H, 'Delivery Term', data.deliveryTerm, lw);
    y += row2H;

    // ─── ROW 3: Consignee + More details ───
    const row3H = 20;
    drawCell(doc, margin, y, halfW, row3H, 'Consignee (Material Receiver), If Any', data.consigneeName + '\n' + data.consigneeAddress);

    const d3H = row3H / 3;
    drawCell(doc, rX, y, halfW, d3H, 'FCL / LCL', data.fclLcl, lw);
    drawCell(doc, rX, y + d3H, halfW, d3H, 'Currency of Sale', data.currencyOfSale, lw);
    drawCell(doc, rX, y + d3H * 2, halfW, d3H, 'Total Packages', data.totalPackages, lw);
    y += row3H;

    // ─── ROW 4: Notify Party + Weight ───
    const row4H = 18;
    drawCell(doc, margin, y, halfW, row4H, 'Notify Party, If Any', data.notifyPartyName + '\n' + data.notifyPartyAddress);

    const d4H = row4H;
    drawCell(doc, rX, y, halfW, d4H, 'Total Gross Weight', data.totalGrossWeight + ' KG', lw);
    y += row4H + 2;

    // ─── LINE ITEMS TABLE ───
    const itemsTotal = data.lineItems.reduce((sum, item) => sum + item.totalAmt, 0);

    autoTable(doc, {
        startY: y,
        margin: { left: margin, right: margin },
        head: [[
            { content: 'Category', styles: { halign: 'left' } },
            { content: 'Commodity Description\n(As per DGFT)', styles: { halign: 'left' } },
            { content: 'HS Code', styles: { halign: 'center' } },
            { content: 'Weight', styles: { halign: 'center' } },
            { content: 'Qty + UoM', styles: { halign: 'center' } },
            { content: 'Rate USD/Unit', styles: { halign: 'right' } },
            { content: 'Total Amt. USD', styles: { halign: 'right' } },
        ]],
        body: (data.lineItems || []).map((item) => [
            String(item.category || ''),
            String(item.description || ''),
            String(item.hsCode || ''),
            String(item.weight || ''),
            String(item.quantity || ''),
            String(Number(item.rate || 0).toFixed(2)),
            String(Number(item.totalAmt || 0).toFixed(2))
        ]),
        foot: [[
            { content: '', colSpan: 5 },
            { content: 'Sub-Total:', styles: { halign: 'right', fontStyle: 'bold' } },
            { content: itemsTotal.toFixed(2), styles: { halign: 'right', fontStyle: 'bold' } },
        ]],
        headStyles: {
            fillColor: [20, 60, 100],
            textColor: [255, 255, 255],
            fontSize: 7,
            fontStyle: 'bold',
            cellPadding: 2,
        },
        bodyStyles: {
            fontSize: 7,
            cellPadding: 2,
            textColor: [30, 30, 30],
        },
        footStyles: {
            fillColor: [240, 240, 240],
            textColor: [30, 30, 30],
            fontSize: 8,
        },
        theme: 'grid',
        styles: {
            lineColor: BORDER_COLOR,
            lineWidth: 0.3,
        },
    });

    y = (doc as any).lastAutoTable.finalY + 2;

    // ─── NOTES ROW ───
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.5);
    doc.setTextColor(80, 80, 80);
    const notes = [
        `(Country of manufacturing is INDIA)`,
        `(Insurance Policy No.: ${data.insurancePolicyNo || '_______'})`,
        `(Certificate of origin no.: ${data.certificateOfOriginNo || '_______'})`,
    ];
    notes.forEach(note => {
        doc.text(String(note), margin + 2, y + 3);
        y += 4;
    });

    // ─── COST BREAKDOWN + SHIPPING DETAILS ───
    y += 1;
    const costRowH = 6.5;
    const costLabelW = 40;

    // Left column: Shipping info
    drawCell(doc, margin, y, halfW, costRowH, 'Transhipment:', data.transhipment || 'N/A', costLabelW);
    drawCell(doc, rX, y, halfW, costRowH, 'Packaging Cost:', data.packagingCost ? Number(data.packagingCost).toFixed(2) : '0.00', costLabelW);
    y += costRowH;
    drawCell(doc, margin, y, halfW, costRowH, 'Partial Shipment:', data.partialShipment || 'N/A', costLabelW);
    drawCell(doc, rX, y, halfW, costRowH, 'Freight Cost:', data.freightCost ? Number(data.freightCost).toFixed(2) : '0.00', costLabelW);
    y += costRowH;
    drawCell(doc, margin, y, halfW, costRowH, 'Delivery on Origin Port:', data.deliveryOnOriginPort || 'N/A', costLabelW);
    drawCell(doc, rX, y, halfW, costRowH, 'Other Transport Costs:', data.otherTransportCosts ? Number(data.otherTransportCosts).toFixed(2) : '0.00', costLabelW);
    y += costRowH;

    // Bank details + more costs
    drawCell(doc, margin, y, halfW, costRowH, 'Bank Details:', data.bankName || '', costLabelW);
    drawCell(doc, rX, y, halfW, costRowH, 'Handling / Clearance:', data.handlingClearance ? Number(data.handlingClearance).toFixed(2) : '0.00', costLabelW);
    y += costRowH;
    drawCell(doc, margin, y, halfW, costRowH, '', '', costLabelW);
    drawCell(doc, rX, y, halfW, costRowH, 'Insurance Cost:', data.insuranceCost ? Number(data.insuranceCost).toFixed(2) : '0.00', costLabelW);
    y += costRowH;
    drawCell(doc, margin, y, halfW, costRowH, 'Beneficiary:', data.beneficiary || '', costLabelW);
    drawCell(doc, rX, y, halfW, costRowH, 'Assists:', data.assists ? Number(data.assists).toFixed(2) : '0.00', costLabelW);
    y += costRowH;
    drawCell(doc, margin, y, halfW, costRowH, 'Bank Swift Code:', data.bankSwiftCode || '', costLabelW);
    drawCell(doc, rX, y, halfW, costRowH, 'Duties and Taxes:', data.dutiesAndTaxes ? Number(data.dutiesAndTaxes).toFixed(2) : '0.00', costLabelW);
    y += costRowH;

    // Total Invoice Value
    const totalInvoice = itemsTotal + (Number(data.packagingCost) || 0) + (Number(data.freightCost) || 0)
        + (Number(data.otherTransportCosts) || 0) + (Number(data.handlingClearance) || 0)
        + (Number(data.insuranceCost) || 0) + (Number(data.assists) || 0) + (Number(data.dutiesAndTaxes) || 0);

    drawCell(doc, margin, y, halfW, costRowH, 'Bank A/C No.:', data.bankAccountNo || '', costLabelW);
    doc.setFillColor(20, 60, 100);
    doc.rect(rX, y, halfW, costRowH, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(255, 255, 255);
    doc.text(String('Total Invoice Value (USD):'), rX + 2, y + costRowH / 2 + 1, { baseline: 'middle' });
    doc.text(String(totalInvoice.toFixed(2)), rX + halfW - 3, y + costRowH / 2 + 1, { baseline: 'middle', align: 'right' });
    y += costRowH + 4;

    // ─── SIGNATURE ───
    doc.setDrawColor(...BORDER_COLOR);
    doc.rect(rX, y, halfW, 22);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(80, 80, 80);
    doc.text(String('AUTHORISED SIGNATURE AND STAMP'), rX + halfW / 2, y + 4, { align: 'center' });
    doc.setFontSize(7);
    doc.text(String(`For, ${data.companyName || 'ATLANTICO INTERNATIONAL'}`), rX + halfW / 2, y + 18, { align: 'center' });
    y += 26;

    // ─── IMPORTANT CLAUSES ───
    if (y + 40 > doc.internal.pageSize.getHeight()) {
        doc.addPage();
        y = margin;
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(20, 60, 100);
    doc.text('IMPORTANT CLAUSES:', margin, y);
    y += 4;

    const clauses = [
        '1. INVOICE VALID FOR 7 DAYS',
        '2. INVOICE VALID FOR MENTIONED PACKAGING ONLY',
        '3. ALL BANKING CHARGES OUT OF INDIA ARE IN ACCOUNT OF CONSIGNEE',
        '4. Order Acceptance & Cancellation: This Proforma Invoice shall constitute a binding commercial agreement once accepted by the buyer through Purchase Order or written confirmation.',
        '5. Payment & Default: Payments shall be made strictly as per the agreed terms. Delay or default in payment will attract interest.',
        '6. Delivery & Force Majeure: Delivery schedules are subject to availability and conditions beyond the seller\'s control.',
        '7. Governing Law & Jurisdiction: This invoice shall be governed by the laws of India.',
        '8. Inspection & Claims: Buyer must inspect goods immediately upon receipt. Claims must be notified within seven (7) days.',
        '9. Acceptance: By issuing a Purchase Order or making advance payment, the buyer confirms full acceptance of the above terms.',
    ];

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(5.5);
    doc.setTextColor(60, 60, 60);
    clauses.forEach(clause => {
        const lines = doc.splitTextToSize(clause, contentW);
        doc.text(lines, margin, y);
        y += lines.length * 3;
    });

    return doc;
}
