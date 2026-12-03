import jsPDF from 'jspdf';
import { Guest } from '../types';

const PORTRAIT_SRC = '/assets/aistudio/WhatsApp_Image_2026-12-03_at_12.22.08_PM_9ec7ba23.jpeg';

function drawRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): number {
  const words = text.split(/\s+/);
  let line = '';
  let currentY = y;

  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && line) {
      ctx.fillText(line, x, currentY);
      line = words[i];
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, currentY);
    currentY += lineHeight;
  }
  return currentY;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

export async function renderInvitationToCanvas(
  guest: Guest,
  qrCanvas: HTMLCanvasElement | null
): Promise<HTMLCanvasElement> {
  const width = 1600;
  const height = 1120;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize canvas 2D context');
  }

  // 1. Rich Royal Navy & Velvet Background
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  bgGrad.addColorStop(0, '#040d1e');
  bgGrad.addColorStop(0.5, '#07162c');
  bgGrad.addColorStop(1, '#040b17');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Subtle baroque damask center glow
  const centerGlow = ctx.createRadialGradient(width / 2, height / 2, 50, width / 2, height / 2, 700);
  centerGlow.addColorStop(0, 'rgba(212, 175, 55, 0.12)');
  centerGlow.addColorStop(1, 'rgba(212, 175, 55, 0)');
  ctx.fillStyle = centerGlow;
  ctx.fillRect(0, 0, width, height);

  // 2. Ornate Baroque Gold Border Frames
  // Outer thick frame
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 6;
  drawRoundRect(ctx, 24, 24, width - 48, height - 48, 20);
  ctx.stroke();

  // Inner fine gold frame
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.6)';
  ctx.lineWidth = 2;
  drawRoundRect(ctx, 36, 36, width - 72, height - 72, 14);
  ctx.stroke();

  // Ornate Corner Accents
  const cornerSize = 55;
  ctx.strokeStyle = '#f3d37a';
  ctx.lineWidth = 4;
  
  // Top-Left
  ctx.beginPath();
  ctx.moveTo(36, 36 + cornerSize);
  ctx.lineTo(36, 36);
  ctx.lineTo(36 + cornerSize, 36);
  ctx.stroke();

  // Top-Right
  ctx.beginPath();
  ctx.moveTo(width - 36 - cornerSize, 36);
  ctx.lineTo(width - 36, 36);
  ctx.lineTo(width - 36, 36 + cornerSize);
  ctx.stroke();

  // Bottom-Left
  ctx.beginPath();
  ctx.moveTo(36, height - 36 - cornerSize);
  ctx.lineTo(36, height - 36);
  ctx.lineTo(36 + cornerSize, height - 36);
  ctx.stroke();

  // Bottom-Right
  ctx.beginPath();
  ctx.moveTo(width - 36 - cornerSize, height - 36);
  ctx.lineTo(width - 36, height - 36);
  ctx.lineTo(width - 36, height - 36 - cornerSize);
  ctx.stroke();

  // 3. Royal Header
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f3d37a';
  ctx.font = '600 20px system-ui, -apple-system, sans-serif';
  ctx.fillText('WITH HEARTS FULL OF THANKSGIVING TO ALMIGHTY GOD', width / 2, 78);

  ctx.fillStyle = '#fbf8f1';
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillText('The Children & Family cordially invite you to the', width / 2, 114);

  // Main 80th Birthday Title
  ctx.fillStyle = '#f3d37a';
  ctx.font = 'bold 54px Georgia, "Times New Roman", serif';
  ctx.fillText('80th Birthday Celebration', width / 2, 178);

  // Gold decorative flourish line
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 220, 195);
  ctx.lineTo(width / 2 + 220, 195);
  ctx.stroke();

  ctx.fillStyle = '#d1d5db';
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillText('in honor of our beloved matriarch', width / 2, 230);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 64px Georgia, "Times New Roman", serif';
  ctx.fillText('MUM E. O. DADA', width / 2, 296);

  ctx.fillStyle = '#f3d37a';
  ctx.font = '600 18px system-ui, -apple-system, sans-serif';
  ctx.fillText('A LIFE OF GRACE, WISDOM AND ENDURING IMPACT', width / 2, 332);

  // 4. Main Body: Left Portrait, Right Event Details
  const portraitX = 100;
  const portraitY = 370;
  const portraitW = 340;
  const portraitH = 430;

  // Gold Portrait Frame
  ctx.fillStyle = '#0a1d40';
  ctx.shadowColor = 'rgba(212, 175, 55, 0.4)';
  ctx.shadowBlur = 20;
  drawRoundRect(ctx, portraitX - 6, portraitY - 6, portraitW + 12, portraitH + 12, 18);
  ctx.fill();
  ctx.shadowBlur = 0;

  try {
    const portrait = await loadImage(PORTRAIT_SRC);
    ctx.save();
    drawRoundRect(ctx, portraitX, portraitY, portraitW, portraitH, 12);
    ctx.clip();

    const imgAspect = portrait.width / portrait.height;
    const boxAspect = portraitW / portraitH;
    let sx = 0;
    let sy = 0;
    let sw = portrait.width;
    let sh = portrait.height;

    if (imgAspect > boxAspect) {
      sw = portrait.height * boxAspect;
      sx = (portrait.width - sw) / 2;
    } else {
      sh = portrait.width / boxAspect;
      sy = 0; // object-top
    }
    ctx.drawImage(portrait, sx, sy, sw, sh, portraitX, portraitY, portraitW, portraitH);
    ctx.restore();
  } catch {
    ctx.fillStyle = '#0c2147';
    drawRoundRect(ctx, portraitX, portraitY, portraitW, portraitH, 12);
    ctx.fill();
  }

  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 3;
  drawRoundRect(ctx, portraitX, portraitY, portraitW, portraitH, 12);
  ctx.stroke();

  // Right Side: Event Details Box
  const infoX = 490;
  const infoY = 370;
  const infoW = 1010;
  const infoH = 430;

  ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
  drawRoundRect(ctx, infoX, infoY, infoW, infoH, 16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.3)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.textAlign = 'left';

  // Date & Time
  ctx.fillStyle = '#f3d37a';
  ctx.font = 'bold 16px system-ui, -apple-system, sans-serif';
  ctx.fillText('DATE & TIME', infoX + 45, infoY + 55);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 28px Georgia, serif';
  ctx.fillText('Saturday, 26th December, 2026 · 12:00 Noon Prompt', infoX + 45, infoY + 92);

  // Venue
  ctx.fillStyle = '#f3d37a';
  ctx.font = 'bold 16px system-ui, -apple-system, sans-serif';
  ctx.fillText('VENUE', infoX + 45, infoY + 155);
  ctx.fillStyle = '#fbf8f1';
  ctx.font = '500 22px system-ui, -apple-system, sans-serif';
  drawWrappedText(
    ctx,
    'NUT Events Hall, Adjacent to Oluyole Police Station, Off Town Planning, Ring Road, Ibadan',
    infoX + 45,
    infoY + 190,
    infoW - 90,
    30
  );

  // Dress Code
  ctx.fillStyle = '#f3d37a';
  ctx.font = 'bold 16px system-ui, -apple-system, sans-serif';
  ctx.fillText('DRESS CODE', infoX + 45, infoY + 280);
  ctx.fillStyle = '#ffffff';
  ctx.font = '600 22px system-ui, -apple-system, sans-serif';
  drawWrappedText(
    ctx,
    'White attire with any shade of blue as headgear (gele) or cap.',
    infoX + 45,
    infoY + 315,
    infoW - 90,
    30
  );

  // Divider Line
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(100, 835);
  ctx.lineTo(width - 100, 835);
  ctx.stroke();

  // 5. Bottom Section: Guest Pass & QR Code
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f3d37a';
  ctx.font = 'bold 16px system-ui, -apple-system, sans-serif';
  ctx.fillText('OFFICIAL ADMISSION PASS', 100, 872);

  ctx.fillStyle = '#9ca3af';
  ctx.font = '400 16px system-ui, -apple-system, sans-serif';
  ctx.fillText('Registered Guest:', 100, 902);

  ctx.fillStyle = '#fbf8f1';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText(guest.full_name, 100, 946);

  // Invitation Code Badge
  ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
  drawRoundRect(ctx, 100, 968, 270, 52, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.6)';
  ctx.stroke();
  ctx.fillStyle = '#f3d37a';
  ctx.font = 'bold 26px "Courier New", Courier, monospace';
  ctx.fillText(guest.invitation_code, 122, 1003);

  // Valid for 1 Person Only
  ctx.fillStyle = 'rgba(212, 175, 55, 0.15)';
  drawRoundRect(ctx, 390, 968, 270, 52, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.4)';
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '600 18px system-ui, -apple-system, sans-serif';
  ctx.fillText('Valid for 1 Person Only', 418, 1001);

  // RSVP info
  ctx.fillStyle = '#9ca3af';
  ctx.font = '500 16px system-ui, -apple-system, sans-serif';
  ctx.fillText('RSVP: 08038008700, 08038186010', 690, 1001);

  // QR Code Box
  const qrBoxX = 1300, qrBoxY = 860, qrBoxW = 200, qrBoxH = 180;
  ctx.fillStyle = '#ffffff';
  drawRoundRect(ctx, qrBoxX, qrBoxY, qrBoxW, qrBoxH, 14);
  ctx.fill();
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 2;
  ctx.stroke();

  if (qrCanvas) {
    ctx.drawImage(qrCanvas, qrBoxX + 35, qrBoxY + 12, 130, 130);
  }
  ctx.fillStyle = '#1c1917';
  ctx.textAlign = 'center';
  ctx.font = 'bold 12px "Courier New", Courier, monospace';
  ctx.fillText('SCAN FOR ENTRY', qrBoxX + qrBoxW / 2, qrBoxY + 162);

  return canvas;
}

