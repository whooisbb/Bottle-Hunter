import React, { useState } from 'react';

import { useApp } from '../context/AppContext';
import './PickupQueue.css';

const STEPS = ['Diajukan', 'Dijemput', 'Selesai'];

const PickupQueue: React.FC = () => {
  const { pickupRequests, completePickupRequest } = useApp();
  const [celebratedId, setCelebratedId] = useState<string | null>(null);

  const handleComplete = (id: string) => {
    completePickupRequest(id);
    setCelebratedId(id);
    window.setTimeout(() => setCelebratedId(null), 1400);
  };

  const waiting = pickupRequests.filter((request) => request.status === 'Menunggu').length;

  return (
    <section className="dash-queue">
      <div className="dash-section-head">
        <div>
          <strong>Antrean Jemputan Warga</strong>
          <span>{waiting} menunggu diproses · ketuk "Selesai" setelah karung diambil</span>
        </div>
        <span className={`dash-queue-live ${waiting > 0 ? 'is-busy' : ''}`}>
          <i aria-hidden="true" /> Live
        </span>
      </div>

      {pickupRequests.length === 0 ? (
        <div className="dash-queue-empty">Belum ada permintaan jemputan warga.</div>
      ) : (
        <div className="dash-queue-list">
          {pickupRequests.map((request, index) => {
            const stepIndex = request.status === 'Selesai' ? 2 : 0;
            const progress = (stepIndex / (STEPS.length - 1)) * 100;
            const isDone = request.status === 'Selesai';

            return (
              <article
                key={request.id}
                className={`dash-queue-item ${isDone ? 'is-done' : ''}`}
                style={{ '--i': index } as React.CSSProperties}
              >
                <div className="dash-queue-item-top">
                  <span className="dash-queue-avatar" aria-hidden="true">
                    {isDone ? '✅' : '🧺'}
                  </span>
                  <div className="dash-queue-identity">
                    <strong>{request.residentName}</strong>
                    <span>
                      {request.sackSize} · RT {request.address.split('RT ')[1]?.split(',')[0] ?? '-'}
                    </span>
                  </div>
                  <span className={`dash-queue-status ${isDone ? 'is-done' : ''}`}>
                    {request.status}
                  </span>
                </div>

                <div className="dash-queue-address">{request.address}</div>
                {request.note && <p className="dash-queue-note">“{request.note}”</p>}

                <div className="dash-queue-steps" aria-label={`Progres jemputan: ${request.status}`}>
                  <div className="dash-queue-track">
                    <span className="dash-queue-fill" style={{ width: `${progress}%` }} />
                  </div>
                  <div className="dash-queue-step-labels">
                    {STEPS.map((step, stepPosition) => (
                      <span
                        key={step}
                        className={stepPosition <= stepIndex ? 'is-active' : ''}
                      >
                        {step}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="dash-queue-actions">
                  <span className="dash-queue-time">Diajukan {request.createdAt}</span>
                  <button
                    type="button"
                    className="dash-queue-complete"
                    disabled={isDone}
                    onClick={() => handleComplete(request.id)}
                  >
                    {isDone ? 'Selesai ✓' : 'Tandai selesai'}
                  </button>
                </div>

                {celebratedId === request.id && (
                  <span className="dash-queue-burst" aria-hidden="true">
                    {['✨', '🎉', '♻️', '✅'].map((particle, particleIndex) => (
                      <i key={particle} style={{ '--p': particleIndex } as React.CSSProperties}>
                        {particle}
                      </i>
                    ))}
                  </span>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default PickupQueue;
