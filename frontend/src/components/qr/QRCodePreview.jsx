import { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';
import QRCodeStyling from 'qr-code-styling';

export const DEFAULT_QR_CONFIG = {
  dotsType: 'rounded',
  cornersSquareType: 'extra-rounded',
  cornersDotType: 'dot',
  fgColor: '#111111',
  bgColor: '#FFFFFF',
  useGradient: false,
  gradientColor: '#D9541E',
  logoDataUrl: '',
  logoSize: 0.35,
  frameStyle: 'none',
  ctaText: '',
  ctaColor: '#111111',
};

function buildQRCodeOptions(data, config, size = 240) {
  const c = { ...DEFAULT_QR_CONFIG, ...config };

  const dotsColorOptions = c.useGradient
    ? {
        gradient: {
          type: 'linear',
          rotation: Math.PI / 4,
          colorStops: [
            { offset: 0, color: c.fgColor },
            { offset: 1, color: c.gradientColor },
          ],
        },
      }
    : { color: c.fgColor };

  return {
    width: size,
    height: size,
    type: 'svg',
    data: data || 'https://velox.example/s/preview',
    image: c.logoDataUrl || undefined,
    margin: 8,
    qrOptions: {
      errorCorrectionLevel: c.logoDataUrl ? 'H' : 'M',
    },
    imageOptions: {
      crossOrigin: 'anonymous',
      margin: 6,
      imageSize: c.logoSize,
    },
    dotsOptions: {
      type: c.dotsType,
      ...dotsColorOptions,
    },
    cornersSquareOptions: {
      type: c.cornersSquareType,
      color: c.fgColor,
    },
    cornersDotOptions: {
      type: c.cornersDotType,
      color: c.useGradient ? c.gradientColor : c.fgColor,
    },
    backgroundOptions: {
      color: c.bgColor,
    },
  };
}

const QRCodePreview = forwardRef(function QRCodePreview({ data, config, size = 240 }, ref) {
  const containerRef = useRef(null);
  const qrInstanceRef = useRef(null);
  const merged = { ...DEFAULT_QR_CONFIG, ...config };

  useEffect(() => {
    const options = buildQRCodeOptions(data, config, size);

    // Recreate instance so removed options (e.g. gradient off, logo removed)
    // do not persist through qr-code-styling's deep-merge update().
    qrInstanceRef.current = new QRCodeStyling(options);
    if (containerRef.current) {
      containerRef.current.innerHTML = '';
      qrInstanceRef.current.append(containerRef.current);
    }
  }, [data, config, size]);

  useImperativeHandle(ref, () => ({
    download(extension = 'png', fileName = 'velox-qr') {
      if (!qrInstanceRef.current) return;
      qrInstanceRef.current.download({ name: fileName, extension });
    },
  }));

  const frameClasses = {
    none: '',
    simple: 'p-4 border-2 border-ink bg-white',
    rounded: 'p-4 border-2 border-ink rounded-2xl bg-white',
    card: 'p-5 border border-border rounded-2xl bg-white shadow-sm',
  };

  return (
    <div className={`inline-flex flex-col items-center ${frameClasses[merged.frameStyle] || ''}`}>
      <div ref={containerRef} className="leading-none" />
      {merged.ctaText && (
        <p
          className="mt-3 text-xs font-semibold uppercase tracking-[0.14em] text-center"
          style={{ color: merged.ctaColor || '#111111' }}
        >
          {merged.ctaText}
        </p>
      )}
    </div>
  );
});

export default QRCodePreview;
