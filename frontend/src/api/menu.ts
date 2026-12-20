import { api } from './client'
import type { MenuCategory } from '../types/api'

export async function getMenu(): Promise<MenuCategory[]> {
  const response = await api.get<MenuCategory[]>('/menu')
  return response.data
}
