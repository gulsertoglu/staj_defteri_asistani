// ==============================================
// Export Functions (PDF, DOCX, TXT)
// ==============================================

// ==============================================
// Get formatted date string
// ==============================================
function getFormattedDate() {
    const now = new Date();
    return now.toLocaleDateString('tr-TR', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    }).replace(/\./g, '-');
}

// ==============================================
// Download as TXT
// ==============================================
function downloadAsTxt(content, filename) {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename || `staj_defteri_${getFormattedDate()}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

// ==============================================
// Download as PDF (using jsPDF)
// ==============================================
function downloadAsPdf(content, filename) {
    const { jsPDF } = window.jspdf;

    // Create PDF
    const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
    });

    // Add content
    doc.setFont('helvetica');
    doc.setFontSize(11);

    // Title
    doc.setFontSize(18);
    doc.setFont(undefined, 'bold');
    doc.text('STAJ DEFTERI', 105, 20, { align: 'center' });

    // Date
    doc.setFontSize(10);
    doc.setFont(undefined, 'normal');
    doc.text(`Tarih: ${getFormattedDate()}`, 105, 28, { align: 'center' });

    // Line
    doc.setLineWidth(0.5);
    doc.line(20, 32, 190, 32);

    // Content
    doc.setFontSize(11);
    const lines = doc.splitTextToSize(content, 170);
    doc.text(lines, 20, 42);

    // Footer
    doc.setFontSize(8);
    doc.setTextColor(128);
    doc.text('Staj Defteri Asistani ile olusturuldu', 105, 290, { align: 'center' });

    // Save
    doc.save(filename || `staj_defteri_${getFormattedDate()}.pdf`);
}

// ==============================================
// Download as DOCX (using docx.js)
// ==============================================
function downloadAsDocx(content, filename) {
    const { Document, Packer, Paragraph, TextRun, HeadingLevel } = window.docx;

    // Parse content into paragraphs
    const paragraphs = content.split('\n').map(line => {
        // Check if line starts with bullet or number
        const isListItem = line.trim().startsWith('-') ||
                          line.trim().startsWith('•') ||
                          /^\d+\./.test(line.trim());

        return new Paragraph({
            children: [
                new TextRun({
                    text: line,
                    font: 'Calibri',
                    size: 22 // 11pt
                })
            ],
            heading: isListItem ? undefined : undefined,
            bullet: isListItem ? { level: 0 } : undefined,
            spacing: {
                after: 120
            }
        });
    });

    // Create document
    const doc = new Document({
        sections: [{
            properties: {},
            children: [
                // Title
                new Paragraph({
                    children: [
                        new TextRun({
                            text: 'STAJ DEFTERI',
                            bold: true,
                            size: 36,
                            font: 'Calibri'
                        })
                    ],
                    heading: HeadingLevel.TITLE,
                    alignment: 'center',
                    spacing: { after: 200 }
                }),
                // Date
                new Paragraph({
                    children: [
                        new TextRun({
                            text: `Tarih: ${getFormattedDate()}`,
                            size: 22,
                            color: '666666',
                            font: 'Calibri'
                        })
                    ],
                    alignment: 'center',
                    spacing: { after: 400 }
                }),
                // Content paragraphs
                ...paragraphs
            ]
        }]
    });

    // Generate and download
    Packer.toBlob(doc).then(blob => {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename || `staj_defteri_${getFormattedDate()}.docx`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    });
}

// ==============================================
// Export Handler
// ==============================================
function handleExport(format, content) {
    if (!content || content.trim() === '') {
        showToast('İndirilecek içerik yok.', 'error');
        return;
    }

    try {
        switch (format) {
            case 'pdf':
                downloadAsPdf(content);
                showToast('PDF indirildi!', 'success');
                break;
            case 'docx':
                downloadAsDocx(content);
                showToast('Word belgesi indirildi!', 'success');
                break;
            case 'txt':
                downloadAsTxt(content);
                showToast('TXT dosyası indirildi!', 'success');
                break;
            default:
                console.error('Unknown format:', format);
        }
    } catch (error) {
        console.error('Export error:', error);
        showToast('İndirme sırasında hata oluştu.', 'error');
    }
}
