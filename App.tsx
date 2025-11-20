import React, { useState, useEffect, useMemo } from 'react';
import { HashRouter, Routes, Route, useNavigate, useParams, Link, Navigate } from 'react-router-dom';
import { Deck, Card, ReviewGrade, User } from './types';
import { calculateNextReview, getDueCount, isDue } from './services/srsService';
import { authService } from './services/authService';
import Flashcard from './components/Flashcard';
import ProgressBar from './components/ProgressBar';
import { Plus, BookOpen, BrainCircuit, ChevronLeft, Trash2, GraduationCap, Sparkles, Loader2, Search, Tag, X, Filter, LogOut, User as UserIcon, Lock, Mail, Edit3, Save } from 'lucide-react';

// --- Custom Hooks for Persistence ---
// Modificado para aceitar uma chave dinâmica e recarregar quando a chave muda
const useLocalStorage = <T,>(key: string, initialValue: T): [T, React.Dispatch<React.SetStateAction<T>>] => {
  // Estado inicial carrega diretamente do localStorage
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(error);
      return initialValue;
    }
  });

  // Atualiza o estado se a chave mudar (ex: trocar de usuário)
  useEffect(() => {
    try {
      const item = window.localStorage.getItem(key);
      setStoredValue(item ? JSON.parse(item) : initialValue);
    } catch (error) {
      setStoredValue(initialValue);
    }
  }, [key]);

  // Salva no localStorage quando o valor ou a chave muda
  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(storedValue));
    } catch (error) {
      console.error(error);
    }
  }, [key, storedValue]);

  return [storedValue, setStoredValue];
};

// --- Auth Components ---

const Login = ({ onLogin }: { onLogin: (user: User) => void }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const user = await authService.login(email, password);
      onLogin(user);
      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Erro ao fazer login');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 safe-top safe-bottom">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-10">
          <div className="bg-blue-600 p-4 rounded-2xl shadow-lg shadow-blue-200 mb-4">
            <BrainCircuit className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">FlashMind</h1>
          <p className="text-gray-500 mt-2">Seu segundo cérebro.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-sm font-bold text-gray-700 ml-1">E-mail</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input 
                type="email" 
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full bg-gray-50 border-2 border-gray-100 rounded-2xl py-3.5 pl-12 pr-4 text-gray-900 focus:outline-none focus:border-blue-500 focus:bg-white transition-all text-base" // text-base prevents zoom
                placeholder="seu@email.com"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-sm font-bold text-gray-700 ml-1">Senha</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input 
                type="password" 
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full bg-gray-50 border-2 border-gray-100 rounded-2xl py-3.5 pl-12 pr-4 text-gray-900 focus:outline-none focus:border-blue-500 focus:bg-white transition-all text-base"
                placeholder="••••••••"
              />
            </div>
          </div>

          {error && (
            <div className="bg-red-50 text-red-600 p-3 rounded-xl text-sm font-medium text-center">
              {error}
            </div>
          )}

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-blue-600 text-white font-bold py-4 rounded-2xl shadow-lg shadow-blue-200 hover:bg-blue-700 active:scale-[0.98] transition-all flex justify-center items-center mt-4"
          >
            {loading ? <Loader2 className="animate-spin w-5 h-5" /> : 'Entrar'}
          </button>
        </form>

        <div className="mt-8 text-center">
          <p className="text-gray-500 text-sm">
            Ainda não tem conta?{' '}
            <Link to="/register" className="text-blue-600 font-bold hover:underline">
              Criar conta
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

const Register = ({ onLogin }: { onLogin: (user: User) => void }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const user = await authService.register(name, email, password);
      onLogin(user);
      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Erro ao registrar');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 safe-top safe-bottom">
      <div className="w-full max-w-sm">
        <div className="flex items-center mb-8">
          <Link to="/login" className="p-2 -ml-2 mr-2 text-gray-400 hover:text-gray-600">
            <ChevronLeft className="w-6 h-6" />
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">Criar Conta</h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-sm font-bold text-gray-700 ml-1">Nome</label>
            <div className="relative">
              <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input 
                type="text" 
                required
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full bg-gray-50 border-2 border-gray-100 rounded-2xl py-3.5 pl-12 pr-4 text-gray-900 focus:outline-none focus:border-blue-500 focus:bg-white transition-all text-base"
                placeholder="Seu nome"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-sm font-bold text-gray-700 ml-1">E-mail</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input 
                type="email" 
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full bg-gray-50 border-2 border-gray-100 rounded-2xl py-3.5 pl-12 pr-4 text-gray-900 focus:outline-none focus:border-blue-500 focus:bg-white transition-all text-base"
                placeholder="seu@email.com"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-sm font-bold text-gray-700 ml-1">Senha</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input 
                type="password" 
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full bg-gray-50 border-2 border-gray-100 rounded-2xl py-3.5 pl-12 pr-4 text-gray-900 focus:outline-none focus:border-blue-500 focus:bg-white transition-all text-base"
                placeholder="Escolha uma senha forte"
              />
            </div>
          </div>

          {error && (
            <div className="bg-red-50 text-red-600 p-3 rounded-xl text-sm font-medium text-center">
              {error}
            </div>
          )}

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-blue-600 text-white font-bold py-4 rounded-2xl shadow-lg shadow-blue-200 hover:bg-blue-700 active:scale-[0.98] transition-all flex justify-center items-center mt-4"
          >
            {loading ? <Loader2 className="animate-spin w-5 h-5" /> : 'Começar'}
          </button>
        </form>
      </div>
    </div>
  );
};

