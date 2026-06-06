import { User, LoginCredentials, RegisterData } from '@/types';
import usersData from '@/mock/users.json';

const delay = (ms: number) => new Promise((res) => setTimeout(res, ms));

// In-memory user store so newly registered users survive the session
let users: User[] = [...(usersData as User[])];

export const authService = {
  async login(email: string, password: string): Promise<{ user: User; token: string }> {
    await delay(600);
    const user = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!user) throw new Error('No account found with that email address');
    // Any password works for demo accounts
    void password;
    const token = `mock-jwt-${user.id}-${Date.now()}`;
    return { user, token };
  },

  async register(data: RegisterData): Promise<{ user: User; token: string }> {
    await delay(800);
    const exists = users.find((u) => u.email.toLowerCase() === data.email.toLowerCase());
    if (exists) throw new Error('An account with that email already exists');
    const newUser: User = {
      id: `u${Date.now()}`,
      name: data.name,
      email: data.email,
      role: 'member',
      avatar: '',
      createdAt: new Date().toISOString(),
    };
    users.push(newUser);
    const token = `mock-jwt-${newUser.id}-${Date.now()}`;
    return { user: newUser, token };
  },

  async forgotPassword(email: string): Promise<{ message: string }> {
    await delay(500);
    const user = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!user) throw new Error('No account found with that email address');
    return { message: `Password reset link sent to ${email}` };
  },

  getUsers(): User[] {
    return users;
  },
};
