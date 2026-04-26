import { createClient as createBrowserClient } from '../components/supabase/client';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { User } from '@supabase/supabase-js';

export interface IUserLink {
  id: string;
  label: string;
  url: string;
}

export interface IUser {
  id: string;
  email: string;
  name: string;
  description: string;
  avatar: string;
  created_at: Date;
  updated_at: Date;
  links: IUserLink[];
  provider: 'google' | 'github' | 'email';
}

export const users = {
  // Bug 1 fixed: PGRST116 now returns null instead of throwing
  async getUser(id: string, supabase: SupabaseClient = createBrowserClient()) {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      console.log('getUser error:', JSON.stringify(error));
      if (error.code === 'PGRST116') return null;
      throw error;
    }

    return data as IUser | null;
  },

  // Bug 2 fixed: PGRST116 guard moved out of the error block (was nested wrong)
  async createUser(user: Partial<IUser>, supabase: SupabaseClient = createBrowserClient()) {
    console.log('Attempting to create user:', JSON.stringify(user, null, 2));
    const { data, error } = await supabase
      .from('users')
      .insert([user])
      .select()
      .single();

    if (error) throw error;

    return data as IUser;
  },

  // Now works correctly: getUser returns null on missing row,
  // so captureUserDetails no longer needs the .catch() workaround
  async captureUserDetails(authUser: User) {
    const existingUser = await this.getUser(authUser.id);
    if (existingUser) return existingUser;

    const provider = authUser.app_metadata.provider as IUser['provider'];

    const newUser: Partial<IUser> = {
      id: authUser.id,
      email: authUser.email!,
      name: authUser.user_metadata.full_name || authUser.email!.split('@')[0],
      avatar: authUser.user_metadata.avatar_url || '',
      description: '',
      provider,
      links: [],
    };

    return await this.createUser(newUser);
  },

  async updateUser(id: string, updates: Partial<IUser>, supabase: SupabaseClient = createBrowserClient()) {
    const { data, error } = await supabase
      .from('users')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data as IUser;
  },

  async updateProfile(
    userId: string,
    updates: Partial<Omit<IUser, 'id' | 'email' | 'provider'>>,
    supabase: SupabaseClient = createBrowserClient()
  ) {
    const { error } = await supabase
      .from('users')
      .update(updates)
      .eq('id', userId);

    if (error) throw error;

    const metadata: { avatar_url?: string; full_name?: string } = {};

    if (updates.avatar !== undefined) metadata.avatar_url = updates.avatar;
    if (updates.name !== undefined) metadata.full_name = updates.name;

    if (Object.keys(metadata).length > 0) {
      const { error: authError } = await supabase.auth.updateUser({
        data: metadata,
      });

      if (authError) {
        console.error('Failed to update auth user metadata:', authError);
      }
    }
  },
};