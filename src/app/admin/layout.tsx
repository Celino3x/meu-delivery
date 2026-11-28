import Link from 'next/link'
import { Package, Palette, Clock, LogOut, Tag, UtensilsCrossed, Ticket, Truck, Image as ImageIcon } from 'lucide-react'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  // Verifica se o usuário está logado no servidor
  const session = await getServerSession(authOptions)

  // Se não estiver logado, redireciona para a tela de login
  if (!session) {
    redirect('/login')
  }

  return (
    <div className="flex min-h-screen bg-[#F6F6F8] text-[#0F0F12]">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-[#EFEFF3] p-6 hidden md:flex flex-col">
        <div className="flex items-center gap-3 mb-10">
          <div className="w-8 h-8 rounded-lg bg-[#0F0F12] text-white flex items-center justify-center font-bold text-sm">D</div>
          <strong className="font-extrabold tracking-tight">Delivery Admin</strong>
        </div>
        
        <nav className="flex flex-col gap-2 flex-1">
          <Link href="/admin" className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-[#F6F6F8] text-[#5A5A66] font-medium text-sm transition-colors">
            <Clock size={18} /> Dashboard
          </Link>
          <Link href="/admin/cardapio" className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-[#F6F6F8] text-[#5A5A66] font-medium text-sm transition-colors">
            <Package size={18} /> Cardápio
          </Link>
          <Link href="/admin/categorias" className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-[#F6F6F8] text-[#5A5A66] font-medium text-sm transition-colors">
            <Tag size={18} /> Categorias
          </Link>
          <Link href="/admin/construtor" className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-[#F6F6F8] text-[#5A5A66] font-medium text-sm transition-colors">
            <UtensilsCrossed size={18} /> Construtor
          </Link>
          <Link href="/admin/aparencia" className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-[#F6F6F8] text-[#5A5A66] font-medium text-sm transition-colors">
            <Palette size={18} /> Aparência
          </Link>
          <Link href="/admin/banners" className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-[#F6F6F8] text-[#5A5A66] font-medium text-sm transition-colors">
            <ImageIcon size={18} /> Banners
          </Link>
          <Link href="/admin/entregas" className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-[#F6F6F8] text-[#5A5A66] font-medium text-sm transition-colors">
            <Truck size={18} /> Taxas de Entrega
          </Link>
          <Link href="/admin/cupons" className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-[#F6F6F8] text-[#5A5A66] font-medium text-sm transition-colors">
            <Ticket size={18} /> Cupons
          </Link>
        </nav>

        <div className="mt-auto border-t border-[#EFEFF3] pt-4">
          <p className="text-xs text-[#5A5A66] px-3 mb-2 font-medium">Logado como:</p>
          <p className="text-sm px-3 mb-4 font-bold text-[#0F0F12]">{session.user?.name || 'Admin'}</p>
          <a href="/api/auth/signout" className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-red-50 hover:text-red-500 text-[#5A5A66] font-medium text-sm transition-colors">
            <LogOut size={18} /> Sair
          </a>
        </div>
      </aside>

      {/* Conteúdo Principal */}
      <main className="flex-1 p-8 overflow-y-auto">
        {children}
      </main>
    </div>
  )
}