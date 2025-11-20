import { Card, ReviewGrade } from '../types';

// Constantes de tempo
const ONE_MINUTE_DAYS = 1 / (24 * 60); // 1 minuto em fração de dias
const ONE_DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Calcula os novos parâmetros da carta baseada na resposta do usuário (SM-2 Modificado)
 */
export const calculateNextReview = (card: Card, grade: ReviewGrade): Card => {
  let nextInterval = 0;    // Em dias
  let nextRepetition = card.repetition;
  let nextEfactor = card.efactor;
  
  const currentInterval = card.interval;
  const now = Date.now();

  // Regra 1: Atualização do Fator de Facilidade (EF) e Repetições
  switch (grade) {
    case ReviewGrade.AGAIN: // Errei
      // EF = max(1.3, EF - 0.2)
      nextEfactor = Math.max(1.3, card.efactor - 0.2);
      nextRepetition = 0; // Reseta contagem
      break;

    case ReviewGrade.HARD: // Difícil
      // EF = max(1.3, EF - 0.15)
      nextEfactor = Math.max(1.3, card.efactor - 0.15);
      nextRepetition += 1;
      break;

    case ReviewGrade.GOOD: // Bom
      // EF não muda explicitamente na regra simples, mas repetição aumenta
      nextRepetition += 1;
      break;

    case ReviewGrade.EASY: // Fácil
      // EF = EF + 0.15
      nextEfactor = card.efactor + 0.15;
      nextRepetition += 1;
      break;
  }

  // Regra 2: Cálculo do Intervalo (Dias)
  if (grade === ReviewGrade.AGAIN) {
    // Regra: 1 minuto (aprendizagem) ou 1 dia (se já aprendido)
    // Consideramos "já aprendido" se tinha repetições > 0 antes de errar
    if (card.repetition > 0) {
      nextInterval = 1;
    } else {
      nextInterval = ONE_MINUTE_DAYS; 
    }
  } else {
    // Para as outras notas, usamos o intervalo anterior como base.
    // Se o card for novo (intervalo 0) ou estava em modo "aprendizagem" (< 1 dia),
    // precisamos de um valor base para as multiplicações não darem zero ou valores minúsculos.
    // Assumimos base de 1 dia se for a primeira aprovação real.
    let effectivePrevInterval = currentInterval;
    
    if (currentInterval < 1) {
        effectivePrevInterval = 1; 
    }

    if (grade === ReviewGrade.HARD) {
      // intervalo = intervalo anterior × 1.2
      nextInterval = effectivePrevInterval * 1.2;
    } else if (grade === ReviewGrade.GOOD) {
      // intervalo = intervalo anterior × EF
      nextInterval = effectivePrevInterval * nextEfactor;
    } else if (grade === ReviewGrade.EASY) {
      // intervalo = intervalo anterior × (EF + 0.3)
      nextInterval = effectivePrevInterval * (nextEfactor + 0.3);
    }
  }

  // Regra 3: Data da Próxima Revisão
  // data_proxima_revisao = hoje + intervalo
  const nextReviewDate = now + (nextInterval * ONE_DAY_MS);

  return {
    ...card,
    interval: nextInterval,
    repetition: nextRepetition,
    efactor: nextEfactor,
    nextReview: nextReviewDate
  };
};

export const isDue = (card: Card): boolean => {
  return card.nextReview <= Date.now();
};

export const getDueCount = (deck: import('../types').Deck): number => {
  return deck.cards.filter(isDue).length;
};