import React from 'react';
import './QrScanFrame.css';

interface QrScanFrameProps {
  children: React.ReactNode;
  compact?: boolean;
}

const QrScanFrame: React.FC<QrScanFrameProps> = ({ children, compact = false }) => (
  <div className={`bh-qr-scan ${compact ? 'is-compact' : ''}`}>
    {children}
    <span className="bh-qr-corner bh-qr-corner-tl" />
    <span className="bh-qr-corner bh-qr-corner-tr" />
    <span className="bh-qr-corner bh-qr-corner-bl" />
    <span className="bh-qr-corner bh-qr-corner-br" />
    <span className="bh-qr-laser" aria-hidden="true" />
  </div>
);

export default QrScanFrame;
