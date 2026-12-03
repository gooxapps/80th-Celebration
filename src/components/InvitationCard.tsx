import React, { useRef, useState } from 'react';
import { Guest } from '../types';
import { QRCodeCanvas } from 'qrcode.react';
import { Download, Printer, FileText, CheckCircle2, AlertTriangle } from 'lucide-react';
import confetti from 'canvas-confetti';
import { downloadInvitationImage, downloadInvitationPDF } from '../utils/invitationExport';

interface InvitationCardProps {
  guest: Guest;
  onClose?: () => void;
  showActions?: boolean;
}

export const InvitationCard: React.FC<InvitationCardProps> = ({ guest, showActions = true }) => {
  const qrWrapperRef = useRef<HTMLDivElement>(null);
  const [downloadingType, setDownloadingType] = useState<'png' | 'jpg' | 'pdf' | null>(null);
  const [downloadStatus, setDownloadStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const getQrCanvas = (): HTMLCanvasElement | null => {
    return qrWrapperRef.current?.querySelector('canvas') || null;
  };

  const handleDownloadImage = async (format: 'png' | 'jpeg') => {
    try {
      setDownloadStatus(null);
      setDownloadingType(format === 'jpeg' ? 'jpg' : 'png');
      await downloadInvitationImage(guest, getQrCanvas(), format);
      setDownloadStatus({
        type: 'success',
        text: `Invitation ${format === 'jpeg' ? 'JPG' : 'PNG'} downloaded successfully!`
      });
      confetti({ particleCount: 80, spread: 60, origin: { y: 0.6 } });
    } catch (err) {
      console.error('Error downloading image:', err);
      setDownloadStatus({
        type: 'error',
        text: 'Could not download image. Please try again.'
      });
    } finally {
      setDownloadingType(null);
    }
  };

  const handleDownloadPDF = async () => {
    try {
      setDownloadStatus(null);
      setDownloadingType('pdf');
      await downloadInvitationPDF(guest, getQrCanvas());
      setDownloadStatus({
        type: 'success',
        text: 'Invitation PDF downloaded successfully!'
      });
      confetti({ particleCount: 80, spread: 60, origin: { y: 0.6 } });
    } catch (err) {
      console.error('Error generating PDF:', err);
      setDownloadStatus({
        type: 'error',
        text: 'Could not generate PDF. Please try again.'
      });
    } finally {
      setDownloadingType(null);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="w-full flex flex-col items-center">
      {/* Old-School Nigerian Royal IV Preview Design */}
      <div 
        id="printable-invitation"
        className="relative w-full max-w-4xl bg-gradient-to-br from-[#040d1e] via-[#07162c] to-[#040b17] text-[#fbf8f1] rounded-2xl shadow-2xl overflow-hidden border-[6px] border-[#d4af37] p-6 sm:p-10"
        style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
      >
        {/* Inner Fine Gold Frame & Baroque Corners */}
        <div className="absolute inset-3 border border-[#d4af37]/60 pointer-events-none rounded-xl"></div>
        <div className="absolute top-4 left-4 w-16 h-16 border-t-2 border-l-2 border-[#f3d37a] pointer-events-none"></div>
        <div className="absolute top-4 right-4 w-16 h-16 border-t-2 border-r-2 border-[#f3d37a] pointer-events-none"></div>
        <div className="absolute bottom-4 left-4 w-16 h-16 border-b-2 border-l-2 border-[#f3d37a] pointer-events-none"></div>
        <div className="absolute bottom-4 right-4 w-16 h-16 border-b-2 border-r-2 border-[#f3d37a] pointer-events-none"></div>

        {/* Royal Header */}
        <div className="text-center mb-8 relative z-10">
          <p className="text-[#f3d37a] font-sans tracking-[0.2em] text-[11px] sm:text-xs uppercase mb-1 font-bold">
            With hearts full of thanksgiving to Almighty God
          </p>
          <p className="text-slate-300 font-editorial italic text-base sm:text-lg mb-2">
            The Children & Family cordially invite you to the
          </p>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-[#f3d37a] tracking-tight drop-shadow">
            80th Birthday Celebration
          </h2>
          <div className="w-48 h-0.5 bg-[#d4af37]/60 mx-auto my-3"></div>
          <p className="text-slate-300 font-editorial italic text-sm sm:text-base">
            in honor of our beloved matriarch
          </p>
          <h1 className="text-4xl sm:text-6xl font-black text-white uppercase tracking-wider mt-1 drop-shadow-md">
            Mum E. O. Dada
          </h1>
          <p className="text-xs sm:text-sm text-[#f3d37a] font-sans tracking-[0.2em] uppercase mt-2 font-semibold">
            A Life of Grace, Wisdom and Enduring Impact
          </p>
        </div>

        {/* Main Content Grid: Left Portrait, Right Event Details */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center my-6 relative z-10">
          
          {/* Left: Honoree Portrait */}
          <div className="md:col-span-5 flex flex-col items-center">
            <div className="relative w-48 sm:w-64 h-60 sm:h-80 rounded-xl overflow-hidden border-2 border-[#d4af37] shadow-2xl bg-[#0a1d40]">
              <img 
                src="/assets/aistudio/WhatsApp_Image_2026-12-03_at_12.22.08_PM_9ec7ba23.jpeg" 
                alt="Mum E. O. Dada"
                className="w-full h-full object-cover object-top"
              />
            </div>
            <div className="mt-3 bg-[#d4af37]/15 border border-[#d4af37]/30 px-3 py-1 rounded-full">
              <span className="text-xs text-[#f3d37a] font-sans font-medium">Matriarch & Icon</span>
            </div>
          </div>

          {/* Right: Event Details Box */}
          <div className="md:col-span-7 space-y-4 font-sans bg-white/[0.04] p-5 sm:p-6 rounded-2xl border border-[#d4af37]/30 backdrop-blur-sm">
            
            <div>
              <span className="text-[11px] uppercase tracking-widest text-[#f3d37a] font-bold block mb-0.5">Date & Time</span>
              <p className="text-base sm:text-lg font-serif font-bold text-white">
                Saturday, 26th December, 2026 · 12:00 Noon
              </p>
            </div>

            <div>
              <span className="text-[11px] uppercase tracking-widest text-[#f3d37a] font-bold block mb-0.5">Venue</span>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                NUT Events Hall, Adjacent to Oluyole Police Station, Off Town Planning, Ring Road, Ibadan
              </p>
            </div>

            <div className="pt-2 border-t border-white/10">
              <span className="text-[11px] uppercase tracking-widest text-[#f3d37a] font-bold block mb-0.5">Dress Code</span>
              <p className="text-xs sm:text-sm text-white font-medium">
                White attire with any shade of blue as headgear (gele) or cap.
              </p>
            </div>

          </div>

        </div>

        {/* Bottom Section: Official Guest Pass & QR Code */}
        <div className="mt-8 pt-6 border-t border-[#d4af37]/30 grid grid-cols-1 sm:grid-cols-12 gap-6 items-center relative z-10">
          
          <div className="sm:col-span-8 space-y-2">
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-[#f3d37a]" />
              <span className="text-[11px] uppercase tracking-widest text-[#f3d37a] font-bold">Official Admission Pass</span>
            </div>
            <div>
              <p className="text-xs text-slate-400">Registered Guest:</p>
              <h3 className="text-xl sm:text-2xl font-bold font-serif text-[#f3d37a]">
                {guest.full_name}
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <div>
                <span className="text-[11px] text-slate-400 block">Invitation Code:</span>
                <span className="text-base sm:text-lg font-mono font-bold text-[#f3d37a] bg-black/50 px-3 py-1 rounded border border-[#d4af37]/40 tracking-wider">
                  {guest.invitation_code}
                </span>
              </div>
              <div className="bg-[#d4af37]/15 px-3 py-1 rounded border border-[#d4af37]/30">
                <span className="text-[11px] text-[#f3d37a] font-bold block">Access Limit</span>
                <span className="text-xs text-white">Valid for 1 Person Only</span>
              </div>
            </div>
            <p className="text-xs text-slate-400 pt-1">
              RSVP: 08038008700, 08038186010
            </p>
          </div>

          {/* QR Code */}
          <div ref={qrWrapperRef} className="sm:col-span-4 flex flex-col items-center justify-center bg-white p-3 rounded-xl shadow-lg border border-[#d4af37]">
            <QRCodeCanvas 
              value={guest.invitation_code} 
              size={110}
              level="H"
              includeMargin={true}
            />
            <span className="text-[10px] text-slate-800 font-mono font-bold mt-1">
              SCAN FOR ENTRY
            </span>
          </div>

        </div>

      </div>

      {/* Action Buttons */}
      {showActions && (
        <div className="mt-6 w-full flex flex-col items-center space-y-3 no-print">
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => handleDownloadImage('png')}
              disabled={downloadingType !== null}
              className="flex items-center space-x-2 px-5 py-3 bg-gradient-to-r from-blue-700 to-blue-900 hover:from-blue-800 hover:to-blue-950 disabled:opacity-60 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all border border-amber-400/40 cursor-pointer"
            >
              <Download className="w-5 h-5 text-amber-300" />
              <span>{downloadingType === 'png' ? 'Generating PNG...' : 'Download PNG'}</span>
            </button>

            <button
              type="button"
              onClick={() => handleDownloadImage('jpeg')}
              disabled={downloadingType !== null}
              className="flex items-center space-x-2 px-5 py-3 bg-gradient-to-r from-indigo-700 to-blue-900 hover:from-indigo-800 hover:to-blue-950 disabled:opacity-60 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all border border-amber-400/40 cursor-pointer"
            >
              <Download className="w-5 h-5 text-amber-300" />
              <span>{downloadingType === 'jpg' ? 'Generating JPG...' : 'Download JPG'}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadPDF}
              disabled={downloadingType !== null}
              className="flex items-center space-x-2 px-5 py-3 bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-600 hover:to-yellow-700 disabled:opacity-60 text-[#07162c] font-bold rounded-xl shadow-lg hover:shadow-xl transition-all border border-amber-300 cursor-pointer"
            >
              <FileText className="w-5 h-5 text-[#07162c]" />
              <span>{downloadingType === 'pdf' ? 'Generating PDF...' : 'Download PDF'}</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="flex items-center space-x-2 px-5 py-3 bg-white/10 hover:bg-white/20 text-white font-semibold rounded-xl shadow-lg transition-all border border-white/20 cursor-pointer"
            >
              <Printer className="w-5 h-5 text-amber-300" />
              <span>Print Invitation</span>
            </button>
          </div>

          {downloadStatus && (
            <div
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-medium flex items-center space-x-2 border ${
                downloadStatus.type === 'success'
                  ? 'bg-emerald-950/80 border-emerald-500/40 text-emerald-300'
                  : 'bg-red-950/80 border-red-500/40 text-red-300'
              }`}
            >
              {downloadStatus.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 shrink-0" />
              )}
              <span>{downloadStatus.text}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