// --- Main App Components ---

const Home = ({ decks, user, onLogout, onDeleteDeck }: { decks: Deck[], user: User, onLogout: () => void, onDeleteDeck: (id: string) => void }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();
  
  const filteredDecks = useMemo(() => {
    const term = searchTerm.toLowerCase();
    return decks.filter(deck => 
      deck.title.toLowerCase().includes(term) || 
      deck.tags?.some(tag => tag.toLowerCase().includes(term))
    );
  }, [decks, searchTerm]);

  return (
    <div className="min-h-screen bg-gray-50 pb-24 safe-top">
      <header className="bg-white px-6 pt-4 pb-2 sticky top-0 z-10 border-b border-gray-100/50 backdrop-blur-xl bg-white/80">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2 tracking-tight">
              <BrainCircuit className="w-6 h-6 text-blue-600" />
              FlashMind
            </h1>
            <p className="text-xs text-gray-400 font-medium ml-8 -mt-1">Olá, {user.name}</p>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={() => { onLogout(); navigate('/login'); }}
              className="bg-gray-100 text-gray-500 w-10 h-10 rounded-full flex items-center justify-center hover:bg-gray-200 transition"
            >
              <LogOut className="w-4 h-4" />
            </button>
            <Link to="/create" className="bg-blue-600 text-white w-10 h-10 rounded-full shadow-lg shadow-blue-200 flex items-center justify-center hover:bg-blue-700 transition active:scale-90">
              <Plus className="w-6 h-6" />
            </Link>
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative mb-2">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input 
            type="text" 
            placeholder="Buscar baralhos ou tags..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-gray-100 text-gray-800 placeholder-gray-500 text-sm rounded-xl py-3 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
          />
        </div>
      </header>

      <main className="p-4 space-y-4">
        {decks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
            <div className="bg-blue-50 w-20 h-20 rounded-full flex items-center justify-center mb-6 animate-pulse">
              <BookOpen className="w-10 h-10 text-blue-500" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900">Comece sua jornada</h3>
            <p className="text-gray-500 mt-2 mb-8 max-w-xs leading-relaxed">Crie flashcards inteligentes para reter conhecimento a longo prazo.</p>
            <Link to="/create" className="bg-gray-900 text-white font-semibold py-3 px-8 rounded-2xl shadow-lg active:scale-95 transition-transform">
              Criar Baralho
            </Link>
          </div>
        ) : filteredDecks.length === 0 ? (
           <div className="text-center py-10 text-gray-400">
             <Filter className="w-12 h-12 mx-auto mb-2 opacity-20" />
             <p>Nenhum baralho encontrado para "{searchTerm}"</p>
           </div>
        ) : (
          filteredDecks.map(deck => {
            const dueCount = getDueCount(deck);
            return (
              <Link 
                to={`/deck/${deck.id}`} 
                key={deck.id} 
                className="block bg-white rounded-3xl p-5 shadow-[0_4px_20px_-10px_rgba(0,0,0,0.1)] border border-gray-100 relative group active:scale-[0.99] transition-transform duration-200"
              >
                <div className="flex justify-between items-start mb-2">
                  <h2 className="text-lg font-bold text-gray-800 truncate pr-8 leading-tight">{deck.title}</h2>
                  <button 
                    onClick={(e) => { e.preventDefault(); e.stopPropagation(); onDeleteDeck(deck.id); }}
                    className="text-gray-300 hover:text-red-500 p-2 -mr-2 -mt-2 transition-colors z-10"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
                
                {/* Tags */}
                <div className="flex flex-wrap gap-1.5 mb-4 min-h-[1.5rem]">
                  {deck.tags && deck.tags.length > 0 ? (
                    deck.tags.map((tag, idx) => (
                      <span key={idx} className="text-[10px] uppercase tracking-wider font-semibold bg-gray-50 text-gray-500 px-2 py-0.5 rounded-md border border-gray-100">
                        #{tag}
                      </span>
                    ))
                  ) : (
                     <span className="text-[10px] text-gray-300 italic">Sem tags</span>
                  )}
                </div>

                <div className="flex items-center justify-between mt-auto">
                  <div className="flex gap-3 items-center">
                    <div className="text-xs text-gray-400 font-medium">
                      {deck.cards.length} cartas
                    </div>
                    {dueCount > 0 && (
                      <div className="flex items-center gap-1 text-xs font-bold text-orange-600 bg-orange-50 px-2 py-1 rounded-lg">
                        <Sparkles className="w-3 h-3 fill-orange-600" />
                        <span>{dueCount} para revisar</span>
                      </div>
                    )}
                  </div>
                  
                  <div 
                    onClick={(e) => { e.preventDefault(); e.stopPropagation(); navigate(`/study/${deck.id}`); }}
                    className={`px-6 py-2.5 rounded-2xl font-bold text-sm transition-all shadow-sm cursor-pointer ${
                      dueCount > 0 
                      ? 'bg-blue-600 text-white shadow-blue-200 hover:bg-blue-700' 
                      : 'bg-gray-100 text-gray-400'
                    }`}
                  >
                    {dueCount > 0 ? 'Estudar' : 'Em dia'}
                  </div>
                </div>
              </Link>
            );
          })
        )}
      </main>
    </div>
  );
};

