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
      {/* Professional Designer Flyer Preview with Dynamic Guest Code & Name */}
      <div 
        id="printable-invitation"
        className="relative w-full max-w-2xl bg-[#07142b] rounded-2xl shadow-2xl overflow-hidden border-4 border-amber-400"
      >
        {/* Hidden QR container for canvas export */}
        <div ref={qrWrapperRef} className="hidden">
          <QRCodeCanvas value={guest.invitation_code} size={200} level="H" includeMargin={true} />
        </div>

        {/* Flyer Image Container */}
        <div className="relative w-full">
          <img 
            src="/public/assets/aistudio/file_00000000df4c8210b60623d44cd6cbb9_878fdf4b.png" 
            alt="80th Birthday Invitation Flyer - Mum E. O. Dada"
            className="w-full h-auto block"
          />

          {/* Guest Name Overlay Badge (Top Left) */}
          <div className="absolute top-4 left-4 bg-[#07162c]/90 border border-amber-400/80 px-3.5 py-2 rounded-xl shadow-lg backdrop-blur-sm max-w-[240px] sm:max-w-[280px]">
            <p className="text-[10px] sm:text-[11px] font-sans font-bold text-amber-300 uppercase tracking-widest">
              Registered Guest
            </p>
            <p className="text-sm sm:text-base font-serif font-bold text-white truncate">
              {guest.full_name}
            </p>
          </div>

          {/* QR Code Overlay (Bottom Left) */}
          <div className="absolute bottom-4 left-4 bg-white p-2 rounded-xl shadow-xl border-2 border-amber-400 flex flex-col items-center">
            <QRCodeCanvas 
              value={guest.invitation_code} 
              size={64}
              level="H"
              includeMargin={true}
            />
            <span className="text-[9px] text-gray-900 font-mono font-bold mt-0.5">
              SCAN FOR ENTRY
            </span>
          </div>

          {/* Dynamic Invitation Code Overlay Badge (Bottom Right over flyer's sample code badge) */}
          <div className="absolute bottom-3 right-3 sm:bottom-4 sm:right-4 bg-gradient-to-r from-[#f5d77f] via-[#fceab0] to-[#e5be56] border-2 border-[#b8860b] px-3 sm:px-5 py-2 sm:py-2.5 rounded-xl shadow-xl text-center">
            <p className="text-[9px] sm:text-[10px] font-sans font-bold text-[#07162c] uppercase tracking-wider">
              Invitation Code:
            </p>
            <p className="text-sm sm:text-xl font-mono font-black text-[#07162c] tracking-wider my-0.5">
              {guest.invitation_code}
            </p>
            <p className="text-[9px] sm:text-[10px] font-sans font-semibold text-[#07162c]">
              Valid for 1 Person Only
            </p>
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
