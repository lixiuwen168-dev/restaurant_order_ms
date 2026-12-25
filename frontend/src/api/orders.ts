import { api } from './client'
import type { Order, OrderLine, OrderStatus } from '../types/api'

export interface CreateOrderPayload {
  orderType: 'DINE_IN' | 'TAKEAWAY'
  tableId?: number | null
  discountAmount?: number
  notes?: string
  items: OrderLine[]
}

export async function createOrder(payload: CreateOrderPayload): Promise<Order> {
  const response = await api.post<Order>('/orders', payload)
  return response.data
}

export async function listOrders(statuses?: OrderStatus[]): Promise<Order[]> {
  const params = statuses && statuses.length > 0 ? { status: statuses.join(',') } : undefined
  const response = await api.get<Order[]>('/orders', { params })
  return response.data
}

export async function listMyOrders(): Promise<Order[]> {
  const response = await api.get<Order[]>('/orders/mine')
  return response.data
}

export async function getOrderById(id: number | string): Promise<Order> {
  const response = await api.get<Order>(`/orders/${id}`)
  return response.data
}

export async function updateOrderStatus(id: number, status: OrderStatus): Promise<Order> {
  const response = await api.patch<Order>(`/orders/${id}/status`, { status })
  return response.data
}

export async function markOrderPaid(id: number): Promise<Order> {
  const response = await api.patch<Order>(`/orders/${id}/pay`)
  return response.data
}
