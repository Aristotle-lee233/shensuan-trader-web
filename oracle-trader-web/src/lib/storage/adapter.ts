// ============================================================
// 存储抽象层
// 默认 LocalStorage 实现；将来可替换为 Supabase
// ============================================================

import type { Account, Position, Order, DivinationLog, PnLSnapshot } from '../types'

export interface StorageAdapter {
  // Account
  listAccounts(): Promise<Account[]>
  getAccount(id: string): Promise<Account | null>
  saveAccount(account: Account): Promise<void>
  deleteAccount(id: string): Promise<void>

  // Position
  getPositions(accountId: string): Promise<Position[]>
  upsertPosition(position: Position): Promise<void>
  deletePosition(accountId: string, symbol: string): Promise<void>

  // Order
  getOrders(accountId: string, limit?: number): Promise<Order[]>
  saveOrder(order: Order): Promise<void>

  // Divination
  getDivinations(accountId: string, limit?: number): Promise<DivinationLog[]>
  saveDivination(log: DivinationLog): Promise<void>

  // PnL
  getPnLHistory(accountId: string, limit?: number): Promise<PnLSnapshot[]>
  savePnLSnapshot(snap: PnLSnapshot): Promise<void>
}
