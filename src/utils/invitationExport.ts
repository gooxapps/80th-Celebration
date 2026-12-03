import jsPDF from 'jspdf';
import { Guest } from '../types';

const FLYER_BG_SRC = '/public/assets/aistudio/file_00000000df4c8210b60623d44cd6cbb9_878fdf4b.png';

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
  const flyerImg = await loadImage(FLYER_BG_SRC);
  
  const width = flyerImg.naturalWidth || 1400;
  const height = flyerImg.naturalHeight || 1500;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize canvas 2D context');
  }

  // Draw the original designer flyer background
  ctx.drawImage(flyerImg, 0, 0, width, height);

  // The designer flyer has an invitation code badge at the bottom right around:
  // x: ~60% to ~95%, y: ~82% to ~93%
  // Let's cover the sample code area ("DA2612-0001") with a matching gradient patch or overlay,
  // then render the guest's unique invitation code crisp and clear in gold.

  const badgeX = width * 0.58;
  const badgeY = height * 0.835;
  const badgeW = width * 0.38;
  const badgeH = height * 0.085;

  // Draw subtle gold patch to cover the sample code "DA2612-0001"
  ctx.save();
  const patchGrad = ctx.createLinearGradient(badgeX, badgeY, badgeX + badgeW, badgeY + badgeH);
  patchGrad.addColorStop(0, '#f5d77f');
  patchGrad.addColorStop(0.5, '#fceab0');
  patchGrad.addColorStop(1, '#e5be56');
  ctx.fillStyle = patchGrad;
  ctx.beginPath();
  ctx.roundRect(badgeX, badgeY, badgeW, badgeH, 12);
  ctx.fill();

  ctx.strokeStyle = '#b8860b';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Render Guest's Unique Code on the badge
  ctx.textAlign = 'center';
  ctx.fillStyle = '#07162c';
  ctx.font = 'bold 36px "Courier New", Courier, monospace';
  ctx.fillText(guest.invitation_code, badgeX + badgeW / 2, badgeY + badgeH * 0.52);

  ctx.font = 'bold 16px system-ui, -apple-system, sans-serif';
  ctx.fillText('Invitation Code:', badgeX + badgeW / 2, badgeY + badgeH * 0.22);

  ctx.font = '600 14px system-ui, -apple-system, sans-serif';
  ctx.fillText('Valid for 1 Person Only', badgeX + badgeW / 2, badgeY + badgeH * 0.82);
  ctx.restore();

  // Also render guest name badge and QR code on the top or side if desired, 
  // or place QR code neatly at bottom left so scanning works for check-in!
  if (qrCanvas) {
    const qrSize = 130;
    const qrX = width * 0.06;
    const qrY = height * 0.79;

    // White backing for QR
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(qrX, qrY, qrSize + 20, qrSize + 45, 12);
    ctx.fill();
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.drawImage(qrCanvas, qrX + 10, qrY + 8, qrSize, qrSize);

    ctx.fillStyle = '#07162c';
    ctx.textAlign = 'center';
    ctx.font = 'bold 12px "Courier New", Courier, monospace';
    ctx.fillText('SCAN FOR ENTRY', qrX + (qrSize + 20) / 2, qrY + qrSize + 28);
  }

  // Render Guest Name badge at top-left or top-center
  ctx.save();
  const nameBoxW = 420;
  const nameBoxH = 70;
  const nameBoxX = width * 0.06;
  const nameBoxY = height * 0.04;

  ctx.fillStyle = 'rgba(7, 22, 44, 0.85)';
  ctx.beginPath();
  ctx.roundRect(nameBoxX, nameBoxY, nameBoxW, nameBoxH, 14);
  ctx.fill();
  ctx.strokeStyle = '#f3d37a';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#f3d37a';
  ctx.font = 'bold 13px system-ui, -apple-system, sans-serif';
  ctx.fillText('REGISTERED GUEST:', nameBoxX + 18, nameBoxY + 24);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText(guest.full_name, nameBoxX + 18, nameBoxY + 52);
  ctx.restore();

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
    orientation: 'portrait',
    unit: 'px',
    format: [canvas.width / 2, canvas.height / 2],
  });

  pdf.addImage(imgData, 'JPEG', 0, 0, canvas.width / 2, canvas.height / 2);
  const pdfBlob = pdf.output('blob');
  triggerBlobDownload(pdfBlob, `Mum_Dada_80th_Invitation_${guest.invitation_code}.pdf`);
}
