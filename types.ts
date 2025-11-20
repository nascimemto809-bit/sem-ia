export interface User {
  id: string;
  name: string;
  email: string;
  password: string; // Nota: Em produção real, nunca armazene senhas em texto puro.
}

export interface Card {
  id: string;
  front: string;
  back: string;
  tags?: string[];     // Categorias/Tags específicas do cartão
  nextReview: number; // Timestamp
  interval: number;   // Days
  repetition: number; // Consecutive successes
  efactor: number;    // Easiness Factor (starts at 2.5)
}

export interface Deck {
  id: string;
  userId: string;     // Vincula o baralho ao usuário
  title: string;
  description?: string;
  tags?: string[];    // Tags globais do baralho
  cards: Card[];
  createdAt: number;
}

export enum ReviewGrade {
  AGAIN = 0, // Errei (Reset)
  HARD = 1,  // Difícil
  GOOD = 2,  // Bom
  EASY = 3   // Fácil
}

export interface GeneratorParams {
  topic: string;
  count: number;
}