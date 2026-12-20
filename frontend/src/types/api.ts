export type Role = 'ADMIN' | 'MANAGER' | 'WAITER' | 'KITCHEN' | 'CUSTOMER'
export type OrderStatus = 'PENDING' | 'PREPARING' | 'READY' | 'SERVED' | 'CANCELLED'
export type TableStatus = 'AVAILABLE' | 'OCCUPIED' | 'RESERVED'

export interface MenuItem { id: number; name: string; description?: string; price: number; imageUrl?: string; available: boolean; stockQuantity: number | null; allergens: string[]; dietaryTags: string[] }
export interface MenuCategory { id: number; name: string; displayOrder: number; items: MenuItem[] }
export interface OrderLine { menuItemId: number; quantity: number; specialInstructions?: string }
export interface OrderItemView { menuItemId: number; name: string; quantity: number; unitPrice: number; specialInstructions?: string }
export interface Order { id: number; tableId: number | null; tableNumber: number | null; customerId: number | null; orderType: 'DINE_IN' | 'TAKEAWAY'; status: OrderStatus; paymentStatus: 'UNPAID' | 'PAID'; discountAmount: number; totalAmount: number; notes: string | null; createdAt: string; updatedAt: string; items: OrderItemView[] }
export interface AuthUser { id: number; email: string; role: Role }
export interface AuthResponse { token: string; expiresInSeconds: number; userId: number; name: string; email: string; role: Role }
