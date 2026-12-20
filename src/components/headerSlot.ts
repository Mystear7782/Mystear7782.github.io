import { createContext } from 'react'

/**
 * ヘッダー左上の「戻る」を差し込む場所。
 * undefined = AppLayout の外（その場に描画する）、null = まだ用意できていない。
 */
export const HeaderSlotContext = createContext<HTMLElement | null | undefined>(undefined)
