import { en, type Lang, type Pack } from './en'
import { ru } from './ru'
import { uz } from './uz'
import { zh } from './zh'

export const PACKS: Record<Exclude<Lang, 'zhuz'>, Pack> = { en, uz, ru, zh }
export const primaryPack = (l: Lang) => PACKS[l === 'zhuz' ? 'zh' : l]
export const secondaryPack = (l: Lang) => (l === 'zhuz' ? PACKS.uz : null)
