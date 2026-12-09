import QRCode from 'qrcode';
import { useMemo } from 'react';

export interface QrCodeSvgProps {
    value: string;
    label?: string;
    className?: string;
}

/** Merender kode QR sebagai SVG murni tanpa inline style agar patuh terhadap CSP ketat. */
export default function QrCodeSvg({ value, label = 'Kode QR MFA', className }: QrCodeSvgProps) {
    const qr = useMemo(() => {
        const model = QRCode.create(value, { errorCorrectionLevel: 'M' });
        const size = model.modules.size;
        const data = model.modules.data;
        const parts: string[] = [];

        for (let y = 0; y < size; y++) {
            for (let x = 0; x < size; x++) {
                if (data[y * size + x]) {
                    parts.push(`M${x},${y}h1v1h-1z`);
                }
            }
        }

        return { size, path: parts.join('') };
    }, [value]);

    return (
        <svg
            viewBox={`-2 -2 ${qr.size + 4} ${qr.size + 4}`}
            role="img"
            aria-label={label}
            className={className}
            shapeRendering="crispEdges"
        >
            <rect x={-2} y={-2} width={qr.size + 4} height={qr.size + 4} className="fill-white" />
            <path d={qr.path} className="fill-ink" />
        </svg>
    );
}
