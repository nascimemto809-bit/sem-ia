import { User } from '../types';
import { v4 as uuidv4 } from 'uuid';

const USERS_KEY = 'flashmind_users';
const SESSION_KEY = 'flashmind_session';

export const authService = {
  // Obter todos os usuários
  getUsers: (): User[] => {
    const usersStr = localStorage.getItem(USERS_KEY);
    return usersStr ? JSON.parse(usersStr) : [];
  },

  // Registrar novo usuário
  register: (name: string, email: string, pass: string): Promise<User> => {
    return new Promise((resolve, reject) => {
      setTimeout(() => { // Simula delay de rede
        const users = authService.getUsers();
        
        if (users.find(u => u.email === email)) {
          reject(new Error('E-mail já cadastrado.'));
          return;
        }

        const newUser: User = {
          id: uuidv4(),
          name,
          email,
          password: pass // Em app real, usar hash
        };

        users.push(newUser);
        localStorage.setItem(USERS_KEY, JSON.stringify(users));
        authService.createSession(newUser);
        resolve(newUser);
      }, 800);
    });
  },

  // Login
  login: (email: string, pass: string): Promise<User> => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const users = authService.getUsers();
        const user = users.find(u => u.email === email && u.password === pass);

        if (user) {
          authService.createSession(user);
          resolve(user);
        } else {
          reject(new Error('E-mail ou senha inválidos.'));
        }
      }, 800);
    });
  },

  // Sessão
  createSession: (user: User) => {
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  },

  getSession: (): User | null => {
    const sessionStr = localStorage.getItem(SESSION_KEY);
    return sessionStr ? JSON.parse(sessionStr) : null;
  },

  logout: () => {
    localStorage.removeItem(SESSION_KEY);
  }
};