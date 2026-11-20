import React, { useState } from 'react';

import { useAnimatedNumber } from '../hooks/useAnimatedNumber';
import type { BottleCategory } from '../types';
import './PointCalculator.css';

interface PointCalculatorProps {
  categories: BottleCategory[];
  weightKg?: number;
  categoryId?: string;
  bonus?: boolean;
  onWeightChange?: (value: number) => void;
  onCategoryChange?: (value: string) => void;
  onBonusChange?: (value: boolean) => void;
}

const MAX_VISIBLE_KG = 5;

const PointCalculator: React.FC<PointCalculatorProps> = ({
  categories,
  weightKg,
  categoryId,
  bonus,
  onWeightChange,
  onCategoryChange,
  onBonusChange,
}) => {
  const [localWeight, setLocalWeight] = useState(2);
  const [localCategoryId, setLocalCategoryId] = useState(categories[0]?.id ?? '');
  const [localBonus, setLocalBonus] = useState(true);

  const currentWeight = weightKg ?? localWeight;
  const currentCategoryId = categoryId ?? localCategoryId;
  const currentBonus = bonus ?? localBonus;
  const category = categories.find((item) => item.id === currentCategoryId) ?? categories[0];

  const basePoints = Math.round((category?.pointsPerKg ?? 0) * currentWeight);
  const bonusPoints = currentBonus ? Math.round(basePoints * 0.2) : 0;
  const totalPoints = basePoints + bonusPoints;
  const animatedTotal = useAnimatedNumber(totalPoints, 700);
  const fillPercent = Math.min(100, Math.round((currentWeight / MAX_VISIBLE_KG) * 100));
  const isOverCapacity = currentWeight > MAX_VISIBLE_KG;

  const handleWeight = (value: number) => {
    setLocalWeight(value);
    onWeightChange?.(value);
  };

  const handleCategory = (value: string) => {
    setLocalCategoryId(value);
    onCategoryChange?.(value);
  };

  const handleBonus = (value: boolean) => {
    setLocalBonus(value);
    onBonusChange?.(value);
  };

  const showControls = !onCategoryChange || !onBonusChange;

  return (
    <div className="bh-calc">
      <div className="bh-calc-head">
        <div>
          <strong>Estimasi Poin Setoran</strong>
          <span>Geser berat untuk melihat karung terisi</span>
        </div>
        <span className="bh-calc-rate">{category?.pointsPerKg ?? 0} poin/kg</span>
      </div>

      {showControls && (
        <div className="bh-calc-categories">
          {categories.map((item) => (
            <button
              type="button"
              key={item.id}
              className={`bh-calc-chip ${item.id === currentCategoryId ? 'is-selected' : ''}`}
              onClick={() => handleCategory(item.id)}
            >
              {item.name}
            </button>
          ))}
        </div>
      )}

      <div className="bh-calc-body">
        <div className="bh-calc-sack-wrap">
          <div className="bh-calc-sack">
            <div className="bh-calc-sack-fill" style={{ height: `${fillPercent}%` }}>
              <span aria-hidden="true">🍾</span>
            </div>
            <div className="bh-calc-sack-label">{Math.max(0, currentWeight).toLocaleString('id-ID')} Kg</div>
          </div>
          <span className="bh-calc-capacity">
            {isOverCapacity ? 'Karung penuh! 🎉' : `${Math.round(fillPercent)}% penuh`}
          </span>
        </div>

        <div className="bh-calc-result">
          <span className="bh-calc-result-label">Perkiraan poin diterima</span>
          <div className="bh-calc-total">
            +{animatedTotal.toLocaleString('id-ID')} <small>poin</small>
          </div>
          <div className="bh-calc-breakdown">
            <span>Poin dasar</span>
            <strong>{basePoints.toLocaleString('id-ID')}</strong>
          </div>
          {currentBonus && (
            <div className="bh-calc-breakdown is-bonus">
              <span>Bonus pipih & bersih +20%</span>
              <strong>+{bonusPoints.toLocaleString('id-ID')}</strong>
            </div>
          )}

          <label className="bh-calc-slider">
            <span>Berat setoran</span>
            <input
              type="range"
              min="0"
              max="8"
              step="0.5"
              value={Math.max(0, currentWeight)}
              onChange={(event) => handleWeight(Number(event.target.value))}
            />
          </label>

          {showControls && (
            <label className="bh-calc-toggle">
              <input
                type="checkbox"
                checked={currentBonus}
                onChange={(event) => handleBonus(event.target.checked)}
              />
              <span>Botol sudah pipih & bersih (+20%)</span>
            </label>
          )}
        </div>
      </div>
    </div>
  );
};

export default PointCalculator;
