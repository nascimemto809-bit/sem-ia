import React, { useState, useEffect } from 'react';
import { Card } from '../types';

interface FlashcardProps {
  card: Card;
  isFlipped: boolean;
  onFlip: () => void;
}

const Flashcard: React.FC<FlashcardProps> = ({ card, isFlipped, onFlip }) => {
  return (
    <div 
      className="relative w-full h-96 cursor-pointer perspective-1000 group"
      onClick={onFlip}
    >
      <div className={`w-full h-full transition-all duration-500 transform-style-3d ${isFlipped ? 'rotate-y-180' : ''}`}>
        
        {/* Frente */}
        <div className="absolute w-full h-full bg-white rounded-2xl shadow-lg p-8 flex flex-col items-center justify-center text-center backface-hidden border-2 border-blue-50">
          <span className="text-xs uppercase tracking-widest text-gray-400 mb-4 font-semibold">Pergunta</span>
          <h3 className="text-2xl md:text-3xl font-bold text-gray-800 leading-relaxed">
            {card.front}
          </h3>
          <div className="absolute bottom-4 text-gray-400 text-sm">
            Toque para ver a resposta
          </div>
        </div>

        {/* Verso */}
        <div className="absolute w-full h-full bg-blue-600 text-white rounded-2xl shadow-lg p-8 flex flex-col items-center justify-center text-center backface-hidden rotate-y-180">
          <span className="text-xs uppercase tracking-widest text-blue-200 mb-4 font-semibold">Resposta</span>
          <p className="text-xl md:text-2xl font-medium leading-relaxed">
            {card.back}
          </p>
        </div>

      </div>
    </div>
  );
};

export default Flashcard;