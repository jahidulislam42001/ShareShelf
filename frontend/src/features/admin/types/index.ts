import type { Area, AreaType, JoinPolicy } from '@/shared/types/domain';

export interface AdminArea extends Area { joinPolicy: JoinPolicy; rules: string[]; neighborIds: string[] }
export interface AreaRequest { name: string; type: AreaType; parentId: string | null; description: string; joinPolicy: JoinPolicy; rules: string[]; latitude: number | null; longitude: number | null }
