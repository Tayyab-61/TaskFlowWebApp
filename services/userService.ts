import { User } from '@/types';
import usersData from '@/mock/users.json';

const delay = (ms: number) => new Promise((res) => setTimeout(res, ms));

let users: User[] = [...(usersData as User[])];

export const userService = {
  async getUsers(): Promise<User[]> {
    await delay(300);
    return [...users];
  },

  async getUserById(id: string): Promise<User> {
    await delay(200);
    const user = users.find((u) => u.id === id);
    if (!user) throw new Error('User not found');
    return user;
  },

  addUser(user: User): void {
    users.push(user);
  },
};
