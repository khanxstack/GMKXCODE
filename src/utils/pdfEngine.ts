import * as pdfjsLib from 'pdfjs-dist';
import {
  CAREER_INTERNSHIPS,
  CERTIFICATES,
  CertificateItem,
  PROJECTS,
} from '../data/portfolioData';

let workerConfigured = false;

export function ensurePdfWorker(): void {
  if (workerConfigured) return;
  try {
    pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
      'pdfjs-dist/build/pdf.worker.min.mjs',
      import.meta.url
    ).toString();
    workerConfigured = true;
  } catch {
    // Fallback handled gracefully by pdf.js if worker URL fails
  }
}

function escapePdfText(text: string): string {
  return text
    .replace(/[^\x20-\x7E]/g, (ch) => {
      if (ch === '–' || ch === '—') return '-';
      if (ch === '•') return '*';
      if (ch === '₹') return 'INR ';
      if (ch === '’' || ch === '‘') return "'";
      if (ch === '“' || ch === '”') return '"';
      return ' ';
    })
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function wrapText(text: string, maxChars: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxChars) {
      current += ` ${word}`;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function buildSinglePagePdf(contentStream: string, width = 612, height = 792): Uint8Array {
  const objects: string[] = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${width} ${height}] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n`,
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
    `6 0 obj\n<< /Length ${contentStream.length} >>\nstream\n${contentStream}\nendstream\nendobj\n`,
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }
  const xrefStart = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;

  return new TextEncoder().encode(pdf);
}

export function generateResumePdfBytes(): Uint8Array {
  const ops: string[] = [];
  const text = (
    x: number,
    y: number,
    str: string,
    size = 10,
    bold = false,
    rgb: [number, number, number] = [0.1, 0.12, 0.16]
  ) => {
    ops.push(
      `BT /${bold ? 'F2' : 'F1'} ${size} Tf ${rgb[0].toFixed(3)} ${rgb[1].toFixed(3)} ${rgb[2].toFixed(3)} rg 1 0 0 1 ${x} ${y} Tm (${escapePdfText(str)}) Tj ET`
    );
  };
  const line = (x1: number, y1: number, x2: number, y2: number, rgb: [number, number, number] = [0.78, 0.83, 0.87]) => {
    ops.push(`${rgb[0]} ${rgb[1]} ${rgb[2]} RG 0.75 w ${x1} ${y1} m ${x2} ${y2} l S`);
  };

  // Top Header Band
  ops.push('0.055 0.067 0.086 rg 0 705 612 87 re f');
  ops.push('0.298 0.843 0.965 rg 0 702 612 3 re f');
  text(42, 756, 'GHULAM MOHAMMED KHAN ASIM', 18, true, [0.95, 0.96, 0.98]);
  text(42, 738, 'Python Full Stack Developer  |  AI & ML Enthusiast  |  Cloud & Cybersecurity', 10.5, false, [0.298, 0.843, 0.965]);
  text(42, 720, 'gmkasim.official@gmail.com   |   github.com/khanxstack   |   linkedin.com/in/gmkasim   |   Hyderabad, India', 8.5, false, [0.74, 0.79, 0.82]);

  let y = 680;
  const sectionHeader = (title: string) => {
    text(42, y, title, 11, true, [0.02, 0.45, 0.56]);
    y -= 5;
    line(42, y, 570, y, [0.298, 0.843, 0.965]);
    y -= 14;
  };

  // Summary
  sectionHeader('PROFILE SUMMARY');
  const summaryLines = wrapText(
    'Information Technology undergraduate (B.E.) at Lords Institute of Engineering and Technology (Osmania University, Hyderabad) focused on Python Full Stack Development, Artificial Intelligence & Machine Learning, Cloud & Networking, and Cybersecurity.',
    92
  );
  for (const l of summaryLines) {
    text(42, y, l, 9.5, false);
    y -= 13;
  }
  y -= 8;

  // Education
  sectionHeader('EDUCATION');
  text(42, y, 'Bachelor of Engineering in Information Technology', 10, true);
  text(445, y, 'In Progress', 9, true, [0.15, 0.52, 0.25]);
  y -= 13;
  text(42, y, 'Lords Institute of Engineering and Technology (Osmania University, Hyderabad)', 9.5, false, [0.28, 0.32, 0.38]);
  y -= 13;
  text(42, y, '* Final-Year Project: Thyroid Disease Prediction Using Machine Learning (3rd Prize, IGNITED SPECTRUM-25 Expo)', 9, false);
  y -= 20;

  // Internships
  sectionHeader('EXPERIENCE & INTERNSHIPS');
  for (const intern of CAREER_INTERNSHIPS) {
    text(42, y, `${intern.role} - ${intern.organization}`, 9.8, true);
    text(405, y, `${intern.duration} | ${intern.status}`, 8.8, false, [0.28, 0.32, 0.38]);
    y -= 12;
    text(52, y, `Period: ${intern.period}  |  Mode: ${intern.mode}`, 8.8, false, [0.25, 0.28, 0.33]);
    y -= 15;
  }
  y -= 5;

  // Projects
  sectionHeader('FEATURED ENGINEERING PROJECTS');
  for (const proj of PROJECTS) {
    text(42, y, `${proj.title}  (${proj.subtitle})`, 9.8, true);
    y -= 12;
    const descLines = wrapText(proj.cardDesc, 92);
    for (const l of descLines) {
      text(52, y, l, 8.8, false, [0.25, 0.28, 0.33]);
      y -= 11.5;
    }
    y -= 5;
  }
  y -= 4;

  // Certifications
  sectionHeader(`VERIFIED CERTIFICATIONS (${CERTIFICATES.length} CREDENTIALS)`);
  const certHighlights = [
    'Microsoft Certified: Azure Fundamentals (Certiport, ID: uaqW-XMSn)  |  Azure Pipelines (32 Hours)',
    'Real-World AI with Claude Specialization (AWIT via Coursera, ID: Q76G6BMVDOFJ)',
    'IBM SkillsBuild: AI Fundamentals (Credly), ML & Deep Learning, NLP & Computer Vision, AI Ethics',
    'AWS Training & Certification: Cloud Practitioner Essentials & AWS Networking Basics',
    'Cybersecurity & Honors: Supraja Ethical Hacking Workshops (18h & Level-1), Smart MECS Hackathon, 3rd Prize Expo',
  ];
  for (const ch of certHighlights) {
    text(42, y, `* ${ch}`, 8.8, false);
    y -= 12;
  }
  y -= 6;

  // Skills
  sectionHeader('TECHNICAL SKILLS');
  const skillsLines = wrapText(
    'Languages & Web: Python, JavaScript, C, HTML5, CSS3, React, TypeScript, SQL, REST APIs.  AI & ML: Supervised Machine Learning, Deep Learning, NLP, Computer Vision, AI Automation.  Cloud & Security: Microsoft Azure, AWS, Computer Networking, CCNA Fundamentals, Ethical Hacking, Git & GitHub, VS Code.',
    94
  );
  for (const l of skillsLines) {
    text(42, y, l, 8.8, false);
    y -= 12;
  }

  return buildSinglePagePdf(ops.join('\n'));
}

export function generateCertificatePdfBytes(cert: CertificateItem): Uint8Array {
  const ops: string[] = [];
  const width = 792;
  const height = 612;

  const text = (
    x: number,
    y: number,
    str: string,
    size = 11,
    bold = false,
    rgb: [number, number, number] = [0.1, 0.12, 0.16]
  ) => {
    ops.push(
      `BT /${bold ? 'F2' : 'F1'} ${size} Tf ${rgb[0].toFixed(3)} ${rgb[1].toFixed(3)} ${rgb[2].toFixed(3)} rg 1 0 0 1 ${x} ${y} Tm (${escapePdfText(str)}) Tj ET`
    );
  };

  // Dark kinetic certificate frame with bright readable document inner sheet
  ops.push(`0.055 0.067 0.086 rg 0 0 ${width} ${height} re f`);
  ops.push('0.975 0.982 0.992 rg 28 28 736 556 re f');
  ops.push('0.298 0.843 0.965 RG 2 w 38 38 716 536 re S');
  ops.push('0.639 0.902 0.208 RG 1 w 46 46 700 520 re S');

  // Header band inside card
  ops.push('0.075 0.09 0.12 rg 46 480 700 86 re f');
  text(72, 534, 'VERIFIED CREDENTIAL RECORD  //  GMKXCODE', 10, true, [0.298, 0.843, 0.965]);
  text(72, 505, cert.type.toUpperCase(), 18, true, [0.96, 0.97, 0.99]);
  text(520, 508, cert.category.toUpperCase(), 10, true, [0.639, 0.902, 0.208]);

  text(72, 434, 'AWARDED TO', 10, true, [0.42, 0.48, 0.54]);
  text(72, 405, cert.recipient || 'Ghulam Mohammed Khan Asim', 22, true, [0.06, 0.08, 0.12]);

  ops.push('0.82 0.86 0.90 RG 0.8 w 72 390 m 720 390 l S');

  text(72, 360, 'CREDENTIAL / COURSE / ACHIEVEMENT', 9.5, true, [0.42, 0.48, 0.54]);
  const titleLines = wrapText(cert.title, 58);
  let y = 334;
  for (const l of titleLines) {
    text(72, y, l, 17, true, [0.03, 0.36, 0.46]);
    y -= 22;
  }

  y -= 8;
  text(72, y, `Issuing Organization: ${cert.issuer}`, 11.5, true, [0.15, 0.18, 0.23]);
  y -= 20;
  const summaryLines = wrapText(cert.summary, 84);
  for (const l of summaryLines) {
    text(72, y, l, 10.5, false, [0.26, 0.30, 0.36]);
    y -= 15;
  }

  // Footer metadata boxes
  ops.push('0.92 0.94 0.97 rg 72 86 648 72 re f');
  ops.push('0.80 0.85 0.90 RG 0.8 w 72 86 648 72 re S');

  text(92, 136, 'ISSUE DATE', 8.5, true, [0.42, 0.48, 0.54]);
  text(92, 114, cert.date || 'Date Listed on Record', 11, true, [0.08, 0.10, 0.14]);

  text(310, 136, 'CREDENTIAL ID', 8.5, true, [0.42, 0.48, 0.54]);
  text(310, 114, cert.credentialId || 'Verified Portfolio Entry', 10.5, true, [0.08, 0.10, 0.14]);

  text(555, 136, 'STATUS', 8.5, true, [0.42, 0.48, 0.54]);
  text(555, 114, 'VERIFIED RECORD', 10.5, true, [0.07, 0.48, 0.25]);

  if (cert.verificationUrl) {
    text(72, 62, `Verification URL: ${cert.verificationUrl}`, 9, false, [0.03, 0.40, 0.52]);
  } else {
    text(72, 62, 'Portfolio Record: Ghulam Mohammed Khan Asim (GMKXCODE)', 9, false, [0.42, 0.48, 0.54]);
  }

  return buildSinglePagePdf(ops.join('\n'), width, height);
}

export async function renderPdfBytesToCanvasList(
  bytes: Uint8Array,
  containerEl: HTMLElement,
  isCancelled: () => boolean
): Promise<void> {
  ensurePdfWorker();
  const loadingTask = pdfjsLib.getDocument({
    data: bytes.slice(),
    disableRange: true,
    disableStream: true,
    disableAutoFetch: true,
  });

  const pdf = await loadingTask.promise;
  if (isCancelled()) return;

  const dpr = Math.min(2, window.devicePixelRatio || 1.5);
  containerEl.innerHTML = '';

  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    if (isCancelled()) return;

    const viewport = page.getViewport({ scale: 1.35 * dpr });
    const canvas = document.createElement('canvas');
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    canvas.className = 'w-full max-w-[760px] h-auto rounded shadow-lg bg-white';
    canvas.setAttribute('aria-label', `PDF page ${pageNum} of ${pdf.numPages}`);

    const ctx = canvas.getContext('2d');
    if (ctx) {
      await page.render({ canvas, canvasContext: ctx, viewport }).promise;
    }
    if (isCancelled()) return;

    containerEl.appendChild(canvas);
  }
}