export async function downloadInvitationImage(
  guest: Guest,
  qrCanvas: HTMLCanvasElement | null,
  format: 'png' | 'jpeg' = 'png'
) {
  const canvas = await renderInvitationToCanvas(guest, qrCanvas);
  const mimeType = format === 'jpeg' ? 'image/jpeg' : 'image/png';
  const ext = format === 'jpeg' ? 'jpg' : 'png';

  await new Promise<void>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Failed to create image file.'));
          return;
        }
        triggerBlobDownload(blob, `Mum_Dada_80th_Invitation_${guest.invitation_code}.${ext}`);
        resolve();
      },
      mimeType,
      0.95
    );
  });
}

export async function downloadInvitationPDF(
  guest: Guest,
  qrCanvas: HTMLCanvasElement | null
) {
  const canvas = await renderInvitationToCanvas(guest, qrCanvas);
  const imgData = canvas.toDataURL('image/jpeg', 0.95);

  const pdf = new jsPDF({
    orientation: 'landscape',
    unit: 'px',
    format: [canvas.width / 2, canvas.height / 2],
  });

  pdf.addImage(imgData, 'JPEG', 0, 0, canvas.width / 2, canvas.height / 2);
  const pdfBlob = pdf.output('blob');
  triggerBlobDownload(pdfBlob, `Mum_Dada_80th_Invitation_${guest.invitation_code}.pdf`);
}
