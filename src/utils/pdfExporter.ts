import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { MPI_CONFIG } from '../config/mpiConfig';
import { MPIState } from '../types/mpiTypes';
import { getAchievementLevel } from './stateStorage';

function sanitizeFilename(input: string): string {
  return (input || 'Siswa')
    .trim()
    .replace(/[^a-zA-Z0-9_\-\s]/g, '')
    .replace(/\s+/g, '_');
}

export function exportLKPDToPDF(
  state: MPIState,
  chartDataUrl?: string | null
): { success: boolean; filename: string; error?: string } {
  try {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });

    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 15;
    const contentWidth = pageWidth - margin * 2;
    let y = 16;

    const ensureSpace = (neededMm: number) => {
      if (y + neededMm > 276) {
        doc.addPage();
        y = 16;
      }
    };

    const addSectionHeading = (title: string) => {
      ensureSpace(14);
      doc.setFillColor(232, 243, 234);
      doc.roundedRect(margin, y, contentWidth, 8, 1.5, 1.5, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(20, 83, 45);
      doc.text(title, margin + 3, y + 5.5);
      y += 11;
    };

    const addLabelAndAnswer = (label: string, answer: string) => {
      const cleanAnswer = answer && answer.trim() ? answer.trim() : '(Belum diisi)';
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(30, 41, 59);
      const labelLines = doc.splitTextToSize(label, contentWidth);
      ensureSpace(labelLines.length * 4.5 + 8);
      doc.text(labelLines, margin, y);
      y += labelLines.length * 4.5 + 1;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(51, 65, 85);
      const answerLines = doc.splitTextToSize(cleanAnswer, contentWidth - 4);
      ensureSpace(answerLines.length * 4.6 + 4);
      doc.text(answerLines, margin + 3, y);
      y += answerLines.length * 4.6 + 4;
    };

    // Header Dokumen
    doc.setFillColor(22, 101, 52);
    doc.rect(0, 0, pageWidth, 28, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(15);
    doc.setTextColor(255, 255, 255);
    doc.text('LEMBAR KERJA PESERTA DIDIK (LKPD) DIGITAL', margin, 11);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text(
      `${MPI_CONFIG.identitas.sekolah} | ${MPI_CONFIG.identitas.mapel} ${MPI_CONFIG.identitas.jenjang} | Topik: ${MPI_CONFIG.identitas.topik}`,
      margin,
      18
    );
    doc.setFontSize(8.5);
    doc.text(`Petualangan Lab Maya Bersama ${MPI_CONFIG.identitas.maskot} · Konteks ${MPI_CONFIG.identitas.konteks}`, margin, 24);
    y = 35;

    // Identitas Siswa
    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      theme: 'grid',
      styles: { fontSize: 9.5, cellPadding: 2.5, textColor: [30, 41, 59] },
      headStyles: { fillColor: [21, 128, 61], textColor: 255, fontStyle: 'bold' },
      head: [['Identitas Peserta Didik', 'Keterangan']],
      body: [
        ['Nama Lengkap', state.student.name || '-'],
        ['Kelas / Nomor Absen', `${state.student.className || '-'} / Absen ${state.student.absentNumber || '-'}`],
        ['Tanggal Pengerjaan & Cetak', state.student.date || '-'],
        ['Tujuan Pembelajaran', MPI_CONFIG.tujuanPembelajaran.join(' | ')],
      ],
    });

    y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8;

    // Misi 1
    addSectionHeading('Misi 1 — Identifikasi Masalah & Dugaan Awal');
    addLabelAndAnswer('Pertanyaan Penyelidikan Siswa:', state.stage1.studentQuestion);
    addLabelAndAnswer('Dugaan Awal tentang Jenis Bunyi Berdasarkan Frekuensi:', state.stage1.soundHypothesis);
    addLabelAndAnswer('Dugaan Awal tentang Perambatan Gelombang di Medium:', state.stage1.mediumHypothesis);

    // Misi 2
    addSectionHeading('Misi 2 — Pemahaman Konsep Gelombang & Jenis Bunyi');
    addLabelAndAnswer(
      'Status Penguasaan Konsep:',
      state.stage2.quizPassed
        ? 'Lulus verifikasi konsep besaran gelombang & jenis bunyi (infrasonik, audiosonik, ultrasonik).'
        : 'Sudah mengerjakan eksplorasi konsep gelombang.'
    );

    // Misi 3
    addSectionHeading('Misi 3 — Data Lab Maya Gelombang (Data Simulasi)');
    addLabelAndAnswer('Variabel Bebas:', state.stage3.independentVar);
    addLabelAndAnswer('Variabel Terikat:', state.stage3.dependentVar);
    addLabelAndAnswer('Variabel Kontrol:', state.stage3.controlVar);
    addLabelAndAnswer('Catatan Pengamatan Lab Maya:', state.stage3.observationNotes);

    ensureSpace(22);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(20, 83, 45);
    doc.text('Tabel Data Simulasi Gelombang & Frekuensi Bunyi (Bukan Data Pengukuran Lapangan)', margin, y);
    y += 3;

    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      theme: 'striped',
      styles: { fontSize: 8.5, cellPadding: 2 },
      headStyles: { fillColor: [2, 132, 199], textColor: 255 },
      head: [['No', 'Frekuensi (Hz)', 'Amplitudo (cm)', 'Medium (v)', 'Panjang Gelombang λ', 'Periode T', 'Klasifikasi Bunyi']],
      body:
        state.stage3.waveTrials.length > 0
          ? state.stage3.waveTrials.map((t, idx) => [
              String(idx + 1),
              `${t.frequencyHz.toLocaleString('id-ID')} Hz`,
              `${t.amplitudeCm} cm`,
              `${t.mediumLabel} (${t.speedMs} m/s)`,
              t.wavelengthM !== null ? `${t.wavelengthM.toFixed(4)} m` : 'Tak merambat',
              t.periodS !== null ? `${t.periodS.toExponential(2)} s` : '-',
              t.zoneLabel,
            ])
          : [['-', 'Belum ada data simulasi gelombang yang direkam', '-', '-', '-', '-', '-']],
    });
    y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8;

    // Misi 4 + Grafik Canvas
    addSectionHeading('Misi 4 — Olah Data & Grafik (Data Simulasi)');
    if (chartDataUrl) {
      ensureSpace(64);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(30, 41, 59);
      doc.text('Grafik Hubungan Frekuensi (Hz) vs Panjang Gelombang (m) — Data Simulasi:', margin, y);
      y += 3;
      doc.addImage(chartDataUrl, 'PNG', margin, y, contentWidth, 54);
      y += 58;
    }
    addLabelAndAnswer('Cek Hitungan Periode (T = 1/f untuk f = 500 Hz):', state.stage4.calculatedPeriodAnswer);
    addLabelAndAnswer('Cek Hitungan Cepat Rambat (v = λ × f untuk λ = 2 m, f = 170 Hz):', state.stage4.calculatedSpeedAnswer);
    addLabelAndAnswer('Interpretasi Pola Grafik Gelombang:', state.stage4.patternInterpretation);
    addLabelAndAnswer('Analisis Pengaruh Medium Perambatan:', state.stage4.mediumAnalysis);

    // Misi 5
    addSectionHeading('Misi 5 — Rancang Solusi Pos Pemantau Gelombang Desa Sumberjambe');
    addLabelAndAnswer(
      'Pilihan Perangkat Gelombang:',
      `Infrasonik: ${state.stage5.infraSensorChoice || '-'} | Ultrasonik: ${state.stage5.ultraSensorChoice || '-'} | Peringatan Audiosonik: ${state.stage5.audioAlertChoice || '-'}`
    );
    addLabelAndAnswer(
      'Urutan Alur Kerja Sistem Pemantau:',
      state.stage5.systemSequence
        .map((id, i) => {
          const found = MPI_CONFIG.misi5Rekayasa.urutanBenarSistem.find((x) => x.id === id);
          return `${i + 1}. ${found ? found.label.replace(/^\d+\.\s*/, '') : id}`;
        })
        .join(' -> ')
    );
    addLabelAndAnswer('Alasan Ilmiah Rancangan:', state.stage5.designReason);
    addLabelAndAnswer('Prediksi Hasil Uji Lapangan:', state.stage5.designPrediction);

    // Misi 6
    addSectionHeading('Misi 6 — Kesimpulan & Refleksi Diri');
    addLabelAndAnswer('Status Dugaan Awal (Hipotesis):', state.stage6.hypothesisStatus || '-');
    addLabelAndAnswer('Kesimpulan Akhir:', state.stage6.finalConclusion);
    addLabelAndAnswer('Penerapan di Kehidupan Sehari-hari:', state.stage6.dailyLifeExample);
    addLabelAndAnswer('Skala Kepercayaan Diri & Catatan Refleksi:', `Skala ${state.stage6.selfConfidence}/4 — ${state.stage6.reflectionNote}`);

    // Misi 7 & 8
    addSectionHeading('Misi 7 & 8 — Evaluasi, Skor, & Lencana');
    const levelInfo = getAchievementLevel(state.points);
    const badgeLabels = state.earnedBadges
      .map((id) => MPI_CONFIG.tahapList.find((t) => String(t.id) === id)?.badge || id)
      .join(', ');
    addLabelAndAnswer('Skor Evaluasi Akhir:', `${state.stage7.score} / 100`);
    addLabelAndAnswer('Total Poin Petualangan & Level:', `${state.points} Poin — ${levelInfo.title}`);
    addLabelAndAnswer('Lencana yang Diraih:', badgeLabels || 'Belum ada lencana');

    const filename = `LKPD_${sanitizeFilename(MPI_CONFIG.identitas.topikSingkat)}_${sanitizeFilename(
      state.student.name
    )}.pdf`;
    doc.save(filename);
    return { success: true, filename };
  } catch (err) {
    return {
      success: false,
      filename: '',
      error: err instanceof Error ? err.message : 'Gagal membuat file PDF.',
    };
  }
}
