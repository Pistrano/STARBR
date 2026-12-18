export interface Draft { id: string; title: string; genre: string; quality: number }
export interface Release extends Draft { producer: string; cover: string; week: number; streams: number; total: number; kind?: string; tracks?: string[] }
export interface Plan { producer: number; cover: number; promo: number }
