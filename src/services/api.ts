import type { Meeting, User } from '../App';

const API_BASE_URL = 'http://localhost:5045/api'; // Change this to your backend URL

// Users API
export const userService = {
  async getAll(): Promise<User[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/users`);
      if (!response.ok) throw new Error('Failed to fetch users');
      const users = await response.json();
      return users;
    } catch (error) {
      console.error('Error fetching users:', error);
      return [];
    }
  },

  async get(id: string): Promise<User | null> {
    try {
      const response = await fetch(`${API_BASE_URL}/users/${id}`);
      if (!response.ok) throw new Error('Failed to fetch user');
      return await response.json();
    } catch (error) {
      console.error('Error fetching user:', error);
      return null;
    }
  },

  async create(user: User): Promise<User | null> {
    try {
      const response = await fetch(`${API_BASE_URL}/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(user),
      });
      if (!response.ok) throw new Error('Failed to create user');
      return await response.json();
    } catch (error) {
      console.error('Error creating user:', error);
      return null;
    }
  },

  async update(id: string, user: User): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE_URL}/users/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(user),
      });
      return response.ok;
    } catch (error) {
      console.error('Error updating user:', error);
      return false;
    }
  },

  async delete(id: string): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE_URL}/users/${id}`, {
        method: 'DELETE',
      });
      return response.ok;
    } catch (error) {
      console.error('Error deleting user:', error);
      return false;
    }
  },
};

// Meetings API
export const meetingService = {
  async getAll(): Promise<Meeting[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/meetings`);
      if (!response.ok) throw new Error('Failed to fetch meetings');
      return await response.json();
    } catch (error) {
      console.error('Error fetching meetings:', error);
      return [];
    }
  },

  async get(id: string): Promise<Meeting | null> {
    try {
      const response = await fetch(`${API_BASE_URL}/meetings/${id}`);
      if (!response.ok) throw new Error('Failed to fetch meeting');
      return await response.json();
    } catch (error) {
      console.error('Error fetching meeting:', error);
      return null;
    }
  },

  async create(meeting: Meeting): Promise<Meeting | null> {
    try {
      const response = await fetch(`${API_BASE_URL}/meetings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(meeting),
      });
      if (!response.ok) throw new Error('Failed to create meeting');
      return await response.json();
    } catch (error) {
      console.error('Error creating meeting:', error);
      return null;
    }
  },

  async update(id: string, meeting: Meeting): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE_URL}/meetings/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(meeting),
      });
      return response.ok;
    } catch (error) {
      console.error('Error updating meeting:', error);
      return false;
    }
  },

  async delete(id: string): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE_URL}/meetings/${id}`, {
        method: 'DELETE',
      });
      return response.ok;
    } catch (error) {
      console.error('Error deleting meeting:', error);
      return false;
    }
  },

  async getByOwner(owner: string): Promise<Meeting[]> {
    try {
      const response = await fetch(`${API_BASE_URL}/meetings/by-owner/${owner}`);
      if (!response.ok) throw new Error('Failed to fetch meetings');
      return await response.json();
    } catch (error) {
      console.error('Error fetching meetings by owner:', error);
      return [];
    }
  },
};