const CreateDeck = ({ user, onAddDeck }: { user: User, onAddDeck: (deck: Deck) => void }) => {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [tagsInput, setTagsInput] = useState(''); 
  const [error, setError] = useState('');

  const handleCreate = async () => {
    if (!title.trim()) {
      setError('O nome do baralho é obrigatório.');
      return;
    }

    const newDeckId = Date.now().toString();
    const tags = tagsInput.split(',').map(t => t.trim()).filter(t => t.length > 0);
    
    onAddDeck({
      id: newDeckId,
      userId: user.id,
      title,
      description: 'Criado manualmente',
      tags: tags,
      cards: [],
      createdAt: Date.now()
    });
    navigate(`/deck/${newDeckId}`); // Vai para detalhes para adicionar cartas
  };

  return (
    <div className="min-h-screen bg-white flex flex-col safe-top">
      <header className="px-4 py-4 flex items-center border-b border-gray-100 bg-white">
        <Link to="/" className="p-2 -ml-2 text-gray-600 active:opacity-50">
          <ChevronLeft className="w-6 h-6" />
        </Link>
        <h1 className="text-lg font-bold ml-2">Novo Baralho</h1>
      </header>

      <main className="flex-1 p-6 w-full max-w-md mx-auto overflow-y-auto no-scrollbar">
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div>
            <label className="block text-sm font-bold text-gray-900 mb-2">Nome do Baralho</label>
            <input
              type="text"
              autoFocus
              className="w-full p-4 bg-gray-50 border-2 border-gray-100 rounded-2xl focus:border-blue-500 focus:bg-white focus:ring-0 transition-all outline-none text-lg"
              placeholder="Ex: Matemática Básica"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError('');
              }}
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-900 mb-2 flex items-center gap-2">
              <Tag className="w-4 h-4" /> Categorias (Tags)
            </label>
            <input
              type="text"
              className="w-full p-4 bg-gray-50 border-2 border-gray-100 rounded-2xl focus:border-blue-500 focus:bg-white focus:ring-0 transition-all outline-none text-base"
              placeholder="Ex: escola, matemática (separado por vírgula)"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
            />
            <p className="text-xs text-gray-400 mt-2 pl-2">Separe as tags usando vírgulas.</p>
          </div>
        </div>

        {error && (
          <div className="mt-6 bg-red-50 border border-red-100 text-red-600 p-4 rounded-2xl text-sm flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-red-500"></div>
            {error}
          </div>
        )}
      </main>

      <footer className="p-6 safe-bottom border-t border-gray-100 bg-white">
        <button
          onClick={handleCreate}
          disabled={!title.trim()}
          className="w-full bg-blue-600 disabled:bg-gray-200 disabled:text-gray-400 text-white font-bold py-4 rounded-2xl shadow-xl shadow-blue-200 disabled:shadow-none hover:bg-blue-700 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
        >
          Criar e Adicionar Cartas
        </button>
      </footer>
    </div>
  );
};

