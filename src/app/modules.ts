import {
  Baby,
  BookOpen,
  CalendarDays,
  CircleDollarSign,
  FolderKanban,
  Home,
  Image,
  Plane,
  Soup,
  Star,
  StickyNote,
  Sun,
  Target,
  Trophy,
  Users,
  type LucideIcon,
} from 'lucide-react'

export type ModuleDef = {
  id: string
  name: string
  path: string
  icon: LucideIcon
  group: 'Planejar' | 'Vida em casa' | 'Sonhos'
  /** pode ser desligado no perfil */
  optional?: boolean
  hint: string
}

export const MODULES: ModuleDef[] = [
  { id: 'hoje', name: 'Hoje', path: '/', icon: Sun, group: 'Planejar', hint: 'Seu dia num olhar' },
  { id: 'semana', name: 'Semana', path: '/semana', icon: CalendarDays, group: 'Planejar', hint: 'Tarefas, foco e hábitos' },
  { id: 'projetos', name: 'Projetos', path: '/projetos', icon: FolderKanban, group: 'Planejar', optional: true, hint: 'Kanban dos seus planos' },
  { id: 'notas', name: 'Notas', path: '/notas', icon: StickyNote, group: 'Planejar', optional: true, hint: 'Ideias soltas' },
  { id: 'cardapio', name: 'Cardápio', path: '/cardapio', icon: Soup, group: 'Vida em casa', optional: true, hint: 'Refeições e lista de compras' },
  { id: 'criancas', name: 'Rotina das crianças', path: '/criancas', icon: Baby, group: 'Vida em casa', optional: true, hint: 'Agenda dos pequenos' },
  { id: 'casa', name: 'Casa', path: '/casa', icon: Home, group: 'Vida em casa', optional: true, hint: 'Limpeza e manutenção' },
  { id: 'financas', name: 'Finanças', path: '/financas', icon: CircleDollarSign, group: 'Vida em casa', optional: true, hint: 'Orçamento e gastos' },
  { id: 'viagens', name: 'Viagens', path: '/viagens', icon: Plane, group: 'Vida em casa', optional: true, hint: 'Mala, roteiro e orçamento' },
  { id: 'pessoas', name: 'Minhas pessoas', path: '/pessoas', icon: Users, group: 'Vida em casa', optional: true, hint: 'Aniversários e presentes' },
  { id: 'metas', name: 'Metas', path: '/metas', icon: Target, group: 'Sonhos', optional: true, hint: 'Roda da vida e passos' },
  { id: 'vision', name: 'Vision board', path: '/vision-board', icon: Image, group: 'Sonhos', optional: true, hint: 'Suas imagens do ano' },
  { id: 'bucket', name: 'Bucket list', path: '/bucket-list', icon: Star, group: 'Sonhos', optional: true, hint: 'Sonhos para a vida' },
  { id: 'desafios', name: 'Desafios', path: '/desafios', icon: Trophy, group: 'Sonhos', optional: true, hint: 'Pequenas sequências' },
  { id: 'biblioteca', name: 'Biblioteca', path: '/biblioteca', icon: BookOpen, group: 'Sonhos', optional: true, hint: 'Sua estante' },
]

export const GROUPS = ['Planejar', 'Vida em casa', 'Sonhos'] as const
