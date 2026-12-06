
import { supabase } from '../lib/supabase'

export async function getNotes() {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Please sign in first')

  const { data, error } = await supabase
    .from('notes')
    .select('*')
    .eq('user_id', user.id)
    .order('updated_at', { ascending: false })

  if (error) throw error
  return data
}

export async function createNote(note) {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Please sign in first')

  const { data, error } = await supabase
    .from('notes')
    .insert({
      ...note,
      user_id: user.id,
    })
    .select()
    .single()

  if (error) throw error
  return data
}

export async function updateNote(id, updates) {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Please sign in first')

  const { data, error } = await supabase
    .from('notes')
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .eq('user_id', user.id)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function deleteNote(id) {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Please sign in first')

  const { error } = await supabase
    .from('notes')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) throw error
}

async function getCurrentUser() {
  const { data: { user }, error } = await supabase.auth.getUser()
  if (error) throw error
  if (!user) throw new Error('Please sign in first')
  return user
}

export async function getFolders() {
  const user = await getCurrentUser()
  const { data, error } = await supabase
    .from('folders')
    .select('*')
    .eq('user_id', user.id)
    .order('name', { ascending: true })

  if (error) throw error
  return data
}

export async function createFolder(name) {
  const user = await getCurrentUser()
  const { data, error } = await supabase
    .from('folders')
    .insert({ name, user_id: user.id })
    .select()
    .single()

  if (error) throw error
  return data
}

export async function renameFolder(id, name) {
  const user = await getCurrentUser()
  const { data, error } = await supabase
    .from('folders')
    .update({ name })
    .eq('id', id)
    .eq('user_id', user.id)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function deleteFolder(id) {
  const user = await getCurrentUser()
  const { error } = await supabase
    .from('folders')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) throw error
}
