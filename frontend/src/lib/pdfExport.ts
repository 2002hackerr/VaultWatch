import jsPDF from 'jspdf';
import 'jspdf-autotable';

// Extend jsPDF type to include autoTable
interface jsPDFWithPlugin extends jsPDF {
  autoTable: (options: any) => jsPDFWithPlugin;
  lastAutoTable: { finalY: number };
}

export const generateCompliancePDF = (
  companyName: string = "FinPay India Pvt Ltd",
  riskScore: number = 67,
  complianceData: any[]
) => {
  const doc = new jsPDF() as jsPDFWithPlugin;
  
  // 1. VaultWatch Header (Brand Colors: #0f172a / #2563eb)
  doc.setFillColor(15, 23, 42); // Slate 900
  doc.rect(0, 0, 210, 30, 'F');
  
  // Fake Logo Icon (Blue Shield)
  doc.setFillColor(37, 99, 235); // Blue 600
  doc.rect(14, 8, 14, 14, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(10);
  doc.text("VW", 16, 17.5);

  // VaultWatch Title
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont("helvetica", "bold");
  doc.text("VaultWatch", 35, 19);

  // Subtitle
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text("DPDP Act 2023 Compliance Audit Report", 130, 19);

  // 2. Report Metadata
  doc.setTextColor(50, 50, 50);
  doc.setFontSize(11);
  doc.text(`Organization: ${companyName}`, 14, 45);
  doc.text(`Audit Date: ${new Date().toLocaleDateString('en-IN')}`, 14, 52);
  doc.text(`Auditor: Automated Telemetry Engine`, 14, 59);

  // 3. Executive Summary (Risk Score)
  doc.setFillColor(248, 250, 252); // Slate 50
  doc.setDrawColor(226, 232, 240); // Slate 200
  doc.roundedRect(130, 38, 65, 28, 3, 3, 'FD');
  
  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139); // Slate 500
  doc.text("Current Risk Score", 135, 46);
  
  // Score Number
  doc.setFontSize(24);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(15, 23, 42);
  doc.text(`${riskScore}`, 135, 58);
  doc.setFontSize(12);
  doc.setTextColor(100, 116, 139);
  doc.text("/ 100", 152, 58);

  // Status Band
  let statusText = "Moderate Risk";
  let statusColor = [234, 179, 8]; // Yellow
  if (riskScore >= 71) {
    statusText = "Compliant";
    statusColor = [16, 185, 129]; // Emerald
  } else if (riskScore <= 30) {
    statusText = "Critical Risk";
    statusColor = [239, 68, 68]; // Red
  }
  
  doc.setFontSize(9);
  doc.setTextColor(statusColor[0], statusColor[1], statusColor[2]);
  doc.text(statusText, 170, 58);

  // 4. Data Table
  const tableData = complianceData.map(item => [
    item.clause,
    item.requirement,
    item.status,
    item.check
  ]);

  doc.autoTable({
    startY: 75,
    head: [['Statutory Clause', 'Requirement', 'Status', 'Telemetry Verification']],
    body: tableData,
    theme: 'grid',
    headStyles: {
      fillColor: [15, 23, 42],
      textColor: 255,
      fontSize: 10,
      fontStyle: 'bold'
    },
    bodyStyles: {
      fontSize: 9,
      textColor: 50
    },
    columnStyles: {
      0: { cellWidth: 35, fontStyle: 'bold' },
      1: { cellWidth: 50 },
      2: { cellWidth: 25, fontStyle: 'bold', halign: 'center' },
      3: { cellWidth: 'auto' }
    },
    willDrawCell: function (data: any) {
      // Color-code the Status column
      if (data.section === 'body' && data.column.index === 2) {
        if (data.cell.raw === 'PASS') {
          doc.setTextColor(16, 185, 129); // Emerald
        } else if (data.cell.raw === 'WARNING') {
          doc.setTextColor(234, 179, 8); // Yellow
        } else if (data.cell.raw === 'FAIL') {
          doc.setTextColor(239, 68, 68); // Red
        }
      }
    },
    margin: { top: 10, left: 14, right: 14 }
  });

  // 5. Footer
  const pageCount = (doc.internal as any).getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text(
      `VaultWatch DPDP Compliance Engine • Page ${i} of ${pageCount}`,
      doc.internal.pageSize.width / 2,
      doc.internal.pageSize.height - 10,
      { align: 'center' }
    );
  }

  // Download
  doc.save(`VaultWatch_Audit_${companyName.replace(/\s+/g, '_')}.pdf`);
};
