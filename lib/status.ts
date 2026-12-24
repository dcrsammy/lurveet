export const steps = ['paid', 'packed', 'sent', 'delivered']
export const label = (s: string) => ({ paid: 'Paid', packed: 'Packed', sent: 'Shipped', delivered: 'Delivered', cancelled: 'Cancelled', pending: 'Awaiting payment' } as Record<string, string>)[s] ?? s
