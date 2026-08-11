import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { InterviewSession } from '../types';

/**
 * Generates and downloads a structured, beautifully formatted PDF performance report.
 */
export function generateInterviewPdfReport(session: InterviewSession, userName?: string): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  let y = 14;

  const summary = session.summary;

  // Header Banner (#4A5D4E Dark Forest Green)
  doc.setFillColor(74, 93, 78);
  doc.rect(0, 0, pageWidth, 26, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('AI INTERVIEW PERFORMANCE REPORT', margin, 13);

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.text(`Generated: ${new Date().toLocaleDateString()} | ID: ${session.id}`, margin, 20);

  y = 32;

  // Candidate & Interview Metadata
  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    theme: 'grid',
    headStyles: { fillColor: [240, 242, 239], textColor: [45, 45, 45], fontStyle: 'bold', fontSize: 9 },
    bodyStyles: { textColor: [45, 45, 45], fontSize: 8.5 },
    head: [['Candidate / Role', 'Interview Mode', 'Questions', 'Duration / Date']],
    body: [
      [
        `${userName || 'Candidate'}\n${session.config.role} (${session.config.experienceLevel})`,
        `${session.config.mode === 'targeted' ? 'Job-Targeted' : session.config.mode === 'weak_areas' ? 'Weak Areas Practice' : 'Standard Technical'}\nType: ${session.config.interviewType}`,
        `${session.questions.length} total questions`,
        `${summary?.totalDurationMinutes || 10} minutes\n${new Date(session.startTime).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}`,
      ],
    ],
  });

  y = (doc as any).lastAutoTable.finalY + 8;

  // Score Overview Metrics Table
  const evaluatedQs = session.questions.filter((q) => q.evaluation);
  const totalEvaluated = evaluatedQs.length;

  const overallPct = summary?.overallScore ?? session.totalScore ?? 0;
  const techScore = summary?.technicalScorePercentage ?? (totalEvaluated > 0
    ? Math.round((evaluatedQs.reduce((acc, q) => acc + (q.evaluation?.technical_depth || 0), 0) / (totalEvaluated * 3)) * 100)
    : 0);

  const clarityScore = summary?.clarityScorePercentage ?? (totalEvaluated > 0
    ? Math.round((evaluatedQs.reduce((acc, q) => acc + (q.evaluation?.clarity || 0), 0) / (totalEvaluated * 3)) * 100)
    : 0);

  const relevanceScore = summary?.relevanceScorePercentage ?? (totalEvaluated > 0
    ? Math.round((evaluatedQs.reduce((acc, q) => acc + (q.evaluation?.relevance || 0), 0) / (totalEvaluated * 3)) * 100)
    : 0);

  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(26, 26, 26);
  doc.text('Performance Score Summary', margin, y);
  y += 4;

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    theme: 'plain',
    styles: { halign: 'center', cellPadding: 4 },
    headStyles: { fillColor: [74, 93, 78], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 9 },
    bodyStyles: { fillColor: [248, 249, 248], textColor: [26, 26, 26], fontSize: 13, fontStyle: 'bold' },
    head: [['OVERALL SCORE', 'TECHNICAL DEPTH', 'CLARITY & STRUCTURE', 'RELEVANCE']],
    body: [[`${overallPct}%`, `${techScore}%`, `${clarityScore}%`, `${relevanceScore}%`]],
  });

  y = (doc as any).lastAutoTable.finalY + 8;

  // Strengths vs Improvements
  if (summary && (summary.strongestAreas.length > 0 || summary.areasToImprove.length > 0)) {
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(26, 26, 26);
    doc.text('Key Strengths & Growth Areas', margin, y);
    y += 4;

    const maxRows = Math.max(summary.strongestAreas.length, summary.areasToImprove.length);
    const bodyRows = [];

    for (let i = 0; i < maxRows; i++) {
      bodyRows.push([
        summary.strongestAreas[i] ? `• ${summary.strongestAreas[i]}` : '',
        summary.areasToImprove[i] ? `• ${summary.areasToImprove[i]}` : '',
      ]);
    }

    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      theme: 'striped',
      headStyles: { fillColor: [240, 242, 239], textColor: [45, 45, 45], fontStyle: 'bold', fontSize: 9 },
      bodyStyles: { textColor: [45, 45, 45], fontSize: 8 },
      head: [['Strongest Technical Capabilities', 'Recommended Areas for Practice']],
      body: bodyRows,
    });

    y = (doc as any).lastAutoTable.finalY + 8;
  }

  // Recommended Topics
  if (summary && summary.recommendedTopics.length > 0) {
    if (y > pageHeight - 35) {
      doc.addPage();
      y = 16;
    }

    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(26, 26, 26);
    doc.text('Recommended Study Topics', margin, y);
    y += 4;

    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      theme: 'grid',
      bodyStyles: { textColor: [45, 45, 45], fontSize: 8 },
      body: summary.recommendedTopics.map((t) => [`Topic: ${t}`]),
    });

    y = (doc as any).lastAutoTable.finalY + 8;
  }

  // Detailed Question-by-Question Breakdown Table
  if (session.questions.length > 0) {
    if (y > pageHeight - 40) {
      doc.addPage();
      y = 16;
    }

    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(26, 26, 26);
    doc.text('Question-by-Question Breakdown', margin, y);
    y += 4;

    const qTableBody = session.questions.map((q, idx) => {
      const evalRes = q.evaluation;
      const scoreStr = evalRes ? `${evalRes.overall}/10` : 'N/A';
      const detailScores = evalRes
        ? `Depth: ${evalRes.technical_depth}/3\nClarity: ${evalRes.clarity}/3\nRel: ${evalRes.relevance}/3`
        : '';
      const feedbackStr = evalRes
        ? `${evalRes.feedback || ''}${evalRes.suggested_improvement ? `\n\nTip: ${evalRes.suggested_improvement}` : ''}`
        : 'No evaluation recorded';

      return [
        `#${idx + 1}${q.isFollowUp ? ' (Follow-Up)' : ''}`,
        `Q: ${q.questionText}\n\nTranscript: "${q.answerTranscript || '[No answer]'}"`,
        `${scoreStr}\n\n${detailScores}`,
        feedbackStr,
      ];
    });

    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      theme: 'grid',
      columnStyles: {
        0: { cellWidth: 16, fontStyle: 'bold', halign: 'center' },
        1: { cellWidth: 70 },
        2: { cellWidth: 26, halign: 'center', fontStyle: 'bold' },
        3: { cellWidth: 'auto' },
      },
      headStyles: { fillColor: [74, 93, 78], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 8.5 },
      bodyStyles: { textColor: [45, 45, 45], fontSize: 8 },
      head: [['#', 'Question & Response Transcript', 'Scores', 'AI Feedback & Improvement Tips']],
      body: qTableBody,
    });
  }

  // Footer on all pages
  const totalPages = (doc as any).internal.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(113, 113, 106);
    doc.text(
      `Page ${i} of ${totalPages} • AI Interview Coach Summary Report`,
      pageWidth / 2,
      pageHeight - 8,
      { align: 'center' }
    );
  }

  doc.save(`Interview_Report_${session.config.role.replace(/[^a-zA-Z0-9]/g, '_')}_${session.id}.pdf`);
}