const DeckDetails = ({ decks, onAddCard }: { decks: Deck[], onAddCard: (deckId: string, front: string, back: string) => void }) => {
  const { deckId } = useParams();
  const navigate = useNavigate();
  const deck = decks.find(d => d.id === deckId);
  
  const [isAdding, setIsAdding] = useState(false);
  const [newFront, setNewFront] = useState('');
  const [newBack, setNewBack] = useState('');

  if (!deck) return <div>Baralho não encontrado</div>;

  const handleSaveCard = () => {
    if (!newFront.trim() || !newBack.trim()) return;
    onAddCard(deck.id, newFront, newBack);
    setNewFront('');
    setNewBack('');
    setIsAdding(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 safe-top flex flex-col">
      <header className="bg-white px-4 py-4 sticky top-0 z-20 border-b border-gray-100 flex justify-between items-center">
        <div className="flex items-center gap-2">
           <button onClick={() => navigate('/')} className="p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-full transition">
            <ChevronLeft className="w-6 h-6" />
          </button>
          <h1 className="text-lg font-bold text-gray-900 truncate max-w-[180px]">{deck.title}</h1>
        </div>
        
        <div className="flex gap-2">
             <button 
            onClick={() => setIsAdding(true)} 
            className="bg-blue-50 text-blue-600 p-2 rounded-full hover:bg-blue-100 transition"
          >
            <Plus className="w-6 h-6" />
          </button>
        </div>
      </header>

      <main className="flex-1 p-4 pb-24">
        <div className="flex items-center justify-between mb-4 px-1">
          <span className="text-sm font-bold text-gray-500 uppercase tracking-wider">{deck.cards.length} Cartas</span>
          {getDueCount(deck) > 0 && (
            <Link to={`/study/${deck.id}`} className="text-xs font-bold bg-blue-600 text-white px-3 py-1.5 rounded-full shadow-md shadow-blue-200">
              Estudar ({getDueCount(deck)})
            </Link>
          )}
        </div>

        <div className="space-y-3">
          {deck.cards.map((card, idx) => (
            <div key={card.id} className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex flex-col gap-2">
              <div className="text-base font-medium text-gray-900 border-b border-gray-50 pb-2">{card.front}</div>
              <div className="text-sm text-gray-500">{card.back}</div>
              <div className="flex justify-between items-center mt-1 pt-1">
                <span className="text-[10px] text-gray-300 font-mono">Próx: {new Date(card.nextReview).toLocaleDateString('pt-BR')}</span>
                <span className={`text-[10px] px-2 py-0.5 rounded-md ${card.repetition > 0 ? 'bg-green-50 text-green-600' : 'bg-gray-100 text-gray-400'}`}>
                  {card.repetition === 0 ? 'Novo' : `Nível ${card.repetition}`}
                </span>
              </div>
            </div>
          ))}
          {deck.cards.length === 0 && (
            <div className="text-center py-10 text-gray-400">
              <div className="bg-gray-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Edit3 className="w-8 h-8 text-gray-300" />
              </div>
              <p>Este baralho está vazio.</p>
              <p className="text-sm mt-1">Adicione sua primeira carta!</p>
            </div>
          )}
        </div>
      </main>

      {/* Modal/Overlay para Adicionar Carta */}
      {isAdding && (
        <div className="fixed inset-0 z-50 bg-black/20 backdrop-blur-sm flex items-end sm:items-center justify-center animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-md sm:rounded-2xl rounded-t-3xl shadow-2xl p-6 animate-in slide-in-from-bottom-full duration-300 flex flex-col gap-4 max-h-[90vh]">
            <div className="flex justify-between items-center mb-2">
              <h3 className="text-lg font-bold text-gray-900">Nova Carta</h3>
              <button onClick={() => setIsAdding(false)} className="p-2 -mr-2 text-gray-400 hover:text-gray-600">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-4 overflow-y-auto">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5 ml-1">Frente (Pergunta)</label>
                <textarea 
                  autoFocus
                  value={newFront}
                  onChange={e => setNewFront(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-gray-900 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all resize-none h-24"
                  placeholder="Ex: O que é mitocôndria?"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5 ml-1">Verso (Resposta)</label>
                <textarea 
                  value={newBack}
                  onChange={e => setNewBack(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-gray-900 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all resize-none h-24"
                  placeholder="Ex: A casa de força da célula."
                />
              </div>
            </div>

            <button 
              onClick={handleSaveCard}
              disabled={!newFront.trim() || !newBack.trim()}
              className="w-full bg-blue-600 disabled:bg-gray-200 disabled:text-gray-400 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-blue-200 disabled:shadow-none mt-2 active:scale-[0.98] transition-all flex justify-center items-center gap-2"
            >
              <Save className="w-5 h-5" />
              Salvar Carta
            </button>
            <div className="safe-bottom"></div>
          </div>
        </div>
      )}
    </div>
  );
};

const StudySession = ({ decks, onUpdateCard }: { decks: Deck[], onUpdateCard: (deckId: string, card: Card) => void }) => {
  const { deckId } = useParams();
  const navigate = useNavigate();
  const deck = decks.find(d => d.id === deckId);

  const [sessionCards, setSessionCards] = useState<Card[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isFinished, setIsFinished] = useState(false);

  useEffect(() => {
    if (deck) {
      const due = deck.cards.filter(isDue).sort((a, b) => a.nextReview - b.nextReview);
      setSessionCards(due);
    }
  }, [deck]);

  if (!deck) return <div>Baralho não encontrado.</div>;

  if (sessionCards.length === 0 && !isFinished) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-gray-50 safe-bottom">
        <div className="bg-green-100 p-8 rounded-full mb-8 shadow-sm">
          <GraduationCap className="w-16 h-16 text-green-600" />
        </div>
        <h2 className="text-3xl font-bold text-gray-900 text-center mb-2">Tudo em dia!</h2>
        <p className="text-gray-500 text-center mb-12 max-w-xs leading-relaxed">Você revisou todas as cartas pendentes deste baralho. Ótimo trabalho.</p>
        <Link to="/" className="bg-gray-900 text-white px-10 py-4 rounded-2xl font-bold shadow-xl active:scale-95 transition-transform w-full max-w-xs text-center">
          Voltar ao Início
        </Link>
      </div>
    );
  }

  if (isFinished) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-gray-50 safe-bottom">
         <div className="bg-blue-100 p-8 rounded-full mb-8 animate-bounce shadow-sm">
          <Sparkles className="w-16 h-16 text-blue-600" />
        </div>
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Sessão Concluída!</h2>
        <p className="text-gray-500 text-center mb-12 max-w-xs">Continue assim. A constância é a chave para o aprendizado.</p>
        <Link to="/" className="bg-blue-600 text-white px-10 py-4 rounded-2xl font-bold shadow-xl shadow-blue-200 active:scale-95 transition-transform w-full max-w-xs text-center">
          Meus Baralhos
        </Link>
      </div>
    );
  }

  const currentCard = sessionCards[currentIndex];

  const handleRate = (grade: ReviewGrade) => {
    const updatedCard = calculateNextReview(currentCard, grade);
    onUpdateCard(deck.id, updatedCard);
    
    setIsFlipped(false);
    setTimeout(() => {
      if (currentIndex < sessionCards.length - 1) {
        setCurrentIndex(prev => prev + 1);
      } else {
        setIsFinished(true);
      }
    }, 200);
  };

  // Helper simulates the calculation to show preview on buttons
  const getNextIntervalPreview = (grade: ReviewGrade) => {
    const next = calculateNextReview(currentCard, grade);
    const days = next.interval;
    
    // If less than 1 day (approx), show minutes. 0.0007 is 1 min, 0.04 is 1 hour.
    if (days < 0.04) {
        return Math.round(days * 24 * 60) + 'm';
    }
    if (days < 1) {
        return Math.round(days * 24) + 'h';
    }
    return Math.round(days) + 'd';
  };

  return (
    <div className="h-screen bg-gray-100 flex flex-col overflow-hidden safe-top">
      <header className="px-4 py-3 flex items-center justify-between bg-gray-100 z-10">
        <button onClick={() => navigate('/')} className="w-10 h-10 flex items-center justify-center rounded-full bg-white text-gray-600 shadow-sm active:scale-90 transition">
          <X className="w-5 h-5" />
        </button>
        <div className="flex flex-col items-center">
           <span className="text-xs font-bold tracking-widest text-gray-400 uppercase">REVISÃO</span>
           <span className="text-xs font-medium text-gray-500">{currentIndex + 1} de {sessionCards.length}</span>
        </div>
        <div className="w-10" /> 
      </header>

      <div className="px-6 pb-2">
        <ProgressBar current={currentIndex} total={sessionCards.length} />
      </div>

      <main className="flex-1 flex flex-col p-6 items-center max-w-md mx-auto w-full overflow-hidden justify-center relative">
        <Flashcard 
          card={currentCard} 
          isFlipped={isFlipped} 
          onFlip={() => setIsFlipped(!isFlipped)} 
        />
      </main>

      <footer className="bg-white/90 backdrop-blur-xl border-t border-gray-200 p-4 safe-bottom z-20">
        {!isFlipped ? (
          <button 
            onClick={() => setIsFlipped(true)}
            className="w-full bg-blue-600 text-white font-bold text-lg py-4 rounded-2xl shadow-lg shadow-blue-200 active:scale-[0.98] transition-all"
          >
            Mostrar Resposta
          </button>
        ) : (
          <div className="grid grid-cols-4 gap-3 h-20">
            <button 
              onClick={() => handleRate(ReviewGrade.AGAIN)}
              className="flex flex-col items-center justify-center bg-red-100 text-red-700 rounded-2xl active:scale-95 transition-transform"
            >
              <span className="font-bold text-sm">Errei</span>
              <span className="text-[10px] opacity-60 font-mono uppercase mt-1">{getNextIntervalPreview(ReviewGrade.AGAIN)}</span>
            </button>
            <button 
              onClick={() => handleRate(ReviewGrade.HARD)}
              className="flex flex-col items-center justify-center bg-orange-100 text-orange-700 rounded-2xl active:scale-95 transition-transform"
            >
              <span className="font-bold text-sm">Difícil</span>
              <span className="text-[10px] opacity-60 font-mono uppercase mt-1">{getNextIntervalPreview(ReviewGrade.HARD)}</span>
            </button>
            <button 
              onClick={() => handleRate(ReviewGrade.GOOD)}
              className="flex flex-col items-center justify-center bg-blue-100 text-blue-700 rounded-2xl active:scale-95 transition-transform"
            >
              <span className="font-bold text-sm">Bom</span>
              <span className="text-[10px] opacity-60 font-mono uppercase mt-1">{getNextIntervalPreview(ReviewGrade.GOOD)}</span>
            </button>
            <button 
              onClick={() => handleRate(ReviewGrade.EASY)}
              className="flex flex-col items-center justify-center bg-green-100 text-green-700 rounded-2xl active:scale-95 transition-transform"
            >
              <span className="font-bold text-sm">Fácil</span>
              <span className="text-[10px] opacity-60 font-mono uppercase mt-1">{getNextIntervalPreview(ReviewGrade.EASY)}</span>
            </button>
          </div>
        )}
      </footer>
    </div>
  );
};

// --- Protected Route Component ---
interface ProtectedRouteProps {
  user: User | null;
  children: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ user, children }) => {
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
};

