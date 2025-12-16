import React, { useRef, useEffect, useState } from 'react';

interface CameraCaptureProps {
  onCapture: (base64: string) => void;
  onClose: () => void;
}

export const CameraCapture: React.FC<CameraCaptureProps> = ({ onCapture, onClose }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let stream: MediaStream | null = null;

    const startCamera = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: true });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (err) {
        setError("Unable to access optical sensors. Check hardware permissions.");
        console.error("Camera access error:", err);
      }
    };

    startCamera();

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const capture = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      const ctx = canvas.getContext('2d');
      if (ctx) {
        // Draw image to canvas
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        // Convert to base64
        const base64 = canvas.toDataURL('image/jpeg');
        onCapture(base64);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-2xl bg-sonar-bg border-2 border-sonar-green shadow-[0_0_50px_rgba(0,255,157,0.2)] rounded-lg overflow-hidden flex flex-col">
        
        {/* Header */}
        <div className="flex justify-between items-center p-3 border-b border-sonar-green/30 bg-sonar-green-dim/10">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-sonar-red animate-pulse"></div>
            <h2 className="text-lg font-bold tracking-widest text-sonar-green">LIVE OPTICAL FEED</h2>
          </div>
          <button onClick={onClose} className="text-sonar-red hover:text-white font-bold text-xs uppercase tracking-wider border border-transparent hover:border-sonar-red px-2 py-1 transition-all">
            [ Terminate Feed ]
          </button>
        </div>

        {/* Viewfinder */}
        <div className="relative bg-black aspect-video flex items-center justify-center overflow-hidden group">
          {error ? (
            <div className="text-sonar-red text-center p-8 border border-sonar-red/50 bg-sonar-red-dim/20 rounded">
              <div className="text-4xl mb-4">⚠</div>
              <p className="font-bold tracking-widest">{error}</p>
            </div>
          ) : (
            <video 
              ref={videoRef} 
              autoPlay 
              playsInline 
              muted 
              className="w-full h-full object-cover filter sepia-[0.5] contrast-125 brightness-90"
            />
          )}
          
          {/* HUD Overlays */}
          {!error && (
            <>
              {/* Vignette */}
              <div className="absolute inset-0 bg-[radial-gradient(circle,transparent_50%,rgba(0,20,10,0.8)_100%)] pointer-events-none"></div>
              
              {/* Crosshairs */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-50">
                 <div className="w-16 h-16 border border-sonar-green flex items-center justify-center relative">
                    <div className="absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 border-sonar-green"></div>
                    <div className="absolute top-0 right-0 w-2 h-2 border-t-2 border-r-2 border-sonar-green"></div>
                    <div className="absolute bottom-0 left-0 w-2 h-2 border-b-2 border-l-2 border-sonar-green"></div>
                    <div className="absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2 border-sonar-green"></div>
                    <div className="w-1 h-1 bg-sonar-red rounded-full shadow-[0_0_5px_#ff0000]"></div>
                 </div>
                 <div className="absolute w-full h-px bg-sonar-green/20"></div>
                 <div className="absolute h-full w-px bg-sonar-green/20"></div>
              </div>

              {/* Data Overlay */}
              <div className="absolute top-4 right-4 text-xs text-sonar-green font-mono opacity-80 bg-black/50 px-2 py-1">
                 REC ●
              </div>
              <div className="absolute bottom-4 left-4 text-xs text-sonar-green font-mono opacity-60">
                 ZOOM: 1.0x <br/>
                 EXP: AUTO
              </div>
            </>
          )}
          <canvas ref={canvasRef} className="hidden" />
        </div>

        {/* Controls */}
        <div className="p-4 flex justify-center bg-sonar-bg border-t border-sonar-green/30">
          <button 
            onClick={capture}
            disabled={!!error}
            className="group relative px-8 py-3 bg-sonar-green/10 overflow-hidden disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <div className="absolute inset-0 w-0 bg-sonar-green transition-all duration-[250ms] ease-out group-hover:w-full opacity-10"></div>
            <span className="relative text-sonar-green font-bold tracking-widest uppercase flex items-center gap-2">
              <span className="w-4 h-4 border-2 border-sonar-green rounded-full"></span>
              Capture Frame
            </span>
            <div className="absolute bottom-0 left-0 w-full h-0.5 bg-sonar-green"></div>
          </button>
        </div>
      </div>
    </div>
  );
};