// --- Main App Shell ---

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  
  // Carrega a sessão ao iniciar
  useEffect(() => {
    const session = authService.getSession();
    if (session) setUser(session);
  }, []);

  // Carrega baralhos específicos do usuário. 
  // A chave do localStorage muda dinamicamente com base no ID do usuário.
  const deckStorageKey = user ? `flashmind_decks_${user.id}` : 'temp_decks';
  const [decks, setDecks] = useLocalStorage<Deck[]>(deckStorageKey, []);

  const addDeck = (newDeck: Deck) => {
    setDecks(prev => [newDeck, ...prev]);
  };

  const addCardToDeck = (deckId: string, front: string, back: string) => {
    const newCard: Card = {
      id: Date.now().toString(36) + Math.random().toString(36).substr(2),
      front,
      back,
      nextReview: Date.now(),
      interval: 0,
      repetition: 0,
      efactor: 2.5
    };

    setDecks(prevDecks => prevDecks.map(deck => {
      if (deck.id !== deckId) return deck;
      return {
        ...deck,
        cards: [newCard, ...deck.cards]
      };
    }));
  };

  const deleteDeck = (id: string) => {
    if (confirm('Tem certeza que deseja excluir este baralho?')) {
      setDecks(prev => prev.filter(d => d.id !== id));
    }
  };

  const updateCard = (deckId: string, updatedCard: Card) => {
    setDecks(prevDecks => prevDecks.map(deck => {
      if (deck.id !== deckId) return deck;
      return {
        ...deck,
        cards: deck.cards.map(card => card.id === updatedCard.id ? updatedCard : card)
      };
    }));
  };

  const handleLogout = () => {
    authService.logout();
    setUser(null);
  };

  return (
    <HashRouter>
      <Routes>
        <Route path="/login" element={<Login onLogin={setUser} />} />
        <Route path="/register" element={<Register onLogin={setUser} />} />
        
        <Route path="/" element={
          <ProtectedRoute user={user}>
            <Home decks={decks} user={user!} onLogout={handleLogout} onDeleteDeck={deleteDeck} />
          </ProtectedRoute>
        } />
        
        <Route path="/create" element={
          <ProtectedRoute user={user}>
            <CreateDeck user={user!} onAddDeck={addDeck} />
          </ProtectedRoute>
        } />

        <Route path="/deck/:deckId" element={
          <ProtectedRoute user={user}>
            <DeckDetails decks={decks} onAddCard={addCardToDeck} />
          </ProtectedRoute>
        } />
        
        <Route path="/study/:deckId" element={
          <ProtectedRoute user={user}>
            <StudySession decks={decks} onUpdateCard={updateCard} />
          </ProtectedRoute>
        } />
      </Routes>
    </HashRouter>
  );
};

export default App;