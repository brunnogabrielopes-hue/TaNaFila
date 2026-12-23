import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent, FormEvent, ReactNode } from 'react'

const assetPathPrefix = '/assets'
const icons = {
  mark: 'f2ec5ba4b2bceb96.svg', hero: '4e79864983e75847.svg', auth: '5c52a4e4a3be003b.svg',
  arrow: 'd0d106a9db2b473e.svg', back: 'ddee867f4e6f4891.svg', clock: 'f06e875c9f8ed84b.svg',
  phone: 'e3d8231ceb28f39d.svg', eye: 'd81c11985a116218.svg', mail: '9b40d80455a817da.svg', person: 'dafff7b27a5ab083.svg',
  dot: '3a1e53d400d85895.svg', star: '0f0e2e036f3233a4.svg', home: '5f66b40f25ebd066.svg', list: '7a77a13e6711e7ff.svg',
  bell: '792bccbbc17d7ec6.svg', profile: 'a1fa330e520e61a0.svg', detailStar: '71584490ce86276c.svg',
  pin: '4dd55d468c331909.svg', external: '918e9732c302e194.svg', detailClock: 'e17aa90324bfba98.svg',
  detailPhone: 'addefb5e78d36333.svg', people: 'b3f9805307073064.svg', zap: '36390b990b32db33.svg',
  selected: '89e6a18179d4dfa2.svg', scissors: '2c9fa5ba7748eac7.svg', noteClock: '0508a346bba2df57.svg',
  summaryScissors: 'ab1ef7e984e69dcc.svg', noteBell: '3db5e6e89db899b4.svg', check: 'dfea56b01d610ff2.svg',
  coffee: '1a8f524d46d32163.svg', storyList: '0aac643de262443b.svg', ring: 'cdc6f874acedbdf4.svg',
}
type IconName = keyof typeof icons
type Page = 'welcome' | 'tour' | 'login' | 'signup' | 'shop' | 'service' | 'barber' | 'confirm' | 'businessLogin' | 'business' | 'barberForm' | 'editProfile' | 'history' | 'devLogin' | 'dev' | 'barberLogin' | 'barberArea' | Tab
type Tab = 'home' | 'queues' | 'notifications' | 'profile'
type ModalName = 'filter' | 'location' | 'recover' | 'cancel' | 'businessCancel' | 'logout' | 'rate' | 'security' | 'help'
type Status = 'waiting' | 'called' | 'serving' | 'done' | 'cancelled'
type Ticket = { id: number; shopId: number; barber: number | null; status: Status; time: number; service: string; customer?: string; arriving?: boolean; rating?: number }
type Alert = { message: string; time: number }
type BusinessTab = 'dashboard' | 'line' | 'team' | 'history' | 'settings'
type TeamMember = {
  name: string; description: string; available: boolean; image?: string
  email?: string; salt?: string; digest?: string
  lunch?: { start: string; end: string }; lunchLocked?: boolean; owner?: boolean
}
const minutesOf = (time: string) => { const [hours, minutes] = time.split(':').map(Number); return hours * 60 + minutes }
const onLunch = (member: TeamMember | undefined, at: number) => {
  if (!member?.lunch) return false
  const date = new Date(at)
  const now = date.getHours() * 60 + date.getMinutes()
  return now >= minutesOf(member.lunch.start) && now < minutesOf(member.lunch.end)
}
type Hours = { label: string; open: string; close: string; closed: boolean }
type BusinessSettings = { avgMinutes: number; maxQueue: number; autoNotify: boolean; hours: Hours[] }
const weekDays = ['Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado', 'Domingo']
const defaultSettings: BusinessSettings = { avgMinutes: 25, maxQueue: 20, autoNotify: true, hours: weekDays.map((label, index) => ({ label, open: '09:00', close: '19:00', closed: index === 6 })) }
type BusinessCredentials = { email: string; salt: string; digest: string }
type Shop = { id: number; name: string; image: string; distance: string; score: string; reviews: number; wait: number; count: number; address: string; phone: string; area: string; open?: boolean; photos?: string[]; about?: string; instagram?: string; amenities?: string[] }

const initialShops: Shop[] = [
  { id: 0, name: 'Barbearia Alvorada', image: 'd344af4da06c6b18.png', distance: '800 m', score: '4,9', reviews: 128, wait: 25, count: 3, address: 'Rua Domingos de Morais, 820', phone: '(11) 3456-7890', area: 'Vila Mariana', photos: ['d344af4da06c6b18.png'], about: 'Cortes clássicos e modernos em um ambiente tranquilo, com atendimento por fila virtual.', amenities: ['Wi-Fi', 'Café', 'Aceita cartão', 'Aceita Pix'] },
  { id: 1, name: 'Barbearia Central', image: 'b59649f19154bdbe.png', distance: '1,2 km', score: '4,8', reviews: 96, wait: 40, count: 5, address: 'Rua Vergueiro, 2.126', phone: '(11) 3456-7812', area: 'Vila Mariana', photos: ['b59649f19154bdbe.png'], about: 'Barbearia de bairro com equipe experiente e horário estendido.', amenities: ['Ar-condicionado', 'Estacionamento', 'Aceita cartão'] },
]
type SystemMode = 'qa' | 'marketplace' | 'exclusive'
type SystemConfig = { mode: SystemMode; exclusiveShopId: number | null }
const systemModes: { id: SystemMode; title: string; text: string }[] = [
  { id: 'qa', title: 'QA (testes)', text: 'Barbearias de demonstração e ferramentas para simular a fila. Mostra o aviso "Ambiente de testes".' },
  { id: 'marketplace', title: 'Marketplace', text: 'Vários clientes e várias barbearias. O cliente escolhe a barbearia na lista. Aparecem só as barbearias cadastradas.' },
  { id: 'exclusive', title: 'App exclusivo', text: 'Vários clientes e uma única barbearia. O cliente já abre direto na barbearia, sem lista de outras.' },
]
const configKey = 'tanafila:config'
const maxPhotos = 10
const amenityOptions = ['Wi-Fi', 'Café', 'Estacionamento', 'Ar-condicionado', 'Acessibilidade', 'Aceita cartão', 'Aceita Pix']
const devAccessCode: string = import.meta.env.VITE_DEV_ACCESS_CODE ?? (import.meta.env.DEV ? 'tanafila-dev' : '')
const isMode = (value: unknown): value is SystemMode => value === 'qa' || value === 'marketplace' || value === 'exclusive'

function loadConfig(): SystemConfig {
  const fallback: SystemConfig = { mode: isMode(import.meta.env.VITE_APP_MODE) ? import.meta.env.VITE_APP_MODE : 'qa', exclusiveShopId: null }
  try {
    const saved = JSON.parse(localStorage.getItem(configKey) ?? 'null')
    if (saved && isMode(saved.mode)) return { mode: saved.mode, exclusiveShopId: typeof saved.exclusiveShopId === 'number' ? saved.exclusiveShopId : null }
  } catch {
    // armazenamento indisponível ou conteúdo inválido: usa o padrão
  }
  return fallback
}

const shopPhotos = (shop: Shop) => shop.photos?.length ? shop.photos : shop.image ? [shop.image] : []

const services = [
  { name: 'Corte de cabelo', detail: 'Corte e finalização', duration: 30 },
  { name: 'Barba', detail: 'Aparar e desenhar a barba', duration: 20 },
  { name: 'Corte + barba', detail: 'Atendimento completo', duration: 45 },
]
const demoCustomers = ['Mariana Lima', 'Pedro Alves', 'Camila Rocha', 'Bruno Ribeiro']
const barbers = [
  { name: 'Rafael Costa', description: 'Degradê e corte clássico', image: '489732964c491c16.png', extra: 0 },
  { name: 'Lucas Santos', description: 'Barba e corte na tesoura', image: '5baba9770a71ff79.png', extra: 10 },
]
const scenes = [
  { title: 'Espere de onde quiser', description: 'Acompanhe sua posição sem precisar permanecer na barbearia.', benefit: 'Seu lugar está guardado', detail: 'Aproveite o tempo do seu jeito.', icon: 'coffee', layers: [
    ['2d01e7b55cd3082e.svg', 101.94, 99], ['af553c94a7bc7f50.svg', 216.02, 134], ['72110355956bfed5.svg', 98.87, 150], ['701840a4a69b4450.svg', 105.02, 84], ['85778dca3994ef2d.svg', 132, 69], ['630292af54c08040.svg', 121.78, 28], ['e782ad9259702e12.svg', 90.52, 107.79], ['84b6bd9f8e181661.svg', 84.4, 101], ['b7572feae3cb728a.svg', 176, 108], ['c2db45917bbb40bd.svg', 193.74, 88.75], ['8baa23a00e73ad68.svg', 34, 164],
  ] },
  { title: <>Veja sua vez<br />em tempo real</>, description: 'Receba atualizações automáticas da fila.', benefit: 'A fila andou!', detail: 'Agora faltam só 3 pessoas.', icon: 'storyList', layers: [
    ['64958b1d2cacd9f6.svg', 59, 23], ['f7843114b4822b76.svg', 77, 74], ['392abe4b1c1cdb34.svg', 77, 112], ['08612a85158a7979.svg', 77, 150], ['358ee82e8c2642d8.svg', 77, 188], ['009ef98b811ea79c.svg', 226.5, 20.5], ['6065713edf8f5a46.svg', 198.92, 170], ['085487e29842c2da.svg', 251, 122], ['ec290039e908afed.svg', 199, 104.56], ['234566f8fb4886cd.svg', 218.62, 63.32], ['409b28a7c9d85afa.svg', 158.2, 123.52], ['764792a1a2419783.svg', 28.5, 63],
  ] },
  { title: 'Chegue na hora certa', description: 'Receba uma notificação quando seu atendimento estiver próximo.', benefit: 'Pode ir se preparando', detail: 'Sua vez está chegando.', icon: 'ring', layers: [
    ['2c293e0168b9a45d.svg', 179, 76], ['045ba0459741c72c.svg', 186.75, 135], ['8ff93dbf223059f9.svg', 54, 73.4], ['aa0f235b476d89fd.svg', 78.5, 9.5], ['c9aec3779f78b9b5.svg', 52, 44],
  ] },
] satisfies { title: ReactNode; description: string; benefit: string; detail: string; icon: IconName; layers: [string, number, number][] }[]

const tabs: { page: Tab; label: string; icon: IconName }[] = [
  { page: 'home', label: 'Home', icon: 'home' }, { page: 'queues', label: 'Filas', icon: 'list' },
  { page: 'notifications', label: 'Notificações', icon: 'bell' }, { page: 'profile', label: 'Perfil', icon: 'profile' },
]
const statusLabels: Record<Status, string> = { waiting: 'Na fila', called: 'É sua vez!', serving: 'Em atendimento', done: 'Concluído', cancelled: 'Cancelado' }
const column = 'mx-auto w-full max-w-[544px] px-6'
const heading = 'font-bold font-bold-weight text-[28px] leading-[1.25] tracking-[-0.6px]'
const card = 'rounded-[20px] bg-white shadow-[0_4px_20px_#16324f0a]'
const peopleLabel = (n: number) => `${n} ${n === 1 ? 'pessoa' : 'pessoas'}`
const timeLabel = (time: number) => new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' }).format(time)
const openTicket = (ticket: Ticket) => ticket.status !== 'done' && ticket.status !== 'cancelled'
const readText = (data: FormData, name: string) => String(data.get(name) ?? '').trim()
const demoPasswordDigest = async (password: string, salt: string) => {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${salt}:${password}`))
  return Array.from(new Uint8Array(digest), value => value.toString(16).padStart(2, '0')).join('')
}

function Icon({ name }: { name: IconName }) {
  return <img aria-hidden="true" alt="" className="block max-w-none shrink-0" src={`${assetPathPrefix}/${icons[name]}`} />
}

function Photo({ file, label, className }: { file: string; label: string; className: string }) {
  const [failedFile, setFailedFile] = useState('')
  if (!file) return <span aria-hidden="true" className={`grid place-items-center bg-mint ${className}`}><span className="grid size-11 place-items-center rounded-xl bg-white"><Icon name="scissors" /></span></span>
  return failedFile === file
    ? <span role="img" aria-label={label} className={`grid place-items-center bg-mint text-center text-xs text-pine ${className}`}>Foto indisponível</span>
    : <img src={file.startsWith('data:') ? file : `${assetPathPrefix}/${file}`} alt={label} className={`block object-cover ${className}`} onError={() => setFailedFile(file)} />
}

async function readImage(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) throw new Error('Escolha um arquivo de imagem (JPG, PNG ou WebP).')
  if (file.size > 10 * 1024 * 1024) throw new Error('A imagem é grande demais. Use uma foto de até 10 MB.')
  const url = URL.createObjectURL(file)
  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new Image()
      element.onload = () => resolve(element)
      element.onerror = () => reject(new Error('Não foi possível abrir essa imagem.'))
      element.src = url
    })
    const scale = Math.min(1, 900 / Math.max(image.width, image.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(image.width * scale))
    canvas.height = Math.max(1, Math.round(image.height * scale))
    const context = canvas.getContext('2d')
    if (!context) throw new Error('Não foi possível processar essa imagem.')
    context.fillStyle = '#fff'
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.drawImage(image, 0, 0, canvas.width, canvas.height)
    return canvas.toDataURL('image/jpeg', 0.85)
  } finally {
    URL.revokeObjectURL(url)
  }
}

function PhotoPicker({ label, value, onChange, shape = 'round', empty = 'person' }: { label: string; value: string; onChange: (value: string) => void; shape?: 'round' | 'wide'; empty?: IconName }) {
  const input = useRef<HTMLInputElement>(null)
  const [error, setError] = useState('')
  async function pick(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    try { onChange(await readImage(file)); setError('') } catch (problem) { setError(problem instanceof Error ? problem.message : 'Não foi possível usar essa foto.') }
  }
  const preview = shape === 'round' ? 'size-24 rounded-full' : 'h-40 w-full rounded-[20px]'
  return <div className={`flex gap-3 ${shape === 'round' ? 'items-center' : 'flex-col'}`}>
    {shape === 'wide' && <p className="font-semibold font-semibold-weight">{label}</p>}
    {value
      ? <Photo file={value} label={label} className={`${preview} shrink-0`} />
      : <span aria-hidden="true" className={`grid shrink-0 place-items-center bg-mint ${preview}`}><span className="grid size-11 place-items-center rounded-xl bg-white"><Icon name={empty} /></span></span>}
    <div className="min-w-0 space-y-2">
      {shape === 'round' && <p className="font-semibold font-semibold-weight">{label}</p>}
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => input.current?.click()} className="min-h-11 rounded-xl border border-line bg-white px-4 font-semibold font-semibold-weight text-pine hover:bg-mint">{value ? 'Trocar foto' : 'Adicionar foto'}</button>
        {value && <button type="button" onClick={() => { onChange(''); setError('') }} className="min-h-11 px-3 font-semibold font-semibold-weight text-[#982a32]">Remover</button>}
      </div>
      {error && <p role="alert" className="text-xs text-[#982a32]">{error}</p>}
    </div>
    <input ref={input} type="file" accept="image/*" onChange={pick} className="hidden" aria-hidden="true" tabIndex={-1} />
  </div>
}

function ShopGallery({ photos, label, open }: { photos: string[]; label: string; open?: boolean }) {
  const track = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)
  function show(next: number) {
    const element = track.current
    if (!element) return
    const target = Math.min(photos.length - 1, Math.max(0, next))
    element.scrollTo({ left: target * element.clientWidth, behavior: 'smooth' })
    setIndex(target)
  }
  const list = photos.length ? photos : ['']
  return <div role="region" aria-roledescription="carrossel" aria-label={`Fotos da ${label}`} className="relative overflow-hidden rounded-[20px]">
    <div ref={track} onScroll={event => setIndex(Math.round(event.currentTarget.scrollLeft / Math.max(1, event.currentTarget.clientWidth)))} className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {list.map((file, position) => <Photo key={`${position}-${file.slice(-24)}`} file={file} label={`Interior da ${label}, foto ${position + 1} de ${list.length}`} className="h-[157px] min-w-full shrink-0 snap-center sm:h-[205px]" />)}
    </div>
    <div className="pointer-events-none absolute left-0 top-0 w-full pl-3"><OpenBadge open={open} /></div>
    {list.length > 1 && <>
      <button type="button" aria-label="Foto anterior" disabled={index === 0} onClick={() => show(index - 1)} className="absolute left-2 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-lg shadow disabled:opacity-0">‹</button>
      <button type="button" aria-label="Próxima foto" disabled={index === list.length - 1} onClick={() => show(index + 1)} className="absolute right-2 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-lg shadow disabled:opacity-0">›</button>
      <p aria-live="polite" className="absolute bottom-2 right-2 rounded-full bg-ink/70 px-2.5 py-1 text-[11px] text-white">{index + 1}/{list.length}</p>
    </>}
  </div>
}

function PhotoGalleryEditor({ photos, onChange }: { photos: string[]; onChange: (photos: string[]) => void }) {
  const input = useRef<HTMLInputElement>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function pick(event: ChangeEvent<HTMLInputElement>) {
    const files = [...(event.target.files ?? [])]
    event.target.value = ''
    if (!files.length) return
    const room = maxPhotos - photos.length
    setBusy(true)
    const added: string[] = []
    const problems: string[] = []
    for (const file of files.slice(0, room)) {
      try { added.push(await readImage(file)) } catch (problem) { problems.push(problem instanceof Error ? problem.message : 'Não foi possível usar uma das fotos.') }
    }
    if (files.length > room) problems.push(`O limite é de ${maxPhotos} fotos. ${files.length - room === 1 ? '1 foto ficou de fora.' : `${files.length - room} fotos ficaram de fora.`}`)
    setBusy(false)
    if (added.length) onChange([...photos, ...added])
    setError(problems.join(' '))
  }
  return <div className="space-y-3">
    <div className="flex items-center justify-between gap-2"><p className="font-semibold font-semibold-weight">Fotos da barbearia</p><p className="text-xs text-muted" aria-live="polite">{photos.length} de {maxPhotos}</p></div>
    <ul className="grid grid-cols-3 gap-2">
      {photos.map((file, position) => <li key={`${position}-${file.slice(-24)}`} className="relative">
        <Photo file={file} label={`Foto ${position + 1}${position === 0 ? ' (capa)' : ''}`} className="aspect-square w-full rounded-xl" />
        {position === 0 && <span className="absolute left-1.5 top-1.5 rounded-full bg-ink/80 px-2 py-0.5 text-[10px] text-white">Capa</span>}
        <button type="button" aria-label={`Remover foto ${position + 1}`} onClick={() => onChange(photos.filter((_, other) => other !== position))} className="absolute right-1 top-1 grid size-8 place-items-center rounded-full bg-white/95 text-base text-[#982a32] shadow">×</button>
        {position > 0 && <button type="button" onClick={() => onChange([file, ...photos.filter((_, other) => other !== position)])} className="absolute inset-x-1.5 bottom-1.5 min-h-8 rounded-lg bg-white/95 text-[10px] font-semibold font-semibold-weight shadow">Tornar capa</button>}
      </li>)}
      {photos.length < maxPhotos && <li><button type="button" disabled={busy} onClick={() => input.current?.click()} className="grid aspect-square w-full place-items-center rounded-xl border border-dashed border-pine bg-mint text-center text-[11px] font-semibold font-semibold-weight text-pine disabled:opacity-60"><span><span className="block text-2xl leading-none">+</span>{busy ? 'Enviando…' : 'Adicionar'}</span></button></li>}
    </ul>
    {error && <p role="alert" className="text-xs text-[#982a32]">{error}</p>}
    <p className="text-[11px] text-muted">A primeira foto é a capa. JPG, PNG ou WebP, até {maxPhotos} fotos.</p>
    <input ref={input} type="file" accept="image/*" multiple onChange={pick} className="hidden" aria-hidden="true" tabIndex={-1} />
  </div>
}

function BellArt({ size = 44 }: { size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#16324f" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" /><path d="M12 2v1" /></svg>
}

function Glyph({ kind, className = 'text-pine' }: { kind: 'shield' | 'help' | 'grid' | 'sliders'; className?: string }) {
  return <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
    {kind === 'shield' ? <><path d="M12 3l7 3v5c0 5-3.5 8-7 10-3.5-2-7-5-7-10V6l7-3z" /><path d="M9 12l2 2 4-4" /></>
      : kind === 'help' ? <><circle cx="12" cy="12" r="9" /><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 1-1 1.7" /><path d="M12 17h.01" /></>
      : kind === 'grid' ? <><rect x="4" y="4" width="6.5" height="6.5" rx="1.5" /><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" /><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" /><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" /></>
      : <><path d="M4 7h9" /><path d="M17 7h3" /><circle cx="15" cy="7" r="2" /><path d="M4 17h3" /><path d="M11 17h9" /><circle cx="9" cy="17" r="2" /></>}
  </svg>
}

function Brand({ mode = 'small' }: { mode?: 'hero' | 'small' | 'auth' }) {
  return <div className={`flex items-center gap-[10px] ${mode === 'hero' ? 'flex-col gap-[35px]' : ''}`}>
    <div className={mode === 'hero' ? 'grid size-[114px] place-items-center rounded-[35px] bg-mint' : ''}>
      <span className={`grid shrink-0 place-items-center bg-green ${mode === 'hero' ? 'size-20 rounded-[26px]' : mode === 'auth' ? 'size-[54px] rounded-2xl' : 'size-9 rounded-xl'}`}>
        <Icon name={mode === 'small' ? 'mark' : mode} />
      </span>
    </div>
    <p className={`font-bold font-bold-weight tracking-[-1px] ${mode === 'small' ? 'text-[23px]' : 'text-[33px]'}`}>TáNa<span className="text-pine">Fila</span></p>
  </div>
}

function Button({ children, onClick, icon, kind = 'primary', type = 'button', disabled = false }: {
  children: ReactNode; onClick?: () => void; icon?: IconName; kind?: 'primary' | 'secondary' | 'danger'; type?: 'button' | 'submit'; disabled?: boolean
}) {
  return <button type={type} onClick={onClick} disabled={disabled} className={`flex min-h-[54px] w-full items-center justify-center gap-[9px] rounded-[14px] px-4 py-2 font-semibold font-semibold-weight transition-colors disabled:opacity-55 ${
    kind === 'primary' ? 'bg-green hover:bg-[#08b66a]' : kind === 'danger' ? 'border border-[#f0c4c4] bg-white text-[#982a32] hover:bg-[#fff1f1]' : 'border border-line bg-white hover:bg-mint'
  }`}>{icon && <Icon name={icon} />}{children}</button>
}

function Header({ title, back, action }: { title?: string; back: () => void; action?: ReactNode }) {
  return <header className={`${column} flex min-h-[68px] items-center gap-1`}>
    <button onClick={back} aria-label="Voltar" className="-ml-3 grid min-h-11 min-w-11 place-items-center rounded-xl hover:bg-mint"><Icon name="back" /></button>
    <span className="flex-1 pl-3 font-semibold font-semibold-weight text-lg">{title}</span>{action}
  </header>
}

function Steps({ step }: { step: number }) {
  return <div className="flex items-center gap-1.5" aria-label={`Etapa ${step} de 3`}>
    {[1, 2, 3].map(n => <span key={n} className={`h-1 flex-1 rounded-full ${n <= step ? 'bg-green' : 'bg-line'}`} />)}
    <span className="ml-px font-medium font-medium-weight text-[11px] text-muted">{step} de 3</span>
  </div>
}

function Note({ icon, title, children }: { icon: IconName; title: string; children: ReactNode }) {
  return <aside className="flex items-start gap-3 rounded-[14px] bg-mint p-4">
    <Icon name={icon} /><div className="space-y-1"><p className="font-semibold font-semibold-weight text-xs text-pine">{title}</p><p className="text-[11px] leading-[1.6] text-muted">{children}</p></div>
  </aside>
}

function OpenBadge({ open = true }: { open?: boolean }) {
  return <span className={`absolute top-[10px] flex items-center gap-1.5 rounded-full px-2.5 py-1.5 font-semibold font-semibold-weight text-xs ${open ? 'bg-mint text-pine' : 'bg-white text-ink'}`}>{open && <Icon name="dot" />}{open ? 'Aberta agora' : 'Fila fechada'}</span>
}

function TourArt({ index }: { index: number }) {
  const scene = scenes[index]
  return <div className="flex w-full flex-col items-center overflow-hidden rounded-[28px] bg-mint pb-2 pt-1">
    <div className="relative h-[274px] w-[338px] shrink-0 max-[365px]:-my-4 max-[365px]:scale-[.87]" aria-hidden="true">
      {scene.layers.map(([file, left, top]) => <img key={file} alt="" src={`${assetPathPrefix}/${file}`} className="absolute max-w-none" style={{ left, top }} />)}
    </div>
    <div className="flex min-h-[58px] w-[calc(100%-32px)] max-w-[302px] items-center gap-2.5 rounded-[14px] bg-white p-3 shadow-[0_4px_20px_#16324f0a]">
      <span className="grid size-[34px] shrink-0 place-items-center rounded-[10px] bg-mint"><Icon name={scene.icon} /></span>
      <div className="space-y-px"><p className="font-semibold font-semibold-weight text-[11px]">{scene.benefit}</p><p className="text-[10px] text-muted">{scene.detail}</p></div>
    </div>
  </div>
}

function Field({ label, name, placeholder, icon, type = 'text', minLength, autoComplete, defaultValue, expanded = false }: {
  label: string; name: string; placeholder: string; icon: IconName; type?: string; minLength?: number; autoComplete?: string; defaultValue?: string; expanded?: boolean
}) {
  const [visible, setVisible] = useState(false)
  return <div className="space-y-2">
    <label htmlFor={name} className={`block font-medium font-medium-weight ${expanded ? 'text-sm' : 'text-xs'}`}>{label}</label>
    <div className="flex h-[54px] items-center rounded-[14px] border border-line bg-white focus-within:border-pine">
      <input id={name} name={name} type={visible ? 'text' : type} placeholder={placeholder} autoComplete={autoComplete} defaultValue={defaultValue} minLength={minLength} maxLength={type === 'email' ? 100 : 80} pattern={type === 'tel' ? '[0-9\\s\\(\\)\\+\\-]{10,18}' : undefined} required className={`h-full min-w-0 flex-1 rounded-[14px] px-3.5 placeholder:text-muted ${expanded ? 'text-sm' : 'text-[13px]'}`} />
      {type === 'password' ? <button type="button" onClick={() => setVisible(!visible)} className="grid min-h-11 min-w-11 place-items-center rounded-xl" aria-label="Mostrar senha" aria-pressed={visible}><Icon name={icon} /></button> : <span className="pr-3.5"><Icon name={icon} /></span>}
    </div>
  </div>
}

function BusinessFields({ shop }: { shop?: Shop }) {
  return <div className="grid gap-4 sm:grid-cols-2">
    <Field name="business-name" label="Nome da barbearia" placeholder="Barbearia Modelo" icon="scissors" autoComplete="organization" defaultValue={shop?.name} minLength={2} expanded />
    <Field name="business-phone" label="Telefone comercial" placeholder="(11) 3456-0000" icon="phone" type="tel" autoComplete="tel" defaultValue={shop?.phone} expanded />
    <Field name="business-address" label="Endereço em São Paulo" placeholder="Rua e número" icon="pin" autoComplete="street-address" defaultValue={shop?.address} minLength={4} expanded />
    <Field name="business-area" label="Bairro" placeholder="Vila Mariana" icon="pin" defaultValue={shop?.area} minLength={2} expanded />
    <div className="space-y-2 sm:col-span-2">
      <label htmlFor="business-about" className="block font-medium font-medium-weight text-sm">Sobre a barbearia (opcional)</label>
      <textarea id="business-about" name="business-about" maxLength={300} rows={4} defaultValue={shop?.about} placeholder="Conte o que torna a sua barbearia especial." className="w-full rounded-[14px] border border-line bg-white p-3.5 text-sm placeholder:text-muted focus-within:border-pine" />
    </div>
    <div className="space-y-2 sm:col-span-2">
      <label htmlFor="business-instagram" className="block font-medium font-medium-weight text-sm">Instagram (opcional)</label>
      <input id="business-instagram" name="business-instagram" maxLength={31} defaultValue={shop?.instagram ? `@${shop.instagram}` : ''} placeholder="@suabarbearia" autoComplete="off" className="h-[54px] w-full rounded-[14px] border border-line bg-white px-3.5 text-sm placeholder:text-muted" />
    </div>
    <fieldset className="space-y-2 sm:col-span-2">
      <legend className="mb-1 font-medium font-medium-weight text-sm">Comodidades</legend>
      <div className="flex flex-wrap gap-2">{amenityOptions.map(item => <label key={item} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-line bg-white px-3.5 text-xs has-[:checked]:border-pine has-[:checked]:bg-mint"><input type="checkbox" name="amenity" value={item} defaultChecked={shop?.amenities?.includes(item)} className="size-4 accent-pine" />{item}</label>)}</div>
    </fieldset>
  </div>
}

function businessDetails(data: FormData) {
  const handle = readText(data, 'business-instagram').replace(/^@/, '')
  const details = {
    name: readText(data, 'business-name'), phone: readText(data, 'business-phone'), address: readText(data, 'business-address'), area: readText(data, 'business-area'),
    about: readText(data, 'business-about').slice(0, 300), instagram: handle, amenities: data.getAll('amenity').map(String).filter(item => amenityOptions.includes(item)),
  }
  const validHandle = !handle || /^[A-Za-z0-9._]{1,30}$/.test(handle)
  return validHandle && details.name.length >= 2 && details.address.length >= 4 && details.area.length >= 2 && /^\d{10,13}$/.test(details.phone.replace(/\D/g, '')) ? details : null
}

function Dialog({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const node = dialog.current
    node?.showModal()
    return () => node?.close()
  }, [])
  return <dialog ref={dialog} aria-labelledby="dialog-title" onCancel={event => { event.preventDefault(); onClose() }} className="m-auto max-h-[90dvh] w-[calc(100%-32px)] max-w-md overflow-auto rounded-[20px] bg-white p-5 text-ink shadow-xl backdrop:bg-ink/40">
    <div className="mb-3 flex items-center justify-between gap-2">
      <h2 id="dialog-title" className="font-semibold font-semibold-weight text-lg">{title}</h2>
      <button type="button" onClick={onClose} className="grid size-11 shrink-0 place-items-center rounded-xl text-xl hover:bg-mint" aria-label="Fechar">×</button>
    </div>
    {children}
  </dialog>
}

export default function App() {
  const [page, setPage] = useState<Page>('welcome')
  const [slide, setSlide] = useState(0)
  const [name, setName] = useState('João')
  const [signupRole, setSignupRole] = useState<'client' | 'business'>('client')
  const [shops, setShops] = useState(initialShops)
  const [businessId, setBusinessId] = useState<number | null>(null)
  const [businessTab, setBusinessTab] = useState<BusinessTab>('dashboard')
  const [businessCredentials, setBusinessCredentials] = useState<BusinessCredentials | null>(null)
  const [businessSignedIn, setBusinessSignedIn] = useState(false)
  const [businessLoginBack, setBusinessLoginBack] = useState<'home' | 'profile' | 'login' | 'queues'>('login')
  const [authPending, setAuthPending] = useState(false)
  const [team, setTeam] = useState<TeamMember[]>([])
  const [editingBarber, setEditingBarber] = useState<number | null>(null)
  const [barberSession, setBarberSession] = useState<number | null>(null)
  const [barberTab, setBarberTab] = useState<'queue' | 'lunch'>('queue')
  const [cancelTicketId, setCancelTicketId] = useState<number | null>(null)
  const [ownerForm, setOwnerForm] = useState(false)
  const [clock, setClock] = useState(() => Date.now())
  const [service, setService] = useState(0)
  const [selectedShopId, setShopId] = useState(0)
  const [config, setConfig] = useState(loadConfig)
  const [devSignedIn, setDevSignedIn] = useState(false)
  const [devAttempts, setDevAttempts] = useState(0)
  const [devLockedUntil, setDevLockedUntil] = useState(0)
  const [barber, setBarber] = useState<number | null>(null)
  const [choose, setChoose] = useState(false)
  const [counts, setCounts] = useState(initialShops.map(shop => shop.count))
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [alerts, setAlerts] = useState<Alert[]>([])
  const [unread, setUnread] = useState(false)
  const [favorites, setFavorites] = useState<number[]>([])
  const [filter, setFilter] = useState('near')
  const [modal, setModal] = useState<ModalName | null>(null)
  const [message, setMessage] = useState('')
  const [rateId, setRateId] = useState<number | null>(null)
  const [avatar, setAvatar] = useState('')
  const [businessPhotos, setBusinessPhotos] = useState<string[]>([])
  const [barberImage, setBarberImage] = useState('')
  const [lineFilter, setLineFilter] = useState<'all' | 'confirmed'>('all')
  const [settings, setSettings] = useState(defaultSettings)
  const [editingHours, setEditingHours] = useState(false)
  const [stars, setStars] = useState(0)
  const main = useRef<HTMLElement>(null)
  const ticketId = useRef(0)
  const nearNotice = useRef<number | null>(null)
  const systemMode = config.mode
  const isQa = systemMode === 'qa'
  const exclusiveShop = systemMode === 'exclusive' ? shops.find(item => item.id === config.exclusiveShopId) ?? shops.find(item => item.open !== undefined) : undefined
  const catalog = systemMode === 'exclusive' ? (exclusiveShop ? [exclusiveShop] : []) : systemMode === 'marketplace' ? shops.filter(item => item.open !== undefined) : shops
  const shopId = exclusiveShop ? exclusiveShop.id : selectedShopId
  const shopPage: Page = systemMode === 'exclusive' ? 'home' : 'shop'
  const shop = shops[shopId]
  const business = businessId === null ? undefined : shops[businessId]
  const shopBarbers = shop.open === undefined
    ? barbers.map((member, index) => ({ ...member, index, available: true }))
    : team.map((member, index) => ({ ...member, index, image: member.image ?? '' })).filter(member => member.available && !onLunch(member, clock) && shop.open)
  const barberName = (ticket: Ticket) => ticket.barber === null ? 'Primeiro disponível' : (shops[ticket.shopId].open === undefined ? barbers[ticket.barber]?.name : team[ticket.barber]?.name) ?? 'Primeiro disponível'
  const active = tickets.find(ticket => !ticket.customer && openTicket(ticket))
  const businessTickets = tickets.filter(ticket => ticket.shopId === businessId)
  const businessLine = businessTickets.filter(openTicket).reverse()
  const activeTickets = businessLine.filter(ticket => ticket.status === 'serving' || ticket.status === 'called')
  const nextCustomer = businessLine.find(ticket => ticket.status === 'waiting')
  const peopleAhead = (id: number, ticket?: Ticket) => shops[id].open === undefined ? counts[id] : tickets.filter(row => row.shopId === id && openTicket(row) && (!ticket || row.id < ticket.id)).length
  const estimate = (id: number, preference: number | null = null, ticket?: Ticket) => {
    const count = peopleAhead(id, ticket)
    if (!count) return 0
    if (shops[id].open !== undefined) return tickets.filter(row => row.shopId === id && openTicket(row) && (!ticket || row.id < ticket.id)).reduce((total, row) => total + (services.find(item => item.name === row.service)?.duration ?? 30), 0)
    return Math.round(shops[id].wait * count / shops[id].count) + (preference === null ? 0 : barbers[preference].extra)
  }
  const currentBarber = shopBarbers.find(member => member.index === barber) ?? shopBarbers[0]
  const navPage = page === 'history' ? 'profile' : page
  const onTab = tabs.some(tab => tab.page === navPage)
  const go = (next: Page) => { setMessage(''); setPage(next); if (next === 'notifications') setUnread(false) }
  const openBusinessLogin = (from: typeof businessLoginBack) => {
    setBusinessSignedIn(false)
    setBusinessLoginBack(from)
    go('businessLogin')
  }
  const close = () => setModal(null)
  const notify = (text: string) => {
    setAlerts(previous => [{ message: text, time: Date.now() }, ...previous])
    if (page !== 'notifications') setUnread(true)
  }

  useEffect(() => {
    const timer = window.setInterval(() => setClock(Date.now()), 30000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    try { localStorage.setItem(configKey, JSON.stringify(config)) } catch {
      // armazenamento indisponível: a configuração vale só nesta sessão
    }
  }, [config])

  useEffect(() => {
    window.scrollTo(0, 0)
    main.current?.focus({ preventScroll: true })
  }, [page, slide])

  function updateTicket(ticket: Ticket, status: Status) {
    setTickets(previous => previous.map(row => row.id === ticket.id ? { ...row, status } : row))
  }

  useEffect(() => {
    if (active?.status !== 'waiting' || shops[active.shopId].open !== undefined) return
    const timer = window.setInterval(() => {
      setCounts(previous => previous.map((count, index) => index === active.shopId ? Math.max(0, count - 1) : count))
    }, 20000)
    return () => window.clearInterval(timer)
  }, [active?.id, active?.shopId, active?.status, shops])

  useEffect(() => {
    if (active?.status !== 'waiting' || shops[active.shopId].open !== undefined || counts[active.shopId] !== 0) return
    const ticket = active
    setTickets(previous => previous.map(row => row.id === ticket.id ? { ...row, status: 'called' } : row))
    setAlerts(previous => [{ message: `É sua vez na ${shops[ticket.shopId].name}! Confirme sua chegada.`, time: Date.now() }, ...previous])
    setUnread(page !== 'notifications')
  }, [active, counts, page, shops])

  useEffect(() => {
    if (active?.status !== 'waiting' || counts[active.shopId] !== 1 || nearNotice.current === active.id) return
    nearNotice.current = active.id
    setAlerts(previous => [{ message: `Pode ir se preparando: falta só 1 pessoa na sua frente na ${shops[active.shopId].name}.`, time: Date.now() }, ...previous])
    setUnread(page !== 'notifications')
  }, [active, counts, page, shops])

  function confirmArrival(ticket: Ticket) {
    setTickets(previous => previous.map(row => row.id === ticket.id ? { ...row, arriving: true } : row))
    notify(`Você avisou a ${shops[ticket.shopId].name} que está a caminho.`)
  }

  async function sharePosition(ticket: Ticket) {
    const text = `Estou na posição ${peopleAhead(ticket.shopId, ticket) + 1} da fila da ${shops[ticket.shopId].name} no TáNaFila.`
    try {
      if (navigator.share) await navigator.share({ title: 'TáNaFila', text })
      else { await navigator.clipboard.writeText(text); setMessage('Posição copiada para a área de transferência.') }
    } catch {
      // o usuário cancelou ou o navegador bloqueou o compartilhamento
    }
  }

  function sendRating() {
    if (rateId === null || !stars) return
    setTickets(previous => previous.map(row => row.id === rateId ? { ...row, rating: stars } : row))
    setRateId(null); setStars(0); close(); setMessage('Avaliação enviada. Obrigado!')
  }

  function submitDev(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const now = Date.now()
    if (now < devLockedUntil) { setMessage('Muitas tentativas. Aguarde alguns segundos e tente de novo.'); return }
    const code = String(new FormData(event.currentTarget).get('dev-code') ?? '')
    if (devAccessCode && code === devAccessCode) { setDevSignedIn(true); setDevAttempts(0); go('dev'); return }
    const attempts = devAttempts + 1
    if (attempts >= 5) { setDevLockedUntil(now + 30000); setDevAttempts(0) } else setDevAttempts(attempts)
    setMessage(devAccessCode ? 'Código incorreto.' : 'O acesso dev não está configurado neste ambiente.')
  }

  function openShop(id: number) {
    setShopId(id); setBarber(null); setChoose(false); setService(0); go(shopPage)
  }

  function joinQueue() {
    if (shop.open === false || (shop.open !== undefined && tickets.filter(row => row.shopId === shopId && openTicket(row)).length >= settings.maxQueue)) { go(shopPage); return }
    if (barber !== null && !shopBarbers.some(member => member.index === barber)) { go('barber'); setBarber(null); setChoose(false); setMessage('O barbeiro selecionado não está disponível. Escolha outra opção.'); return }
    if (active) { go('queues'); setMessage('Você já tem um atendimento ativo. Conclua-o ou saia da fila para entrar em outra.'); return }
    const now = Date.now()
    const status = peopleAhead(shopId) || shop.open !== undefined ? 'waiting' : 'called'
    const id = ++ticketId.current
    setTickets(previous => [{ id, shopId, barber, service: services[service].name, status, time: now }, ...previous])
    notify(status === 'waiting' ? `Seu lugar na fila da ${shop.name} está garantido.` : `Seu lugar está garantido. Já é sua vez na ${shop.name}!`)
    go('queues')
  }

  function skipBusinessTicket(ticket: Ticket) {
    const newId = ++ticketId.current
    setTickets(previous => [{ ...ticket, id: newId }, ...previous.filter(row => row.id !== ticket.id)])
    setMessage(`${ticket.customer ?? name} foi para o fim da fila.`)
    if (!ticket.customer && settings.autoNotify) notify(`A ${shops[ticket.shopId].name} moveu você para o fim da fila.`)
  }

  const busyBarber = (index: number) => businessTickets.some(row => row.barber === index && (row.status === 'called' || row.status === 'serving'))
  const freeBarber = () => team.findIndex((member, index) => member.available && !onLunch(member, clock) && !busyBarber(index))

  function callBlockReason(ticket: Ticket, byBarber: number | null): string | null {
    if (ticket.status !== 'waiting') return 'Este cliente já foi chamado.'
    if (!team.length) return activeTickets.length ? 'Conclua o atendimento atual antes de chamar outro cliente.' : null
    if (byBarber !== null && ticket.barber !== null && ticket.barber !== byBarber) return 'Este cliente escolheu outro barbeiro.'
    const target = byBarber ?? ticket.barber ?? freeBarber()
    const member = target < 0 ? undefined : team[target]
    if (!member) return 'Nenhum barbeiro livre agora.'
    const who = byBarber === null ? `${member.name}` : 'Você'
    if (!member.available) return byBarber === null ? `${who} está pausado.` : 'Você está pausado pelo dono da barbearia.'
    if (onLunch(member, clock)) return byBarber === null ? `${who} está em horário de almoço.` : 'Você está em horário de almoço.'
    if (busyBarber(target)) return byBarber === null ? `${who} está em atendimento.` : 'Conclua o atendimento atual antes de chamar outro cliente.'
    return null
  }

  function callTicket(ticket: Ticket, byBarber: number | null) {
    const reason = callBlockReason(ticket, byBarber)
    if (reason) { setMessage(reason); return }
    const assigned = team.length ? byBarber ?? ticket.barber ?? freeBarber() : null
    setTickets(previous => previous.map(row => row.id === ticket.id ? { ...row, status: 'called', barber: assigned } : row))
    setMessage('Próximo cliente chamado.')
    if (ticket.customer || !settings.autoNotify) return
    const member = assigned === null ? undefined : team[assigned]
    notify(`É sua vez na ${shops[ticket.shopId].name}! ${member ? `${member.name} está te esperando. ` : ''}Confirme sua chegada.`)
  }

  function changeBusinessTicket(ticket: Ticket, status: Status) {
    updateTicket(ticket, status)
    setMessage(status === 'called' ? 'Próximo cliente chamado.' : status === 'serving' ? 'Atendimento iniciado.' : status === 'done' ? 'Atendimento concluído.' : 'Atendimento removido da fila.')
    if (ticket.customer || !settings.autoNotify) return
    if (status === 'serving') notify('Seu atendimento começou.')
    if (status === 'done') notify('Seu atendimento foi concluído.')
    if (status === 'cancelled') notify(`Seu atendimento na ${shops[ticket.shopId].name} foi cancelado pela barbearia.`)
  }

  async function handleAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (authPending) return
    const form = event.currentTarget
    const data = new FormData(form)
    if (page === 'businessLogin') {
      const email = readText(data, 'business-email').toLowerCase()
      const password = String(data.get('business-password') ?? '')
      if (!businessCredentials) { setMessage('Nenhuma barbearia está cadastrada nesta sessão. Cadastre sua barbearia para continuar.'); return }
      setAuthPending(true)
      try {
        const digest = await demoPasswordDigest(password, businessCredentials.salt)
        if (!form.isConnected) return
        if (email !== businessCredentials.email || digest !== businessCredentials.digest) {
          setMessage('E-mail ou senha de barbearia incorretos.')
          return
        }
        setBusinessSignedIn(true)
        setBusinessTab('dashboard')
        go('business')
      } catch {
        if (form.isConnected) setMessage('Não foi possível validar o acesso nesta prévia. Tente novamente.')
      } finally {
        setAuthPending(false)
      }
      return
    }
    if (page === 'barberLogin') {
      const email = readText(data, 'barber-email').toLowerCase()
      const password = String(data.get('barber-password') ?? '')
      const index = team.findIndex(member => member.email === email)
      const member = index < 0 ? undefined : team[index]
      setAuthPending(true)
      try {
        const digest = await demoPasswordDigest(password, member?.salt ?? 'sem-cadastro')
        if (!form.isConnected) return
        if (!member?.digest || digest !== member.digest) { setMessage('E-mail ou senha incorretos.'); return }
        setBarberSession(index)
        setBarberTab('queue')
        go('barberArea')
      } catch {
        if (form.isConnected) setMessage('Não foi possível validar o acesso nesta prévia. Tente novamente.')
      } finally {
        setAuthPending(false)
      }
      return
    }
    if (page === 'signup' && signupRole === 'business') {
      if (businessCredentials) { openBusinessLogin('login'); return }
      const details = businessDetails(data)
      if (!details) { setMessage('Confira o nome, o endereço, o bairro, o telefone comercial com DDD e o Instagram.'); return }
      const email = readText(data, 'business-email').toLowerCase()
      const password = String(data.get('business-password') ?? '')
      if (password.trim().length < 8) { setMessage('Crie uma senha fictícia com pelo menos 8 caracteres.'); return }
      setAuthPending(true)
      try {
        const salt = crypto.randomUUID()
        const digest = await demoPasswordDigest(password, salt)
        if (!form.isConnected) return
        const id = shops.length
        setShops(previous => [...previous, { id, ...details, image: businessPhotos[0] ?? '', photos: businessPhotos, distance: '', score: '', reviews: 0, wait: 0, count: 0, open: true }])
        setBusinessId(id)
        if (systemMode === 'exclusive') setConfig(previous => ({ ...previous, exclusiveShopId: id }))
        setBusinessCredentials({ email, salt, digest })
        setBusinessSignedIn(true)
        setBusinessTab('team')
        go('business')
        setMessage('Barbearia cadastrada. Adicione os profissionais da sua equipe.')
      } catch {
        if (form.isConnected) setMessage('Não foi possível criar o acesso nesta prévia. Tente novamente.')
      } finally {
        setAuthPending(false)
      }
      return
    }
    const digits = readText(data, 'phone').replace(/\D/g, '')
    if (digits.length < 10 || digits.length > 13) { setMessage('Informe um telefone fictício com DDD.'); return }
    if (page === 'signup') {
      const input = String(data.get('name') ?? '').trim()
      if (!input) { setMessage('Informe seu nome para continuar.'); return }
      setName(input.split(/\s+/)[0])
    }
    go('home')
  }

  const renderShop = (embedded: boolean) => {
    const saved = favorites.includes(shopId)
    return <div className="pt-3">
      {embedded ? <header className={`${column} flex min-h-[68px] items-center`}><Brand /></header> : <Header title="A barbearia" back={() => go('home')} action={<button aria-pressed={saved} onClick={() => setFavorites(previous => saved ? previous.filter(id => id !== shopId) : [...previous, shopId])} className="min-h-11 font-medium font-medium-weight text-xs text-pine hover:underline">{saved ? '♥ Salva' : '♡ Salvar'}</button>} />}
      <div className={`${column} space-y-5 pb-8 pt-3`}>
        <ShopGallery key={shopId} photos={shopPhotos(shop)} label={shop.name} open={shop.open} />
        <div className="space-y-1.5 break-words"><h1 className="font-bold font-bold-weight text-[25px] leading-tight tracking-[-0.5px]">{shop.name}</h1>{shop.score ? <p className="flex items-center gap-1.5 text-[11px] text-muted"><Icon name="detailStar" />{shop.score} ({shop.reviews} avaliações) &nbsp;•&nbsp; a {shop.distance} de você</p> : <p className="text-muted">{shop.area}{isQa ? ' · Barbearia da demonstração' : ''}</p>}</div>
        <div className={`${card} px-4 py-2 text-xs text-muted`}>
          {shop.open !== undefined ? <div className="flex min-h-11 items-center gap-2.5 break-words text-sm"><Icon name="pin" /><span className="min-w-0">{shop.address} · {shop.area}</span></div> : <><a className="flex min-h-11 items-center gap-2.5 hover:underline" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${shop.address}, ${shop.area}, São Paulo`)}`} target="_blank" rel="noreferrer">
            <Icon name="pin" /><span className="flex-1"><span className="block font-medium font-medium-weight text-[11px] text-ink">{shop.address}</span><span className="text-[10px]">{shop.area}, São Paulo</span></span><Icon name="external" />
          </a>
          <div className="flex min-h-8 items-center gap-2.5"><Icon name="detailClock" /><span className="flex-1">Seg a sáb</span><span className="font-semibold font-semibold-weight text-ink">09:00 às 19:00</span></div>
          <a className="flex min-h-11 items-center gap-2.5 hover:underline" href={`tel:+55${shop.phone.replace(/\D/g, '')}`}><Icon name="detailPhone" /><span className="flex-1">Telefone</span><span className="font-semibold font-semibold-weight text-ink">{shop.phone}</span></a></>}
          {shop.open !== undefined && <p className="flex min-h-11 items-center gap-2.5 text-sm"><Icon name="detailPhone" />{shop.phone}</p>}
          {shop.id === businessId && <ul className="space-y-1 border-t border-line py-2.5">{settings.hours.map(item => <li key={item.label} className="flex items-center justify-between gap-2 text-sm"><span>{item.label}</span><span className="font-semibold font-semibold-weight text-ink">{item.closed ? 'Fechado' : `${item.open} – ${item.close}`}</span></li>)}</ul>}
        </div>
        {(shop.about || shop.amenities?.length || shop.instagram) && <section className={`${card} space-y-4 p-4`}>
          {shop.about && <div className="space-y-1"><h2 className="font-semibold font-semibold-weight text-base">Sobre</h2><p className="whitespace-pre-line break-words text-sm text-muted">{shop.about}</p></div>}
          {!!shop.amenities?.length && <div className="space-y-2"><h2 className="font-semibold font-semibold-weight text-base">Comodidades</h2><ul className="flex flex-wrap gap-2">{shop.amenities.map(item => <li key={item} className="rounded-full bg-mint px-3 py-1.5 text-xs text-pine">{item}</li>)}</ul></div>}
          {shop.instagram && <a className="flex min-h-11 items-center gap-2 text-sm font-semibold font-semibold-weight text-pine hover:underline" href={`https://instagram.com/${shop.instagram}`} target="_blank" rel="noreferrer">@{shop.instagram} no Instagram</a>}
        </section>}
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2"><h2 className="font-semibold font-semibold-weight text-base">Barbeiros disponíveis</h2><p className="shrink-0 text-sm text-pine">{shopBarbers.length} agora</p></div>
          {shopBarbers.length ? <div className="grid gap-2.5 min-[390px]:grid-cols-2">{shopBarbers.map(item => <div key={item.index} className="flex items-center gap-2 rounded-[14px] bg-white p-2.5">
            {item.image ? <Photo file={item.image} label={item.name} className="size-[34px] shrink-0 rounded-full" /> : <span className="grid size-[34px] shrink-0 place-items-center rounded-full bg-mint"><Icon name="person" /></span>}
            <div className="min-w-0 break-words"><p className={`font-semibold-weight ${item.image ? 'text-[10px]' : 'text-sm'}`}>{item.name}</p><p className={`text-pine ${item.image ? 'text-[9px]' : 'text-sm'}`}>Disponível</p></div>
          </div>)}</div> : <p className="rounded-[14px] bg-white p-4 text-muted">Nenhum profissional está listado como disponível.</p>}
        </div>
        <div className="flex items-center justify-between gap-3 rounded-[20px] bg-mint p-4 text-[11px] text-pine"><div>Tempo médio da fila<p className="mt-1 font-bold font-bold-weight text-[25px] text-ink">{estimate(shopId)} minutos</p></div><div className="flex flex-col items-end gap-1.5 text-right"><Icon name="people" />{peopleLabel(peopleAhead(shopId))} na fila</div></div>
        {shop.open === false ? <p className={`${card} p-4 text-muted`}>A barbearia não está recebendo novos clientes na fila.</p> : shop.open !== undefined && tickets.filter(row => row.shopId === shop.id && openTicket(row)).length >= settings.maxQueue ? <p className={`${card} p-4 text-muted`}>A fila está cheia no momento. Tente novamente em alguns minutos.</p> : <Button onClick={() => { if (active) { go('queues'); setMessage('Você já tem um atendimento ativo.') } else { go('service') } }}>Entrar na fila</Button>}
      </div>
    </div>
  }

  let content: ReactNode
  if (page === 'welcome') {
    content = <div className="mx-auto flex min-h-dvh w-full max-w-[536px] flex-col justify-between gap-16 px-8 pb-[26px] pt-[clamp(72px,17.5dvh,153px)] text-center">
      <div className="flex flex-col items-center gap-6">
        <Brand mode="hero" />
        <h1 className="mt-0.5 font-bold font-bold-weight text-[29px] leading-[1.3] tracking-[-0.8px]">Entre na fila<br />sem entrar na fila.</h1>
        <p className="leading-[1.7] text-muted">Você continua na fila, mas não precisa ficar esperando.</p>
      </div>
      <div className="flex flex-col items-center gap-[22px]">
        <p className="flex items-center gap-2 text-xs text-pine"><Icon name="clock" />Menos espera. Mais vida.</p>
        <Button icon="arrow" onClick={() => { setSlide(0); go('tour') }}>Começar</Button>
        <p className="text-[11px] text-muted">Fila virtual para barbearias</p>
      </div>
    </div>
  } else if (page === 'tour') {
    const scene = scenes[slide]
    content = <div className="mx-auto flex min-h-dvh w-full max-w-[1000px] flex-col px-6 pb-6 pt-3">
      <header className="mb-3.5 flex min-h-[62px] items-center justify-between"><Brand /><button className="min-h-11 font-medium font-medium-weight text-xs text-muted hover:underline" onClick={() => go('login')}>Pular</button></header>
      <div className="grid items-center gap-7 md:my-auto md:grid-cols-2 md:gap-12"><TourArt index={slide} /><div className="space-y-3.5">
        <p className="font-semibold font-semibold-weight text-[10px] tracking-[1.5px] text-pine">SEU TEMPO É SEU</p>
        <h1 className="font-bold font-bold-weight text-[30px] leading-[1.25] tracking-[-0.6px]">{scene.title}</h1>
        <p className="leading-[1.55] text-muted">{scene.description}</p>
      </div></div>
      <div className="mx-auto mt-auto w-full max-w-[488px] pt-12">
        <div className="mb-2 flex items-center justify-center" aria-label="Etapas da apresentação">{scenes.map((_, index) => <button key={index} className="grid min-h-11 min-w-11 place-items-center rounded-xl" aria-label={`Apresentação ${index + 1}`} aria-current={slide === index ? 'step' : undefined} onClick={() => setSlide(index)}><span className={`h-[7px] rounded-full ${slide === index ? 'w-[25px] bg-green' : 'w-[7px] bg-line'}`} /></button>)}</div>
        <Button icon="arrow" onClick={() => slide === scenes.length - 1 ? go('login') : setSlide(slide + 1)}>{slide === scenes.length - 1 ? 'Entrar' : 'Continuar'}</Button>
      </div>
    </div>
  } else if (page === 'businessLogin') {
    content = <div className="pt-3">
      <Header title="Acesso da barbearia" back={() => go(businessLoginBack)} />
      <form className={`${column} pt-4 pb-10`} onSubmit={handleAuth}>
        <div className={`${card} space-y-5 p-5 sm:p-7`}>
          <span className="grid size-[52px] place-items-center rounded-[14px] bg-mint"><Icon name="scissors" /></span>
          <div className="space-y-2">
            <p className="font-semibold-weight text-pine">Área da barbearia</p>
            <h1 className={heading}>Entre no seu painel.</h1>
            <p className="text-muted">Use o e-mail e a senha que você informou no cadastro da barbearia.</p>
          </div>
          <Field name="business-email" label="E-mail da barbearia" placeholder="barbearia@exemplo.com" icon="mail" type="email" autoComplete="username" expanded />
          <Field name="business-password" label="Senha da barbearia" placeholder="Digite sua senha" icon="eye" type="password" autoComplete="current-password" expanded />
          {message && <p role="alert" className="rounded-xl bg-[#fff1f1] p-3 text-[#982a32]">{message}</p>}
          <Button type="submit" disabled={authPending}>{authPending ? 'Validando…' : 'Entrar como barbearia'}</Button>
          <p className="text-muted">Acesso simulado, válido apenas nesta sessão. Use credenciais fictícias.</p>
        </div>
        {!businessCredentials && <div className="mt-4"><Button kind="secondary" onClick={() => { setSignupRole('business'); go('signup') }}>Cadastrar minha barbearia</Button></div>}
      </form>
    </div>
  } else if (page === 'login' || page === 'signup') {
    const signup = page === 'signup'
    const registeringBusiness = signup && signupRole === 'business'
    content = <div className="flex min-h-dvh flex-col pt-3">
      <Header title={signup ? 'Criar conta' : undefined} back={() => go(signup ? 'login' : 'tour')} />
      <form key={page} className={`${column} flex flex-1 flex-col gap-6 pb-6 pt-3`} onSubmit={handleAuth}>
        {!signup && <Brand mode="auth" />}
        <div className="space-y-3">
          <h1 className={heading}>{registeringBusiness ? 'Cadastre sua barbearia' : signup ? 'Mais tempo livre começa aqui.' : 'Bom te ver por aqui.'}</h1>
          <p className="text-muted">{registeringBusiness ? 'Abra uma fila virtual e acompanhe seus atendimentos em um só lugar.' : signup ? 'Só o básico para guardar seu lugar na fila.' : 'Entre e deixe a espera com a gente.'}</p>
        </div>
        {signup && <fieldset className="space-y-2">
          <legend className="mb-2 font-semibold-weight">Tipo de cadastro</legend>
          <div className="grid grid-cols-2 gap-2">
            {([{ id: 'client', label: 'Sou cliente', icon: 'person' }, { id: 'business', label: 'Sou barbearia', icon: 'scissors' }] as const).map(option => <label key={option.id} className={`relative flex min-h-[54px] cursor-pointer flex-wrap items-center justify-center gap-2 rounded-[14px] border px-2 py-2 text-center font-semibold-weight focus-within:outline-2 focus-within:outline-offset-2 ${signupRole === option.id ? 'border-pine bg-mint text-pine' : 'border-line bg-white'}`}>
              <input type="radio" name="role" value={option.id} checked={signupRole === option.id} onChange={() => { setSignupRole(option.id); setMessage('') }} className="sr-only" /><Icon name={option.icon} />{option.label}
            </label>)}
          </div>
        </fieldset>}
        {registeringBusiness ? businessCredentials ? <div className="space-y-3"><p className="text-muted">{systemMode === 'exclusive' ? 'Este app é exclusivo de uma barbearia, que já está cadastrada.' : 'Já existe uma barbearia cadastrada nesta sessão.'}</p><Button kind="secondary" onClick={() => openBusinessLogin('login')}>Acessar como barbearia</Button></div> : <div className="space-y-4">
          <PhotoGalleryEditor photos={businessPhotos} onChange={setBusinessPhotos} />
          <BusinessFields />
          <div className="space-y-4 rounded-[20px] border border-line p-4">
            <p className="font-semibold-weight">Dados de acesso ao painel</p>
            <Field name="business-email" label="E-mail da barbearia" placeholder="barbearia@exemplo.com" icon="mail" type="email" autoComplete="username" expanded />
            <Field name="business-password" label="Senha da barbearia" placeholder="Crie uma senha fictícia" icon="eye" type="password" minLength={8} autoComplete="new-password" expanded />
            <p className="text-muted">Use pelo menos 8 caracteres.</p>
          </div>
        </div> : <div className="space-y-[15px]">
          {signup && <PhotoPicker label="Foto de perfil (opcional)" value={avatar} onChange={setAvatar} />}
          {signup && <Field name="name" label="Nome" placeholder="João Silva" icon="person" autoComplete="name" />}
          <Field name="phone" label="Telefone" placeholder={signup ? '(11) 99999-4321' : '(11) 99999-9999'} icon="phone" type="tel" autoComplete="tel" />
          {signup && <Field name="email" label="Email" placeholder="joao.silva@email.com" icon="mail" type="email" autoComplete="email" />}
          <Field name="password" label="Senha" placeholder={signup ? '••••••••••' : 'Digite sua senha'} icon="eye" type="password" autoComplete={signup ? 'new-password' : 'current-password'} minLength={signup ? 8 : undefined} />
          {signup ? <p className="text-[11px] text-muted">Use pelo menos 8 caracteres.</p> : <div className="flex justify-end"><button type="button" className="min-h-11 font-medium font-medium-weight text-xs text-pine hover:underline" onClick={() => setModal('recover')}>Esqueci minha senha</button></div>}
        </div>}
        {message && <p role="status" className="text-pine">{message}</p>}
        {signup ? (!registeringBusiness || !businessCredentials) && <div className="mt-auto space-y-4 pt-8">
          <p className="text-center text-sm text-muted">{registeringBusiness ? 'Use dados fictícios. A barbearia ficará visível apenas nesta demonstração.' : 'Conta simulada. Use dados fictícios.'}</p>
          <Button type="submit" disabled={authPending}>{authPending ? 'Cadastrando…' : registeringBusiness ? 'Cadastrar barbearia' : 'Criar conta'}</Button>
        </div> : <>
          <div className="space-y-4">
            <Button type="submit">Entrar</Button>
            <p className="flex items-center gap-3 text-[11px] text-muted before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">ou</p>
            <Button kind="secondary" onClick={() => { setName('João'); go('home') }}>Entrar com Google</Button>
            <p className="text-center text-sm text-muted">Acesso simulado. Use dados fictícios.</p>
          </div>
          <div className="mt-auto space-y-2 pt-4">
            <div className="flex flex-wrap items-center justify-center gap-1.5 text-xs"><span className="text-muted">Novo por aqui?</span><button type="button" className="min-h-11 font-semibold font-semibold-weight text-pine hover:underline" onClick={() => { setSignupRole('client'); go('signup') }}>Criar conta</button></div>
            <Button kind="secondary" icon="scissors" onClick={() => openBusinessLogin('login')}>Acessar como barbearia</Button>
            <Button kind="secondary" icon="person" onClick={() => go('barberLogin')}>Acessar como barbeiro</Button>
            <button type="button" onClick={() => go('devLogin')} className="min-h-11 w-full text-[11px] text-muted hover:underline">Acesso da equipe de desenvolvimento</button>
          </div>
        </>}
      </form>
    </div>
  } else if (page === 'barberLogin' || page === 'barberArea') {
    const me = barberSession === null ? undefined : team[barberSession]
    if (page === 'barberArea' && me && barberSession !== null && business) {
      const mine = businessLine.filter(ticket => (ticket.status === 'called' || ticket.status === 'serving') && ticket.barber === barberSession)
      const forMe = businessLine.filter(ticket => ticket.status === 'waiting' && (ticket.barber === null || ticket.barber === barberSession))
      const lunchNow = onLunch(me, clock)
      const nextForMe = forMe[0]
      const nextReason = nextForMe ? callBlockReason(nextForMe, barberSession) : null
      const ticketName = (ticket: Ticket) => ticket.customer ?? name
      const waitedLabel = (ticket: Ticket) => {
        const minutes = Math.floor((Date.now() - ticket.time) / 60000)
        return minutes < 1 ? 'Entrou agora há pouco' : `Aguardando há ${minutes} min`
      }
      const statusText = !me.available ? 'Pausado pelo dono' : lunchNow ? `Em almoço até ${me.lunch?.end}` : mine.length ? 'Em atendimento' : 'Disponível'
      const top = (title: string) => <header className="flex items-center justify-between pt-6"><p className="font-semibold font-semibold-weight text-lg">{title}</p><span className="rounded-full bg-line/60 px-2.5 py-1 font-semibold font-semibold-weight text-[10px] tracking-wide text-muted">BARBEIRO</span></header>
      const banner = message && <p role="status" className="rounded-xl bg-mint p-4 text-pine">{message}</p>
      const intro = <div className="flex items-center gap-3">
        <Photo file={me.image ?? ''} label={me.name} className="size-14 shrink-0 rounded-full" />
        <div className="min-w-0 flex-1"><h1 className="break-words font-bold font-bold-weight text-xl leading-tight">Olá, {me.name}.</h1><p className="break-words text-[11px] text-muted">{business.name}</p></div>
        <span className={`shrink-0 rounded-full px-2.5 py-1 font-semibold font-semibold-weight text-[11px] ${me.available && !lunchNow ? 'bg-mint text-pine' : 'bg-[#fff6d6] text-[#7a5a00]'}`}>{statusText}</span>
      </div>
      if (barberTab === 'lunch') {
        content = <div className={`${column} space-y-5 pb-8`}>
          {top('Almoço')}
          {intro}
          <div className="space-y-2"><h2 className={heading}>Seu horário de almoço.</h2><p className="text-muted">Durante o almoço você não recebe chamadas e não aparece para novos clientes.</p></div>
          {banner}
          {me.lunchLocked ? <section className={`${card} space-y-2 p-5`}>
            <p className="font-semibold font-semibold-weight">{me.lunch ? `Almoço: ${me.lunch.start} às ${me.lunch.end}` : 'Nenhum horário de almoço definido'}</p>
            <p className="rounded-xl bg-[#fff6d6] p-3 text-xs text-[#7a5a00]">O dono da barbearia bloqueou a alteração do horário de almoço. Fale com ele para mudar.</p>
          </section> : <form key={`${me.lunch?.start}-${me.lunch?.end}`} className={`${card} space-y-4 p-5`} onSubmit={event => {
            event.preventDefault()
            if (me.lunchLocked) return
            const data = new FormData(event.currentTarget)
            const start = String(data.get('lunch-start') ?? '')
            const end = String(data.get('lunch-end') ?? '')
            if (!start || !end) { setMessage('Informe o início e o fim do almoço.'); return }
            if (start >= end) { setMessage('O almoço precisa começar antes de terminar.'); return }
            setTeam(previous => previous.map((item, index) => index === barberSession ? { ...item, lunch: { start, end } } : item))
            setMessage('Horário de almoço salvo.')
          }}>
            <div className="grid grid-cols-2 gap-3">
              <label className="space-y-1 text-xs text-muted">Início<input name="lunch-start" type="time" required defaultValue={me.lunch?.start} className="h-12 w-full rounded-[14px] border border-line bg-white px-3 text-sm text-ink" /></label>
              <label className="space-y-1 text-xs text-muted">Fim<input name="lunch-end" type="time" required defaultValue={me.lunch?.end} className="h-12 w-full rounded-[14px] border border-line bg-white px-3 text-sm text-ink" /></label>
            </div>
            <Button type="submit" icon="check">Salvar horário</Button>
            {me.lunch && <Button kind="secondary" onClick={() => { setTeam(previous => previous.map((item, index) => index === barberSession ? { ...item, lunch: undefined } : item)); setMessage('Horário de almoço removido.') }}>Remover horário</Button>}
          </form>}
          <button type="button" onClick={() => { setBarberSession(null); if (me.owner) setBusinessTab('dashboard'); go(me.owner ? 'business' : 'login') }} className="min-h-11 w-full font-semibold font-semibold-weight">{me.owner ? 'Voltar ao painel da barbearia' : 'Sair da área do barbeiro'}</button>
        </div>
      } else {
        content = <div className={`${column} space-y-5 pb-8`}>
          {top('Minha fila')}
          {intro}
          {banner}
          {mine.map(ticket => <section key={ticket.id} className="space-y-3 rounded-[20px] bg-ink p-5 text-white">
            <p className="text-[11px] text-white/70">{ticket.status === 'called' ? 'Cliente chamado' : 'Em atendimento'}</p>
            <p className="break-words font-bold font-bold-weight text-2xl">{ticketName(ticket)}</p>
            <p className="text-xs text-white/70">{ticket.service}</p>
            {ticket.status === 'called' && <Button icon="check" onClick={() => changeBusinessTicket(ticket, 'serving')}>Iniciar atendimento</Button>}
            {ticket.status === 'serving' && <Button icon="check" onClick={() => changeBusinessTicket(ticket, 'done')}>Concluir atendimento</Button>}
            <button type="button" onClick={() => { setCancelTicketId(ticket.id); setModal('businessCancel') }} className="min-h-11 w-full font-semibold font-semibold-weight text-sm text-white/80">{ticket.status === 'called' ? 'Cliente não compareceu' : 'Cancelar atendimento'}</button>
          </section>)}
          <section className="space-y-3 rounded-[20px] bg-ink p-5 text-white">
            <p className="text-[11px] text-white/70">Próximo para você</p>
            {nextForMe ? <>
              <p className="break-words font-bold font-bold-weight text-2xl">{ticketName(nextForMe)}</p>
              <p className="text-xs text-white/70">{waitedLabel(nextForMe)} • {nextForMe.barber === null ? 'Primeiro barbeiro disponível' : 'Escolheu você'}{nextForMe.arriving ? ' • Presença confirmada' : ''}</p>
              {nextReason ? <p className="rounded-xl bg-white/10 p-3 text-xs">{nextReason}</p> : <Button icon="bell" onClick={() => callTicket(nextForMe, barberSession)}>Chamar Próximo</Button>}
            </> : <>
              <p className="font-bold font-bold-weight text-xl">Ninguém esperando</p>
              <p className="text-xs text-white/70">Quando alguém escolher você ou o primeiro disponível, aparece aqui.</p>
            </>}
          </section>
          <section className="space-y-3">
            <h2 className="font-semibold font-semibold-weight">Aguardando ({forMe.length})</h2>
            {forMe.length ? <ol className="space-y-3">{forMe.map((ticket, index) => <li key={ticket.id} className={`${card} space-y-2.5 p-3.5`}>
              <div className="flex items-center gap-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-mint font-semibold font-semibold-weight text-pine">{index + 1}</span>
                <div className="min-w-0 flex-1"><p className="break-words font-semibold font-semibold-weight">{ticketName(ticket)}</p><p className="text-[11px] text-muted">{waitedLabel(ticket)}</p></div>
                <span className={`shrink-0 rounded-full px-2.5 py-1 font-semibold font-semibold-weight text-[11px] ${ticket.barber === null ? 'bg-canvas text-muted' : 'bg-mint text-pine'}`}>{ticket.barber === null ? 'Primeiro disponível' : 'Escolheu você'}</span>
              </div>
              <button type="button" aria-label={`Chamar ${ticketName(ticket)}`} onClick={() => callTicket(ticket, barberSession)} className="min-h-10 w-full rounded-lg bg-green px-2 text-[11px] font-semibold font-semibold-weight text-ink">Chamar</button>
            </li>)}</ol> : <p className={`${card} p-5 text-muted`}>Nenhum cliente aguardando por você agora.</p>}
            <p className="text-center text-[11px] text-muted">Clientes que escolheram outro barbeiro aparecem só para ele.</p>
          </section>
          {me.owner && <Button kind="secondary" onClick={() => { setBarberSession(null); setBusinessTab('dashboard'); go('business') }}>Voltar ao painel da barbearia</Button>}
        </div>
      }
    } else {
      content = <div className="pt-3"><Header title="Acesso do barbeiro" back={() => go('login')} />
        <form className={`${column} pt-4 pb-10`} onSubmit={handleAuth}>
          <div className={`${card} space-y-5 p-5 sm:p-7`}>
            <span className="grid size-[52px] place-items-center rounded-[14px] bg-mint"><Icon name="scissors" /></span>
            <div className="space-y-2">
              <p className="font-semibold-weight text-pine">Área do barbeiro</p>
              <h1 className={heading}>Veja sua fila.</h1>
              <p className="text-muted">Use o e-mail e a senha que o dono da barbearia cadastrou para você.</p>
            </div>
            <Field name="barber-email" label="E-mail" placeholder="barbeiro@exemplo.com" icon="mail" type="email" autoComplete="username" expanded />
            <Field name="barber-password" label="Senha" placeholder="Digite sua senha" icon="eye" type="password" autoComplete="current-password" expanded />
            {message && <p role="alert" className="rounded-xl bg-[#fff1f1] p-3 text-[#982a32]">{message}</p>}
            <Button type="submit" disabled={authPending}>{authPending ? 'Validando…' : 'Entrar como barbeiro'}</Button>
            <p className="text-muted">Acesso simulado, válido apenas nesta sessão. Use credenciais fictícias.</p>
          </div>
        </form>
      </div>
    }
  } else if (page === 'devLogin' || page === 'dev') {
    if (page === 'dev' && devSignedIn) {
      const registered = shops.filter(item => item.open !== undefined)
      content = <div className="pt-3"><Header title="Painel dev" back={() => go('login')} action={<span className="rounded-full bg-line/60 px-2.5 py-1 font-semibold font-semibold-weight text-[10px] tracking-wide text-muted">DEV</span>} />
        <section className={`${column} space-y-5 pb-10 pt-3`}>
          <div className="space-y-2"><h1 className={heading}>Como o sistema vai funcionar?</h1><p className="text-muted">Escolha o modo de operação do app para todos os clientes e barbearias.</p></div>
          <fieldset className="space-y-3">
            <legend className="sr-only">Modo do sistema</legend>
            {systemModes.map(option => <label key={option.id} className={`relative flex cursor-pointer items-start gap-3 rounded-[20px] border p-4 focus-within:outline-2 focus-within:outline-offset-2 ${systemMode === option.id ? 'border-pine bg-mint' : 'border-line bg-white'}`}>
              <input type="radio" name="system-mode" value={option.id} checked={systemMode === option.id} onChange={() => setConfig(previous => ({ ...previous, mode: option.id }))} className="sr-only" />
              <span className="min-w-0 flex-1"><span className="block font-semibold font-semibold-weight">{option.title}</span><span className="mt-0.5 block text-xs text-muted">{option.text}</span></span>
              {systemMode === option.id ? <Icon name="selected" /> : <span className="size-[21px] shrink-0 rounded-full border-2 border-line" />}
            </label>)}
          </fieldset>
          {systemMode === 'exclusive' && <div className={`${card} space-y-2 p-4`}>
            <label htmlFor="exclusive-shop" className="block font-semibold font-semibold-weight">Barbearia do app exclusivo</label>
            <select id="exclusive-shop" value={config.exclusiveShopId ?? ''} onChange={event => setConfig(previous => ({ ...previous, exclusiveShopId: event.target.value === '' ? null : Number(event.target.value) }))} className="h-12 w-full rounded-[14px] border border-line bg-white px-3 text-sm">
              <option value="">Automático (a barbearia cadastrada)</option>
              {shops.map(item => <option key={item.id} value={item.id}>{item.name}{item.open === undefined ? ' (demonstração)' : ''}</option>)}
            </select>
            <p className="text-xs text-muted">{exclusiveShop ? `Os clientes abrem direto em: ${exclusiveShop.name}.` : 'Nenhuma barbearia cadastrada ainda. Os clientes verão o aviso "App em configuração".'}</p>
          </div>}
          <div className={`${card} space-y-1 p-4 text-sm`}>
            <p className="font-semibold font-semibold-weight">Resumo</p>
            <p className="text-muted">Modo atual: {systemModes.find(option => option.id === systemMode)?.title}</p>
            <p className="text-muted">Barbearias cadastradas: {registered.length}</p>
            <p className="text-muted">Barbearias visíveis para o cliente: {catalog.length}</p>
          </div>
          <p className="rounded-[14px] bg-mint p-4 text-xs text-pine">Esta configuração fica salva neste navegador. Para valer para todos os usuários do app, ela precisa ficar em um servidor, o que é a próxima etapa do projeto.</p>
          <Button icon="arrow" onClick={() => go('welcome')}>Abrir o app como cliente</Button>
          <button type="button" onClick={() => { setDevSignedIn(false); go('login') }} className="min-h-11 w-full font-semibold font-semibold-weight">Sair do acesso dev</button>
        </section>
      </div>
    } else {
      content = <div className="flex min-h-dvh flex-col pt-3"><Header title="Acesso dev" back={() => go('login')} />
        <form className={`${column} flex flex-1 flex-col gap-6 pb-6 pt-3`} onSubmit={submitDev}>
          <div className="space-y-3"><h1 className={heading}>Área da equipe de desenvolvimento.</h1><p className="text-muted">Informe o código de acesso para escolher como o sistema funciona.</p></div>
          <Field name="dev-code" label="Código de acesso" placeholder="Digite o código" icon="eye" type="password" autoComplete="off" expanded />
          {message && <p role="alert" className="text-[#982a32]">{message}</p>}
          <div className="mt-auto space-y-3 pt-6"><Button type="submit">Entrar</Button><p className="text-center text-[11px] text-muted">Este código é uma trava da prévia, não substitui um login com servidor.</p></div>
        </form>
      </div>
    }
  } else if (page === 'home' && systemMode === 'exclusive') {
    content = exclusiveShop ? renderShop(true) : <div className="mx-auto w-full max-w-[1000px] px-6 pb-10 pt-3"><header className="flex min-h-[68px] items-center"><Brand /></header><div className={`${card} mt-4 space-y-2 p-5`}><h1 className={heading}>App em configuração</h1><p className="text-muted">A barbearia ainda não terminou de configurar o app. Volte em breve.</p></div></div>
  } else if (page === 'home') {
    const visible = filter === 'saved' ? catalog.filter(item => favorites.includes(item.id)) : filter === 'wait' ? [...catalog].sort((a, b) => estimate(a.id) - estimate(b.id)) : catalog
    content = <div className="mx-auto w-full max-w-[1000px] px-6 pb-10 pt-3">
      <header className="flex min-h-[68px] flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <div className="flex flex-wrap items-center gap-x-3"><Brand /><button className="min-h-11 font-medium font-medium-weight text-xs text-pine hover:underline" onClick={() => setModal('location')}>Vila Mariana <span className="[font-family:'Poppins:Medium','Noto_Sans_Math:Regular','Noto_Sans_Symbols2:Regular','Noto_Sans_Symbols:Medium','Noto_Sans:Medium',sans-serif]">⌄</span></button></div>
      </header>
      <div className="mb-3 mt-3 space-y-2">
        <h1 className="break-words font-bold font-bold-weight text-[24px] leading-tight tracking-[-0.5px]">Seu tempo vale mais, {name}.</h1>
        <p className="text-xs text-muted">Escolha sua barbearia e espere de onde quiser.</p>
      </div>
      <div className="mb-2.5 flex items-center justify-between gap-3">
        <h2 className="font-semibold font-semibold-weight text-base">{filter === 'saved' ? 'Barbearias salvas' : 'Barbearias próximas'}</h2>
        <button onClick={() => setModal('filter')} className="min-h-11 font-medium font-medium-weight text-[11px] text-pine hover:underline">Filtrar</button>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {visible.map(item => <article key={item.id} className={`${card} overflow-hidden`}>
          <div className="relative flex justify-end pr-2.5"><Photo label={`Interior da ${item.name}`} file={item.image} className="absolute inset-0 h-full w-full" /><OpenBadge open={item.open} /><span aria-hidden="true" className="h-[91px] md:h-40" /></div>
          <div className="space-y-2 p-3.5">
            <div className="flex items-center justify-between gap-2">
              <button onClick={() => openShop(item.id)} className="-my-2 min-h-11 min-w-0 break-words text-left font-semibold font-semibold-weight text-[15px] hover:underline">{item.name}</button>
              {item.score && <span className="flex items-center gap-1 font-semibold font-semibold-weight text-[11px]"><Icon name="star" />{item.score}</span>}
            </div>
            <div className={`flex flex-wrap justify-between gap-x-2 text-muted ${item.distance ? 'text-[10px]' : 'text-sm'}`}><span>{item.distance ? `${item.distance} de você` : item.area}</span><span>{peopleLabel(peopleAhead(item.id))} na fila</span></div>
            <div className="grid grid-cols-[100px_minmax(0,1fr)] items-center gap-3">
              <div><p className="font-bold font-bold-weight text-lg">{estimate(item.id)} min</p><p className="text-[9px] text-muted">espera média</p></div>
              <Button onClick={() => openShop(item.id)}>{item.open === false ? 'Ver barbearia' : 'Entrar na fila'}</Button>
            </div>
          </div>
        </article>)}
        {!visible.length && <p className={`${card} p-5 text-muted`}>{filter === 'saved' ? 'Nenhuma barbearia salva. Toque em “Salvar” na página de uma barbearia para encontrá-la aqui.' : 'Ainda não há barbearias cadastradas por aqui. Volte em breve.'}</p>}
      </div>
    </div>
  } else if (page === 'shop') {
    content = renderShop(false)
  } else if (page === 'service') {
    content = <div className="flex min-h-dvh flex-col pt-3">
      <Header title="Seu atendimento" back={() => go(shopPage)} />
      <div className={`${column} flex flex-1 flex-col gap-6 pb-6 pt-3`}>
        <Steps step={1} />
        <div className="space-y-2"><h1 className={heading}>Qual serviço você quer?</h1><p className="break-words text-muted">{shop.name} · Escolha o que você precisa hoje.</p></div>
        <fieldset className="space-y-3">
          <legend className="sr-only">Serviço</legend>
          {services.map((item, index) => <label key={item.name} className={`relative flex min-h-[76px] cursor-pointer items-center gap-3 rounded-[20px] border p-4 focus-within:outline-2 focus-within:outline-offset-2 ${service === index ? 'border-pine bg-mint' : 'border-line bg-white'}`}>
            <input type="radio" name="service" checked={service === index} onChange={() => setService(index)} className="sr-only" />
            <Icon name="scissors" /><span className="min-w-0 flex-1"><span className="block font-semibold-weight">{item.name}</span><span className="block text-muted">{item.detail}</span></span>
            <span className="shrink-0 font-semibold-weight text-pine">{item.duration} min</span>
          </label>)}
        </fieldset>
        <p className="mt-auto rounded-[14px] bg-mint p-4 text-pine">A duração do serviço é uma estimativa e não inclui a espera na fila.</p>
        <Button icon="arrow" onClick={() => go('barber')}>Continuar</Button>
      </div>
    </div>
  } else if (page === 'barber' || page === 'confirm') {
    const confirm = page === 'confirm'
    content = <div className="flex min-h-dvh flex-col pt-3">
      <Header title={confirm ? 'Tudo certo?' : 'Seu atendimento'} back={() => go(confirm ? 'barber' : 'service')} />
      <div className={`${column} flex flex-1 flex-col gap-[22px] pb-6 pt-3`}>
        <Steps step={confirm ? 3 : 2} />
        <div className="space-y-2.5">
          <h1 className={heading}>{confirm ? 'Seu lugar está quase garantido.' : 'Com quem vai ser?'}</h1>
          <p className={`${confirm ? 'text-[13px]' : 'text-xs'} break-words text-muted`}>{confirm ? 'Confira os detalhes e entre na fila. Depois, é só seguir com seu dia.' : `${shop.name} • Você escolhe.`}</p>
          {message && <p role="status" className="text-pine">{message}</p>}
        </div>
        {confirm ? <>
          <div className={`${card} space-y-[18px] p-[18px]`}>
            <div className="flex items-center gap-3"><Photo key={shop.image} file={shop.image} label={`Interior da ${shop.name}`} className="size-[59px] shrink-0 rounded-[14px]" /><div className="min-w-0 space-y-1 break-words"><p className="text-[10px] text-muted">BARBEARIA</p><p className="font-semibold font-semibold-weight">{shop.name}</p><p className="text-[10px] text-muted">{shop.area}{shop.distance && ` • a ${shop.distance}`}</p></div></div>
            <div className="space-y-3 border-y border-line py-[18px]">
              <div className="flex flex-wrap justify-between gap-2 text-sm"><span className="text-muted">Serviço</span><span className="font-semibold-weight">{services[service].name}</span></div>
              <div className="flex items-start gap-2.5 text-sm"><Icon name="summaryScissors" /><span className="flex-1 text-muted">Barbeiro</span><span className="min-w-0 break-words text-right font-semibold-weight">{barber === null ? 'Primeiro disponível' : currentBarber?.name}</span></div>
              {currentBarber && (shop.open === undefined || barber !== null) && <p className="break-words text-sm text-muted">{barber === null ? `${currentBarber.name} é o próximo disponível no momento.` : currentBarber.description}</p>}
            </div>
            <div className="grid grid-cols-2 gap-3"><div><p className="text-[10px] text-muted">Tempo estimado</p><p className="mt-1 font-bold font-bold-weight text-[28px] tracking-[-0.5px]">{estimate(shopId, barber)} min</p></div><div><p className="text-[10px] text-muted">Pessoas na frente</p><p className="mt-1 font-bold font-bold-weight text-[28px] tracking-[-0.5px]">{peopleLabel(peopleAhead(shopId))}</p></div></div>
          </div>
          <Note icon="noteBell" title="Você espera de onde quiser.">Avisamos quando estiver chegando sua vez. A previsão pode mudar um pouquinho.</Note>
          <div className="mt-auto space-y-3 pt-6"><Button icon="check" onClick={joinQueue}>Entrar na fila</Button><p className="text-center text-[10px] text-muted">Sem agendamento. Sem precisar ficar esperando lá.</p></div>
        </> : <>
          <div className="space-y-3" role="group" aria-label="Preferência de barbeiro">
            <button onClick={() => { setChoose(false); setBarber(null) }} aria-pressed={!choose} className={`flex min-h-[69px] w-full items-center gap-3 rounded-[20px] border px-4 py-2 text-left ${choose ? 'border-transparent bg-white' : 'border-pine bg-mint'}`}>
              <Icon name="zap" /><span className="flex-1"><span className="block font-semibold font-semibold-weight text-xs">Primeiro barbeiro disponível</span><span className="mt-1 block text-[10px] text-pine">Menos espera • cerca de {estimate(shopId)} min</span></span>{choose ? <span className="size-[21px] rounded-full border-2 border-line" /> : <Icon name="selected" />}
            </button>
            {shopBarbers.length > 0 && <button onClick={() => { setChoose(true); setBarber(previous => previous ?? shopBarbers[0].index) }} aria-pressed={choose} className={`flex min-h-[54px] w-full items-center gap-3 rounded-[14px] border px-4 py-2 text-left ${choose ? 'border-pine bg-mint' : 'border-transparent bg-white'}`}>
              <Icon name="scissors" /><span className="flex-1 font-medium font-medium-weight text-[13px]">Escolher barbeiro</span>{choose ? <Icon name="selected" /> : <span className="size-[21px] rounded-full border-2 border-line" />}
            </button>}
          </div>
          {shopBarbers.length > 0 && <div className="space-y-2.5" role="group" aria-label="Barbeiros disponíveis">
            <p className="font-medium font-medium-weight text-[11px] text-muted">Conheça quem está atendendo hoje</p>
            {shopBarbers.map(({ index, ...item }) => <button key={index} onClick={() => { setChoose(true); setBarber(index) }} aria-pressed={choose && barber === index} className={`flex min-h-[72px] w-full items-center gap-3 rounded-[14px] border p-3 text-left ${choose && barber === index ? 'border-pine bg-mint' : 'border-transparent bg-white hover:border-line'}`}>
              {item.image ? <Photo file={item.image} label={item.name} className="size-[46px] shrink-0 rounded-full" /> : <span className="grid size-[46px] shrink-0 place-items-center rounded-full bg-mint"><Icon name="person" /></span>}<span className="min-w-0 flex-1 break-words"><span className="block font-semibold-weight text-[13px]">{item.name}</span><span className="mt-0.5 block text-[11px] text-muted">{item.description}</span></span><span className="shrink-0 text-right"><span className="block font-semibold-weight text-[13px]">{estimate(shopId, index)} min</span><span className="block text-[9px] text-muted">em média</span></span>
            </button>)}
          </div>}
          <div className="mt-auto space-y-4 pt-8"><Note icon="noteClock" title="Seu lugar, sem horário marcado.">É fila virtual: a previsão acompanha o ritmo dos atendimentos.</Note><Button icon="arrow" onClick={() => go('confirm')}>Continuar</Button></div>
        </>}
      </div>
    </div>
  } else if (page === 'barberForm' && business && businessSignedIn) {
    const member = editingBarber === null ? undefined : team[editingBarber]
    const asOwner = member ? !!member.owner : ownerForm
    content = <div className="pt-3">
      <Header title="Equipe de barbeiros" back={() => go('business')} />
      <div className={`${column} pb-10 pt-3`}>
        <form className={`${card} space-y-5 p-5 sm:p-7`} onSubmit={async event => {
          event.preventDefault()
          if (authPending) return
          const data = new FormData(event.currentTarget)
          const barberName = readText(data, 'barber-name')
          const description = readText(data, 'barber-specialty')
          const email = readText(data, 'barber-email').toLowerCase()
          const password = String(data.get('barber-password') ?? '')
          const lunchStart = String(data.get('lunch-start') ?? '')
          const lunchEnd = String(data.get('lunch-end') ?? '')
          if (barberName.length < 2 || description.length < 2) { setMessage('Preencha o nome e a especialidade do profissional.'); return }
          if (!asOwner && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setMessage('Informe um e-mail válido para o acesso do barbeiro.'); return }
          if (!asOwner && (email === businessCredentials?.email || team.some((item, index) => index !== editingBarber && item.email === email))) { setMessage('Este e-mail já está em uso. Use um e-mail diferente para cada acesso.'); return }
          if (!asOwner && (!member?.digest || password) && password.length < 8) { setMessage(member?.digest ? 'A nova senha precisa ter pelo menos 8 caracteres.' : 'Defina uma senha de acesso com pelo menos 8 caracteres.'); return }
          if (!lunchStart !== !lunchEnd) { setMessage('Preencha o início e o fim do almoço, ou deixe os dois em branco.'); return }
          if (lunchStart && lunchStart >= lunchEnd) { setMessage('O almoço precisa começar antes de terminar.'); return }
          setAuthPending(true)
          try {
            const salt = password ? crypto.randomUUID() : member?.salt
            const digest = password && salt ? await demoPasswordDigest(password, salt) : member?.digest
            const updated: TeamMember = { name: barberName, description, available: data.has('barber-available'), image: barberImage, email: asOwner ? undefined : email, salt, digest, lunch: lunchStart ? { start: lunchStart, end: lunchEnd } : undefined, lunchLocked: asOwner ? false : !data.has('barber-lunch-allowed'), owner: asOwner || undefined }
            setTeam(previous => editingBarber === null ? [...previous, updated] : previous.map((item, index) => index === editingBarber ? updated : item))
            setBusinessTab('team')
            go('business')
            setMessage(member ? 'Cadastro do barbeiro atualizado.' : 'Barbeiro cadastrado na equipe.')
          } catch {
            setMessage('Não foi possível salvar o acesso nesta prévia. Tente novamente.')
          } finally {
            setAuthPending(false)
          }
        }}>
          <span className="grid size-[52px] place-items-center rounded-[14px] bg-mint"><Icon name="scissors" /></span>
          <div className="space-y-2">
            <h1 className={heading}>{asOwner ? 'Meu perfil de barbeiro' : member ? 'Editar barbeiro' : 'Cadastrar barbeiro'}</h1>
            <p className="text-muted">{asOwner ? 'Você usa o mesmo login da barbearia. Aqui define como aparece para os clientes.' : 'Informe como esse profissional vai aparecer para os clientes.'}</p>
          </div>
          <PhotoPicker label="Foto do barbeiro" value={barberImage} onChange={setBarberImage} />
          <Field label="Nome do barbeiro" name="barber-name" icon="person" placeholder="Ex.: Rafael Costa" defaultValue={member?.name} minLength={2} expanded />
          <Field label="Especialidade" name="barber-specialty" icon="scissors" placeholder="Ex.: Degradê e corte clássico" defaultValue={member?.description} minLength={2} expanded />
          <label className="flex min-h-11 cursor-pointer items-start gap-3 rounded-[14px] bg-mint p-3">
            <input name="barber-available" type="checkbox" defaultChecked={member?.available ?? true} className="mt-1 size-5 shrink-0 accent-pine" />
            <span><span className="block font-semibold-weight text-pine">Disponível para novos atendimentos</span><span className="block text-muted">Quando disponível, o profissional aparece na escolha de barbeiro.</span></span>
          </label>
          {!asOwner && <fieldset className="min-w-0 space-y-4 rounded-[14px] border border-line p-4">
            <legend className="px-1 font-semibold font-semibold-weight">Acesso do barbeiro</legend>
            <p className="text-xs text-muted">O barbeiro entra com este e-mail e senha para ver a fila e chamar clientes.</p>
            <Field label="E-mail do barbeiro" name="barber-email" icon="mail" type="email" placeholder="barbeiro@exemplo.com" defaultValue={member?.email} autoComplete="off" expanded />
            <div className="space-y-2">
              <label htmlFor="barber-password" className="block font-medium font-medium-weight text-sm">{member?.digest ? 'Nova senha (deixe em branco para manter)' : 'Senha de acesso'}</label>
              <input id="barber-password" name="barber-password" type="password" autoComplete="new-password" minLength={8} required={!member?.digest} placeholder="Mínimo de 8 caracteres" className="h-[54px] w-full rounded-[14px] border border-line bg-white px-3.5 text-sm placeholder:text-muted" />
            </div>
          </fieldset>}
          <fieldset className="min-w-0 space-y-3 rounded-[14px] border border-line p-4">
            <legend className="px-1 font-semibold font-semibold-weight">Horário de almoço</legend>
            <div className="grid grid-cols-2 gap-3">
              <label className="space-y-1 text-xs text-muted">Início<input name="lunch-start" type="time" defaultValue={member?.lunch?.start} className="h-12 w-full rounded-[14px] border border-line bg-white px-3 text-sm text-ink" /></label>
              <label className="space-y-1 text-xs text-muted">Fim<input name="lunch-end" type="time" defaultValue={member?.lunch?.end} className="h-12 w-full rounded-[14px] border border-line bg-white px-3 text-sm text-ink" /></label>
            </div>
            {!asOwner && <label className="flex min-h-11 cursor-pointer items-start gap-3 rounded-[14px] bg-mint p-3">
              <input name="barber-lunch-allowed" type="checkbox" defaultChecked={!member?.lunchLocked} className="mt-1 size-5 shrink-0 accent-pine" />
              <span><span className="block font-semibold-weight text-pine">Permitir que o barbeiro marque o almoço</span><span className="block text-muted">Desmarque para bloquear: o barbeiro vê o horário, mas não consegue alterar.</span></span>
            </label>}
            <p className="text-[11px] text-muted">Durante o almoço, o barbeiro não recebe chamadas e não aparece para novos clientes.</p>
          </fieldset>
          {message && <p role="alert" className="text-[#982a32]">{message}</p>}
          <Button type="submit" icon="check" disabled={authPending}>{authPending ? 'Salvando…' : member ? 'Salvar alterações' : asOwner ? 'Adicionar meu perfil' : 'Cadastrar barbeiro'}</Button>
        </form>
      </div>
    </div>
  } else if (page === 'business' && business && businessSignedIn) {
    const waiting = businessLine.filter(ticket => ticket.status === 'waiting')
    const confirmed = waiting.filter(ticket => ticket.arriving)
    const history = businessTickets.filter(ticket => !openTicket(ticket))
    const doneToday = history.filter(ticket => ticket.status === 'done')
    const absences = history.filter(ticket => ticket.status === 'cancelled')
    const ticketName = (ticket: Ticket) => ticket.customer ?? name
    const waitedLabel = (ticket: Ticket) => {
      const minutes = Math.floor((Date.now() - ticket.time) / 60000)
      return minutes < 1 ? 'Entrou agora há pouco' : `Aguardando há ${minutes} min`
    }
    const dayIndex = new Date().getDay()
    const todayHours = settings.hours[(dayIndex + 6) % 7]
    const weekday = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' }).format(Date.now()).replace('-feira', '')
    const todayLabel = weekday.charAt(0).toUpperCase() + weekday.slice(1)
    const available = team.filter(member => member.available && !onLunch(member, clock)).length
    const nextCallable = waiting.find(ticket => !callBlockReason(ticket, null))
    const upNext = nextCallable ?? nextCustomer
    const paused = team.length - available
    const top = (title: string) => <header className="flex items-center justify-between pt-6"><p className="font-semibold font-semibold-weight text-lg">{title}</p><span className="rounded-full bg-line/60 px-2.5 py-1 font-semibold font-semibold-weight text-[10px] tracking-wide text-muted">GESTÃO</span></header>
    const banner = message && <p role="status" className="rounded-xl bg-mint p-4 text-pine">{message}</p>
    const memberChip = (member: TeamMember) => {
      const lunch = onLunch(member, clock)
      return <span className={`rounded-full px-2.5 py-1 font-semibold font-semibold-weight text-[11px] ${member.available && !lunch ? 'bg-mint text-pine' : 'bg-[#fff6d6] text-[#7a5a00]'}`}>{!member.available ? 'Pausado' : lunch ? 'Em almoço' : 'Disponível'}</span>
    }
    if (businessTab === 'history') {
      content = <div className="pt-3"><Header title="Histórico" back={() => setBusinessTab('dashboard')} />
        <section className={`${column} space-y-4 pb-8 pt-3`}>
          <div className="space-y-2"><h1 className={heading}>Atendimentos da sessão.</h1><p className="text-muted">Concluídos e cancelados aparecem aqui.</p></div>
          {history.length ? history.map(ticket => <article key={ticket.id} className={`${card} flex items-center justify-between gap-3 p-4`}>
            <div className="min-w-0"><p className="break-words font-semibold font-semibold-weight">{ticketName(ticket)}</p><p className="break-words text-xs text-muted">{ticket.service} • {barberName(ticket)} • {timeLabel(ticket.time)}</p></div>
            <span className={`shrink-0 rounded-full px-2.5 py-1 font-semibold font-semibold-weight text-[11px] ${ticket.status === 'done' ? 'bg-mint text-pine' : 'bg-canvas text-muted'}`}>{statusLabels[ticket.status]}</span>
          </article>) : <p className={`${card} p-5 text-muted`}>Ainda não há atendimentos concluídos ou cancelados.</p>}
        </section>
      </div>
    } else if (businessTab === 'line') {
      const shown = lineFilter === 'confirmed' ? confirmed : waiting
      content = <div className={`${column} space-y-5 pb-8`}>
        {top('Fila de clientes')}
        <div className="space-y-1">
          <h1 className={heading}>{waiting.length} {waiting.length === 1 ? 'cliente aguardando' : 'clientes aguardando'}</h1>
          <div className="flex items-center justify-between gap-2 text-xs text-muted"><span className="min-w-0 break-words">{business.name}</span><span className="flex shrink-0 items-center gap-1.5 font-semibold font-semibold-weight text-pine"><Icon name="dot" />Ao vivo • {timeLabel(Date.now())}</span></div>
        </div>
        {banner}
        <div className="flex gap-2">{([{ id: 'all', label: `Todos (${waiting.length})` }, { id: 'confirmed', label: `Confirmados (${confirmed.length})` }] as const).map(option => <button key={option.id} type="button" aria-pressed={lineFilter === option.id} onClick={() => setLineFilter(option.id)} className={`min-h-9 rounded-full border px-3.5 text-xs font-semibold font-semibold-weight ${lineFilter === option.id ? 'border-pine bg-mint text-pine' : 'border-line bg-white text-muted'}`}>{option.label}</button>)}</div>
        {shown.length ? <ol className="space-y-3">{shown.map(ticket => <li key={ticket.id} className={`${card} space-y-2.5 p-3.5`}>
          <div className="flex items-center gap-3">
            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-mint font-semibold font-semibold-weight text-pine">{waiting.indexOf(ticket) + 1}</span>
            <div className="min-w-0 flex-1"><p className="break-words font-semibold font-semibold-weight">{ticketName(ticket)}</p><p className="text-[11px] text-muted">{waitedLabel(ticket)} • {ticket.barber === null ? 'Primeiro disponível' : `Escolheu ${team[ticket.barber]?.name ?? 'um barbeiro'}`}</p></div>
            <span className={`shrink-0 rounded-full px-2.5 py-1 font-semibold font-semibold-weight text-[11px] ${ticket.arriving ? 'bg-mint text-pine' : 'bg-canvas text-muted'}`}>{ticket.arriving ? 'Confirmado' : 'Aguardando'}</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <button type="button" aria-label={`Chamar ${ticketName(ticket)}`} onClick={() => callTicket(ticket, null)} className="min-h-10 rounded-lg bg-green px-2 text-[11px] font-semibold font-semibold-weight text-ink">Chamar</button>
            <button type="button" aria-label={`Pular ${ticketName(ticket)}`} onClick={() => skipBusinessTicket(ticket)} className="min-h-10 rounded-lg border border-line bg-white px-2 text-[11px] font-semibold font-semibold-weight hover:bg-canvas">Pular</button>
            <button type="button" aria-label={`Remover ${ticketName(ticket)}`} onClick={() => changeBusinessTicket(ticket, 'cancelled')} className="min-h-10 rounded-lg border border-line bg-white px-2 text-[11px] font-semibold font-semibold-weight text-[#982a32] hover:bg-canvas">Remover</button>
          </div>
        </li>)}</ol> : <p className={`${card} p-5 text-muted`}>{lineFilter === 'confirmed' ? 'Ninguém confirmou presença ainda.' : 'Ainda não há clientes aguardando.'}</p>}
        <p className="text-center text-[11px] text-muted">Ordem de chegada • Primeiro barbeiro disponível</p>
        {isQa && <div className="space-y-3 border-t border-dashed border-line pt-4">
          <p className="text-center text-[10px] text-muted">Somente na demonstração</p>
          <Button kind="secondary" icon="person" disabled={!business.open} onClick={() => {
            const index = businessTickets.filter(ticket => ticket.customer).length
            const id = ++ticketId.current
            const customer = demoCustomers[index % demoCustomers.length]
            setTickets(previous => [{ id, customer, shopId: business.id, status: 'waiting', barber: team.length > 1 && index % 3 === 2 ? 1 : team.length && index % 3 === 1 ? 0 : null, service: services[index % services.length].name, time: Date.now(), arriving: index % 2 === 0 }, ...previous])
            setMessage(`${customer} entrou na fila de teste.`)
          }}>Adicionar cliente de teste</Button>
          {!business.open && <p className="text-center text-xs text-muted">Reabra a fila em Ajustes para receber novos clientes.</p>}
        </div>}
      </div>
    } else if (businessTab === 'team') {
      content = <div className={`${column} space-y-5 pb-8`}>
        {top('Sua equipe')}
        <div className="space-y-2"><h1 className={heading}>Quem faz acontecer.</h1><p className="text-xs text-muted">{team.length} {team.length === 1 ? 'barbeiro' : 'barbeiros'} • {available} {available === 1 ? 'disponível' : 'disponíveis'} agora</p></div>
        {banner}
        {team.length ? <ul className="space-y-3">{team.map((member, index) => <li key={index} className={`${card} space-y-2.5 p-3.5`}>
          <div className="flex items-center gap-3">
            <Photo file={member.image ?? ''} label={member.name} className="size-12 shrink-0 rounded-full" />
            <div className="min-w-0 flex-1"><p className="break-words font-semibold font-semibold-weight">{member.name}{member.owner ? ' (você)' : ''}</p><p className="break-words text-xs text-muted">{member.description}</p>{member.lunch && <p className="text-[11px] text-muted">Almoço {member.lunch.start}–{member.lunch.end}{member.lunchLocked ? ' • bloqueado para o barbeiro' : ''}</p>}</div>
            {memberChip(member)}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" aria-label={`Editar ${member.name}`} onClick={() => { setEditingBarber(index); setBarberImage(member.image ?? ''); go('barberForm') }} className="min-h-10 rounded-lg border border-line bg-white font-semibold font-semibold-weight text-[11px] hover:bg-canvas">Editar</button>
            <button type="button" aria-label={`${member.available ? 'Pausar' : 'Reativar'} ${member.name}`} onClick={() => {
              setTeam(previous => previous.map((item, position) => position === index ? { ...item, available: !item.available } : item))
              setMessage(member.available ? 'Profissional pausado. Os atendimentos existentes foram mantidos.' : 'Profissional disponível para novas escolhas.')
            }} className={`min-h-10 rounded-lg font-semibold font-semibold-weight text-[11px] ${member.available ? 'bg-[#fff6d6] text-[#7a5a00]' : 'bg-mint text-pine'}`}>{member.available ? 'Pausar' : 'Reativar'}</button>
          </div>
        </li>)}</ul> : <p className={`${card} p-5 text-muted`}>Nenhum barbeiro cadastrado. Adicione o primeiro profissional para que os clientes possam escolhê-lo ao entrar na fila.</p>}
        {!team.some(member => member.owner) && <section className={`${card} space-y-3 p-4`}>
          <h2 className="font-semibold font-semibold-weight">Você também atende?</h2>
          <p className="text-xs text-muted">Adicione seu perfil de barbeiro para os clientes poderem escolher você e para ter a sua própria fila. Você usa o mesmo login da barbearia.</p>
          <Button kind="secondary" icon="scissors" onClick={() => { setOwnerForm(true); setEditingBarber(null); setBarberImage(''); go('barberForm') }}>Adicionar meu perfil de barbeiro</Button>
        </section>}
        <Button icon="person" onClick={() => { setOwnerForm(false); setEditingBarber(null); setBarberImage(''); go('barberForm') }}>Cadastrar barbeiro</Button>
        <Note icon="clock" title="Uma pausa não tira ninguém da fila.">Novos clientes seguem para os barbeiros disponíveis.</Note>
      </div>
    } else if (businessTab === 'settings') {
      content = <div className={`${column} space-y-5 pb-8`}>
        {top('Configuração')}
        <div className="space-y-2"><h1 className={heading}>No ritmo da barbearia.</h1><p className="text-muted">Ajuste a fila para o seu dia a dia.</p></div>
        {banner}
        <form className="space-y-5" onSubmit={event => {
          event.preventDefault()
          const data = new FormData(event.currentTarget)
          const avgMinutes = Number(data.get('avg'))
          const maxQueue = Number(data.get('max'))
          if (!Number.isInteger(avgMinutes) || avgMinutes < 5 || avgMinutes > 240) { setMessage('Informe um tempo médio entre 5 e 240 minutos.'); window.scrollTo(0, 0); return }
          if (!Number.isInteger(maxQueue) || maxQueue < 1 || maxQueue > 200) { setMessage('Informe um limite de fila entre 1 e 200 pessoas.'); window.scrollTo(0, 0); return }
          const hours = editingHours ? settings.hours.map((item, index) => ({ ...item, closed: data.has(`closed-${index}`), open: String(data.get(`open-${index}`) || item.open), close: String(data.get(`close-${index}`) || item.close) })) : settings.hours
          if (hours.some(item => !item.closed && item.open >= item.close)) { setMessage('O horário de abertura precisa ser antes do fechamento.'); window.scrollTo(0, 0); return }
          setSettings({ avgMinutes, maxQueue, autoNotify: data.has('auto-notify'), hours })
          setEditingHours(false)
          setMessage('Configurações salvas.')
          window.scrollTo(0, 0)
        }}>
          <div className={`${card} divide-y divide-line`}>
            <label className="flex items-center justify-between gap-3 p-4"><span className="min-w-0"><span className="block font-semibold font-semibold-weight">Tempo médio de atendimento</span><span className="block text-[11px] text-muted">Usado para calcular a previsão da fila.</span></span><span className="flex shrink-0 items-center gap-1.5"><input name="avg" type="number" inputMode="numeric" min={5} max={240} defaultValue={settings.avgMinutes} className="h-11 w-16 rounded-xl border border-line bg-canvas px-2 text-right font-semibold font-semibold-weight [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none" /><span className="text-xs text-muted">min</span></span></label>
            <label className="flex items-center justify-between gap-3 p-4"><span className="min-w-0"><span className="block font-semibold font-semibold-weight">Número máximo da fila</span><span className="block text-[11px] text-muted">A fila fecha ao atingir esse limite.</span></span><span className="flex shrink-0 items-center gap-1.5"><input name="max" type="number" inputMode="numeric" min={1} max={200} defaultValue={settings.maxQueue} className="h-11 w-16 rounded-xl border border-line bg-canvas px-2 text-right font-semibold font-semibold-weight [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none" /><span className="text-xs text-muted">pess.</span></span></label>
          </div>
          <section className="space-y-2">
            <div className="flex items-center justify-between"><h2 className="font-semibold font-semibold-weight">Horário de funcionamento</h2><button type="button" onClick={() => setEditingHours(value => !value)} className="min-h-11 px-1 text-xs font-semibold font-semibold-weight text-pine">{editingHours ? 'Cancelar' : 'Editar'}</button></div>
            <ul className={`${card} divide-y divide-line`}>{settings.hours.map((item, index) => <li key={item.label} className="flex flex-wrap items-center justify-between gap-2 p-4">
              <span className="text-xs text-muted">{item.label}</span>
              {editingHours ? <span className="flex flex-wrap items-center gap-2">
                <label className="flex items-center gap-1.5 text-xs text-muted"><input name={`closed-${index}`} type="checkbox" defaultChecked={item.closed} className="size-4 accent-pine" />Fechado</label>
                <input name={`open-${index}`} type="time" defaultValue={item.open} aria-label={`${item.label}: abre às`} className="h-10 rounded-lg border border-line bg-canvas px-2 text-xs" />
                <input name={`close-${index}`} type="time" defaultValue={item.close} aria-label={`${item.label}: fecha às`} className="h-10 rounded-lg border border-line bg-canvas px-2 text-xs" />
              </span> : <span className="font-semibold font-semibold-weight text-xs">{item.closed ? 'Fechado' : `${item.open} – ${item.close}`}</span>}
            </li>)}</ul>
          </section>
          <section className="space-y-2">
            <h2 className="font-semibold font-semibold-weight">Notificações automáticas</h2>
            <label className={`${card} flex cursor-pointer items-start gap-3 p-4`}>
              <input name="auto-notify" type="checkbox" role="switch" defaultChecked={settings.autoNotify} className="peer sr-only" />
              <span aria-hidden="true" className="relative mt-0.5 h-7 w-12 shrink-0 rounded-full bg-line transition-colors after:absolute after:left-1 after:top-1 after:size-5 after:rounded-full after:bg-white after:transition-transform peer-checked:bg-pine peer-checked:after:translate-x-5 peer-focus-visible:ring-2 peer-focus-visible:ring-pine peer-focus-visible:ring-offset-2" />
              <span className="min-w-0"><span className="block font-semibold font-semibold-weight">Ativadas</span><span className="block text-[11px] text-muted">Avisar o cliente quando for chamado, iniciar ou concluir o atendimento. Desative para não enviar avisos.</span></span>
            </label>
          </section>
          <Button type="submit" icon="check">Salvar alterações</Button>
        </form>
        <section className={`${card} space-y-3 p-5`}>
          <h2 className="font-semibold font-semibold-weight">Disponibilidade da fila</h2>
          <p className="text-xs text-muted">{business.open ? 'Novos clientes podem entrar na fila.' : 'A fila está fechada para novas entradas.'} Quem já entrou pode ser atendido normalmente.</p>
          <Button kind="secondary" onClick={() => {
            setShops(previous => previous.map(item => item.id === business.id ? { ...item, open: !business.open } : item))
            setMessage(business.open ? 'Fila fechada para novas entradas.' : 'Fila aberta para novas entradas.')
            window.scrollTo(0, 0)
          }}>{business.open ? 'Fechar fila' : 'Reabrir fila'}</Button>
        </section>
        <form className={`${card} space-y-4 p-5 [&_div.grid]:grid-cols-1`} onSubmit={event => {
          event.preventDefault()
          const details = businessDetails(new FormData(event.currentTarget))
          if (!details) { setMessage('Confira o nome, o endereço, o bairro, o telefone com DDD e o Instagram.'); window.scrollTo(0, 0); return }
          setShops(previous => previous.map(item => item.id === business.id ? { ...item, ...details } : item))
          setMessage('Dados da barbearia atualizados.')
          window.scrollTo(0, 0)
        }}>
          <h2 className="font-semibold font-semibold-weight">Dados da barbearia</h2>
          <PhotoGalleryEditor photos={shopPhotos(business)} onChange={photos => setShops(previous => previous.map(item => item.id === business.id ? { ...item, photos, image: photos[0] ?? '' } : item))} />
          <BusinessFields shop={business} />
          <Button type="submit">Salvar dados</Button>
        </form>
        <Button kind="secondary" onClick={() => { setBusinessSignedIn(false); setFilter('near'); go('home') }}>Ver como cliente</Button>
      </div>
    } else {
      content = <div className={`${column} space-y-5 pb-8`}>
        {top('Seu painel')}
        <div className="flex items-center gap-3">
          <Photo file={business.image} label={business.name} className="size-14 shrink-0 rounded-2xl" />
          <div className="min-w-0"><h1 className="break-words font-bold font-bold-weight text-xl leading-tight">{business.name}</h1><p className="text-[11px] text-muted">{todayLabel} • {timeLabel(Date.now())}</p></div>
        </div>
        <div className="flex items-center justify-between gap-2"><span className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 font-semibold font-semibold-weight text-[11px] ${business.open ? 'bg-mint text-pine' : 'bg-canvas text-muted'}`}><Icon name="dot" />{business.open ? 'Fila aberta' : 'Fila fechada'}</span><span className="text-[11px] text-muted">Atualizado agora</span></div>
        {banner}
        <section aria-label="Resumo do dia" className="grid grid-cols-2 gap-3">
          {[{ label: 'Clientes aguardando', value: String(waiting.length), detail: `${confirmed.length} ${confirmed.length === 1 ? 'confirmou' : 'confirmaram'} presença`, icon: 'person' as const },
            { label: 'Atendidos hoje', value: String(doneToday.length), detail: todayHours.closed ? 'Hoje está fechado' : `Desde as ${todayHours.open}`, icon: 'check' as const },
            { label: 'Ausências', value: String(absences.length), detail: 'Hoje', icon: 'person' as const },
            { label: 'Tempo médio', value: `${settings.avgMinutes} min`, detail: 'De atendimento', icon: 'clock' as const }].map(item => <div key={item.label} className={`${card} space-y-1 p-4`}>
            <div className="flex items-center gap-2 text-[11px] text-muted"><Icon name={item.icon} /><span>{item.label}</span></div>
            <p className="font-bold font-bold-weight text-3xl">{item.value}</p><p className="text-[11px] text-muted">{item.detail}</p>
          </div>)}
        </section>
        {activeTickets.map(ticket => <section key={ticket.id} className="space-y-3 rounded-[20px] bg-ink p-5 text-white">
          <p className="text-[11px] text-white/70">{ticket.status === 'called' ? 'Cliente chamado' : 'Em atendimento'} • com {barberName(ticket)}</p>
          <p className="break-words font-bold font-bold-weight text-2xl">{ticketName(ticket)}</p>
          <p className="text-xs text-white/70">{ticket.service}</p>
          {ticket.status === 'called' && <Button icon="check" onClick={() => changeBusinessTicket(ticket, 'serving')}>Iniciar atendimento</Button>}
          {ticket.status === 'serving' && <Button icon="check" onClick={() => changeBusinessTicket(ticket, 'done')}>Concluir atendimento</Button>}
          <button type="button" onClick={() => { setCancelTicketId(ticket.id); setModal('businessCancel') }} className="min-h-11 w-full font-semibold font-semibold-weight text-sm text-white/80">Cancelar atendimento</button>
        </section>)}
        <section className="space-y-3 rounded-[20px] bg-ink p-5 text-white">
          <p className="text-[11px] text-white/70">Próximo da fila</p>
          {upNext ? <>
            <p className="break-words font-bold font-bold-weight text-2xl">{ticketName(upNext)}</p>
            <p className="text-xs text-white/70">{waitedLabel(upNext)} • {upNext.barber === null ? 'Primeiro barbeiro disponível' : `Escolheu ${team[upNext.barber]?.name ?? 'um barbeiro'}`}{upNext.arriving ? ' • Presença confirmada' : ''}</p>
            {nextCallable ? <Button icon="bell" onClick={() => callTicket(nextCallable, null)}>Chamar Próximo</Button> : <p className="rounded-xl bg-white/10 p-3 text-xs">{callBlockReason(upNext, null)}</p>}
          </> : <>
            <p className="font-bold font-bold-weight text-xl">Ninguém na fila</p>
            <p className="text-xs text-white/70">Quando alguém entrar, aparece aqui.{isQa ? ' Para testar, adicione um cliente na aba Fila.' : ''}</p>
          </>}
        </section>
        <section className={`${card} space-y-3 p-4`}>
          <div className="flex items-center justify-between gap-2"><h2 className="font-semibold font-semibold-weight">Equipe de hoje</h2><span className="text-[11px] text-pine">{available} {available === 1 ? 'disponível' : 'disponíveis'}{paused ? ` • ${paused} fora agora` : ''}</span></div>
          {team.length ? <ul className="space-y-2">{team.map((member, index) => <li key={index} className="flex items-center gap-3"><Photo file={member.image ?? ''} label={member.name} className="size-9 shrink-0 rounded-full" /><span className="min-w-0 flex-1 break-words text-xs font-semibold font-semibold-weight">{member.name}</span>{memberChip(member)}</li>)}</ul> : <p className="text-xs text-muted">Cadastre seus barbeiros na aba Barbeiros.</p>}
        </section>
        {team.some(member => member.owner) && <Button kind="secondary" icon="scissors" onClick={() => { setBarberSession(team.findIndex(member => member.owner)); setBarberTab('queue'); go('barberArea') }}>Abrir minha fila de barbeiro</Button>}
        <button type="button" onClick={() => { setBusinessTab('history'); setMessage('') }} className="min-h-11 w-full rounded-xl border border-line bg-white font-semibold font-semibold-weight hover:bg-mint">Ver histórico de atendimentos</button>
      </div>
    }
  } else if (page === 'queues') {
    const ticket = active
    const ticketShop = ticket ? shops[ticket.shopId] : undefined
    const ahead = ticket ? peopleAhead(ticket.shopId, ticket) : 0
    const minutes = ticket ? estimate(ticket.shopId, ticket.barber, ticket) : 0
    const forecast = timeLabel(Date.now() + minutes * 60000)
    const assignedBarber = ticket && ticketShop?.open === undefined ? ticket.barber ?? 0 : null
    const barberPhoto = assignedBarber !== null ? barbers[assignedBarber]?.image ?? '' : ticket && ticket.barber !== null ? team[ticket.barber]?.image ?? '' : ''
    const calledBarber = assignedBarber !== null ? barbers[assignedBarber].name : ticket ? barberName(ticket) : ''
    const banner = message && <p role="status" className="rounded-xl bg-mint p-4 text-pine">{message}</p>
    const live = <span className="flex items-center gap-1.5 font-semibold font-semibold-weight text-xs text-pine"><Icon name="dot" />Ao vivo</span>
    if (!ticket || !ticketShop) {
      content = <div className="pt-3"><Header title="Minhas filas" back={() => go('home')} />
        <section className={`${column} space-y-5 pb-10 pt-3`}>
          {banner}
          <div className={`${card} space-y-4 p-5`}><p className="text-muted">Você não tem atendimentos ativos. Escolha uma barbearia para entrar na fila virtual.</p><Button onClick={() => go('home')}>Encontrar barbearias</Button><Button kind="secondary" onClick={() => go('history')}>Ver histórico de atendimentos</Button></div>
        </section>
      </div>
    } else if (ticket.status === 'called') {
      content = <div className="pt-3"><Header title="Chegou sua vez" back={() => go('home')} />
        <section className={`${column} space-y-5 pb-10 pt-3`}>
          <div className="flex flex-col items-center gap-3 rounded-[28px] bg-mint px-6 py-10 text-center">
            <span className="grid size-[86px] place-items-center rounded-[26px] bg-green"><BellArt size={46} /></span>
            <p className="font-semibold font-semibold-weight text-xs text-pine">A espera acabou</p>
            <h1 className={`${heading} text-[34px]`}>É sua vez!</h1>
            <p className="text-base text-muted">Dirija-se à barbearia.</p>
          </div>
          <div className={`${card} space-y-4 p-5`}>
            <div className="flex items-center gap-3">
              <Photo file={barberPhoto} label={calledBarber} className="size-12 shrink-0 rounded-full" />
              <div className="min-w-0 flex-1"><p className="break-words font-semibold font-semibold-weight">{calledBarber}</p><p className="text-xs text-pine">Está te esperando</p></div>
              <Icon name="scissors" />
            </div>
            <hr className="border-line" />
            <div className="flex items-center gap-3">
              <Icon name="pin" />
              <div className="min-w-0 flex-1"><p className="break-words font-semibold font-semibold-weight">{ticketShop.name}</p><p className="break-words text-xs text-muted">{ticketShop.address}</p></div>
            </div>
          </div>
          <p className="text-center text-xs text-muted">Já está por aqui? Confirme sua chegada para avisar a equipe.</p>
          <Button icon="check" onClick={() => { updateTicket(ticket, 'serving'); notify('Seu atendimento simulado começou.') }}>Confirmar chegada</Button>
        </section>
      </div>
    } else if (ticket.status === 'serving') {
      content = <div className="pt-3"><Header title="Seu atendimento" back={() => go('home')} />
        <section className={`${column} space-y-5 pb-10 pt-3`}>
          {banner}
          <div className="space-y-3 rounded-[28px] bg-mint px-6 py-8 text-center">
            <p className="mx-auto w-fit rounded-full bg-white px-3 py-1.5 font-semibold font-semibold-weight text-xs text-pine">{statusLabels[ticket.status]}</p>
            <h1 className={heading}>{ticketShop.name}</h1>
            <p className="text-muted">{ticket.service} • {barberName(ticket)}</p>
          </div>
          <p className="text-center text-xs text-muted">Finalize para registrar o atendimento no histórico.</p>
          <Button icon="check" onClick={() => { updateTicket(ticket, 'done'); notify('Seu atendimento foi concluído.'); setMessage('Atendimento concluído com sucesso.') }}>Concluir atendimento</Button>
        </section>
      </div>
    } else if (ahead <= 2 && !ticket.arriving) {
      content = <div className="pt-3"><Header title="A fila andou" back={() => go('home')} action={live} />
        <section className={`${column} space-y-5 pb-10 pt-3 text-center`}>
          {banner}
          <span className="mx-auto grid size-[84px] place-items-center rounded-[26px] bg-[#fff6d6]"><BellArt size={40} /></span>
          <p className="mx-auto w-fit rounded-full bg-[#fff6d6] px-3 py-1.5 font-semibold font-semibold-weight text-xs text-[#7a5a00]">Pode ir se preparando</p>
          <h1 className={heading}>Você está a caminho?</h1>
          <p className="text-muted">{ahead === 0 ? 'Você é o próximo a ser atendido.' : `Falta${ahead === 1 ? '' : 'm'} apenas ${ahead} ${ahead === 1 ? 'cliente' : 'clientes'} para seu atendimento.`}</p>
          <div className={`${card} space-y-4 p-5 text-left`}>
            <div className="flex items-end justify-between gap-3">
              <div><p className="text-xs text-muted">Agora você é o</p><p className="font-bold font-bold-weight text-[40px] leading-tight tracking-[-1px]">#{ahead + 1} da fila</p></div>
              <div className="text-right"><p className="font-bold font-bold-weight text-xl">{minutes} min</p><p className="text-[11px] text-muted">previsão às {forecast}</p></div>
            </div>
            <hr className="border-line" />
            <div className="flex items-center gap-2 text-xs text-muted"><Icon name="pin" /><span>Barbearia</span><span className="font-semibold font-semibold-weight text-ink">{ticketShop.name.replace('Barbearia ', '')} • {ticketShop.distance}</span></div>
          </div>
          <div className="text-left"><Note icon="check" title="Seu lugar continua guardado.">Avise se está vindo para a equipe se preparar.</Note></div>
          <Button icon="arrow" onClick={() => confirmArrival(ticket)}>Estou a caminho</Button>
          <button type="button" onClick={() => setModal('cancel')} className="min-h-11 w-full font-semibold font-semibold-weight">Não poderei comparecer</button>
        </section>
      </div>
    } else {
      const visible = Math.min(ahead, 5)
      content = <div className="pt-3"><Header title={ticketShop.name} back={() => go('home')} action={live} />
        <section className={`${column} space-y-5 pb-10 pt-3`}>
          {banner}
          <div className="space-y-3 rounded-[28px] bg-mint px-6 py-7 text-center">
            <p className="text-xs text-muted">Sua posição</p>
            <p className="font-bold font-bold-weight text-[72px] leading-none tracking-[-2px]" aria-live="polite">#{ahead + 1}</p>
            <div className="flex items-center justify-center gap-6">
              <div><p className="font-bold font-bold-weight text-lg">{minutes} minutos</p><p className="text-[11px] text-muted">Tempo estimado</p></div>
              <span className="h-9 w-px bg-line" />
              <div><p className="font-bold font-bold-weight text-lg">{forecast}</p><p className="text-[11px] text-muted">Previsão</p></div>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-white"><div className="h-full rounded-full bg-green" style={{ width: `${Math.max(10, 100 - ahead * 20)}%` }} /></div>
            <p className="text-[11px] text-pine">{ahead === 0 ? 'Você é o próximo' : `${peopleLabel(ahead)} na sua frente`} • seu lugar está guardado</p>
          </div>
          <section className="space-y-2">
            <div className="flex items-center justify-between"><h2 className="font-semibold font-semibold-weight">Quem está na fila</h2><span className="text-[11px] text-pine">Atualizado às {timeLabel(Date.now())}</span></div>
            <ul className={`${card} space-y-1 p-2`}>
              {Array.from({ length: visible }, (_, index) => <li key={index} className="flex items-center gap-3 px-2 py-1.5"><span className="grid size-6 place-items-center rounded-md bg-canvas font-semibold font-semibold-weight text-[11px]">{index + 1}</span><span className="flex-1 text-xs">Cliente {index + 1}</span><span className="text-[10px] text-muted">{index === 0 ? 'Próximo' : 'Aguardando'}</span></li>)}
              {ahead > visible && <li className="p-2 text-center text-xs text-muted">e mais {peopleLabel(ahead - visible)}</li>}
              <li className="flex items-center gap-3 rounded-[10px] bg-mint px-2 py-1.5"><span className="grid size-6 place-items-center rounded-md bg-green font-semibold font-semibold-weight text-[11px]">{ahead + 1}</span><span className="flex-1 text-xs font-semibold font-semibold-weight">Você</span><span className="text-[10px] text-pine">Seu lugar</span></li>
            </ul>
          </section>
          <Note icon="bell" title={ticket.arriving ? 'Você avisou que está a caminho.' : ahead <= 3 ? 'Sua vez está chegando.' : 'Seu lugar está guardado.'}>{ticket.arriving ? 'A equipe já sabe que você está vindo.' : 'Avisamos você quando estiver chegando a sua vez.'}</Note>
          <Button kind="secondary" onClick={() => sharePosition(ticket)}>Compartilhar posição</Button>
          <button type="button" onClick={() => setModal('cancel')} className="min-h-11 w-full font-semibold font-semibold-weight text-[#982a32]">Sair da fila</button>
          {isQa && (ticketShop.open === undefined || ticket.shopId === businessId) && <div className="space-y-3 border-t border-dashed border-line pt-4"><p className="text-center text-[10px] text-muted">Somente na demonstração</p>
          {ticketShop.open === undefined && <Button kind="secondary" icon="arrow" onClick={() => {
              const remaining = Math.max(0, counts[ticket.shopId] - 1)
              setCounts(previous => previous.map((count, index) => index === ticket.shopId ? Math.max(0, count - 1) : count))
              if (remaining > 1) notify(`A fila andou! ${peopleLabel(remaining)} na sua frente.`)
            }}>Simular avanço da fila</Button>}
            {ticket.shopId === businessId && <Button kind="secondary" onClick={() => openBusinessLogin('queues')}>Acessar como barbearia</Button>}
          </div>}
        </section>
      </div>
    }
  } else if (page === 'history') {
    const past = tickets.filter(row => !row.customer && !openTicket(row))
    const dateLabel = (time: number) => `${new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' }).format(time).replace(/\./g, '').replace(/ de /g, ' ')} • ${timeLabel(time)}`
    content = <div className="pt-3"><Header title="Histórico" back={() => go('profile')} />
      <section className={`${column} space-y-5 pb-10 pt-3`}>
        <div className="space-y-2"><h1 className={heading}>Cuidado que fica na memória.</h1><p className="text-muted">Seus últimos atendimentos, todos por aqui.</p></div>
        {message && <p role="status" className="rounded-xl bg-mint p-4 text-pine">{message}</p>}
        {past.length ? past.map(row => <article key={row.id} className={`${card} space-y-3 p-4`}>
          <div className="flex items-center justify-between gap-2"><p className="text-xs text-muted">{dateLabel(row.time)}</p><span className={`rounded-full px-2.5 py-1 font-semibold font-semibold-weight text-[11px] ${row.status === 'done' ? 'bg-mint text-pine' : 'bg-canvas text-muted'}`}>{statusLabels[row.status]}</span></div>
          <div className="flex items-center gap-3"><Photo file={shops[row.shopId].image} label={shops[row.shopId].name} className="size-10 shrink-0 rounded-full" /><div className="min-w-0"><p className="break-words font-semibold font-semibold-weight">{shops[row.shopId].name}</p><p className="break-words text-xs text-muted">{barberName(row)} • {row.service}</p></div></div>
          {row.status === 'done' && (row.rating
            ? <p className="rounded-[14px] bg-canvas p-3 text-center text-xs text-muted" aria-label={`Sua avaliação: ${row.rating} de 5`}>Sua avaliação: <span className="text-[#f5b301]">{'★'.repeat(row.rating)}</span><span className="text-line">{'★'.repeat(5 - row.rating)}</span></p>
            : <button type="button" onClick={() => { setRateId(row.id); setStars(0); setModal('rate') }} className="flex min-h-11 w-full items-center justify-center gap-2 rounded-[14px] border border-line font-semibold font-semibold-weight hover:bg-mint"><Icon name="star" />Avaliar experiência</button>)}
        </article>) : <p className={`${card} p-5 text-muted`}>Seus atendimentos concluídos aparecem aqui.</p>}
      </section>
    </div>
  } else if (page === 'profile') {
    const menu: { icon: IconName | 'shield' | 'help'; title: string; detail: string; badge?: number; action: () => void }[] = [
      { icon: 'clock', title: 'Histórico', detail: 'Reveja e avalie seus atendimentos', action: () => go('history') },
      { icon: 'bell', title: 'Notificações', detail: 'Avisos sobre a sua vez', badge: alerts.length || undefined, action: () => go('notifications') },
      { icon: 'star', title: `Barbearias salvas (${favorites.length})`, detail: 'Veja suas favoritas', action: () => { setFilter('saved'); go('home') } },
      { icon: 'shield', title: 'Segurança', detail: 'Como seus dados são tratados', action: () => setModal('security') },
      { icon: 'help', title: 'Ajuda', detail: 'Pode contar com a gente', action: () => setModal('help') },
      { icon: 'scissors', title: 'Acessar como barbearia', detail: 'Painel de gestão da fila', action: () => openBusinessLogin('profile') },
      { icon: 'person', title: 'Acessar como barbeiro', detail: 'Sua fila e seu horário de almoço', action: () => go('barberLogin') },
    ]
    content = <section className={`${column} space-y-5 pb-10 pt-6`}>
      <div className="flex items-center justify-between"><h1 className="font-semibold font-semibold-weight text-lg">Seu perfil</h1><button type="button" onClick={() => go('editProfile')} className="min-h-11 px-1 font-semibold font-semibold-weight text-pine">Editar</button></div>
      {message && <p role="status" className="rounded-xl bg-mint p-4 text-pine">{message}</p>}
      <div className="flex flex-col items-center gap-2 text-center">
        {avatar ? <Photo file={avatar} label={`Foto de ${name}`} className="size-[88px] rounded-full" /> : <span className="grid size-[88px] place-items-center rounded-full bg-mint"><Icon name="profile" /></span>}
        <p className="break-words font-bold font-bold-weight text-2xl">{name}</p>
        <p className="rounded-full bg-mint px-3 py-1 font-semibold font-semibold-weight text-[11px] text-pine">Seu tempo, do seu jeito</p>
      </div>
      <ul className={`${card} divide-y divide-line overflow-hidden`}>
        {menu.filter(item => systemMode !== 'exclusive' || !item.title.startsWith('Barbearias salvas')).map(item => <li key={item.title}><button type="button" onClick={item.action} className="flex min-h-[64px] w-full items-center gap-3 p-4 text-left hover:bg-canvas">
          <span className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-mint">{item.icon === 'shield' || item.icon === 'help' ? <Glyph kind={item.icon} /> : <Icon name={item.icon} />}</span>
          <span className="min-w-0 flex-1"><span className="block break-words font-semibold font-semibold-weight">{item.title}</span><span className="block break-words text-[11px] text-muted">{item.detail}</span></span>
          {item.badge && <span className="grid min-w-5 place-items-center rounded-full bg-mint px-1.5 font-semibold font-semibold-weight text-[11px] text-pine">{item.badge}</span>}
          <span aria-hidden="true" className="text-lg text-muted">›</span>
        </button></li>)}
      </ul>
      <button type="button" onClick={() => setModal('logout')} className="min-h-11 w-full font-semibold font-semibold-weight">Sair</button>
      <p className="text-center text-[11px] text-muted">TáNaFila • versão 1.0</p>
    </section>
  } else if (page === 'editProfile') {
    content = <div className="pt-3"><Header title="Meu perfil" back={() => go('profile')} />
      <form className={`${column} space-y-5 pb-8 pt-3`} onSubmit={event => {
        event.preventDefault()
        const updated = readText(new FormData(event.currentTarget), 'profile-name')
        if (updated.length < 2) { setMessage('Informe um nome com pelo menos dois caracteres.'); return }
        setName(updated); go('profile'); setMessage('Perfil atualizado nesta sessão.')
      }}>
        <h1 className={heading}>Editar perfil</h1>
        <PhotoPicker label="Foto de perfil" value={avatar} onChange={setAvatar} />
        <Field label="Seu nome" name="profile-name" icon="person" placeholder="João Silva" defaultValue={name} expanded minLength={2} />
        {message && <p role="status" className="text-pine">{message}</p>}
        <Button type="submit">Salvar perfil</Button>
      </form>
    </div>
  } else {
    content = <section className={`${column} space-y-5 pb-10 pt-6`}>
      <Brand />
      <h1 className={heading}>Notificações</h1>
      {message && <p role="status" className="rounded-xl bg-mint p-4 text-pine">{message}</p>}
      {page === 'notifications' && <div className="space-y-3">{alerts.length ? alerts.map((alert, index) => <div key={`${alert.time}-${index}`} className={`${card} flex items-start gap-3 p-4`}><Icon name="bell" /><p className="min-w-0 flex-1 break-words">{alert.message}</p><time className="text-muted" dateTime={new Date(alert.time).toISOString()}>{timeLabel(alert.time)}</time></div>) : <p className={`${card} p-5 text-muted`}>As atualizações da sua fila aparecem aqui. Nenhuma notificação por enquanto.</p>}</div>}
    </section>
  }

  const modalTitles = { filter: 'Filtrar barbearias', location: 'Sua região', recover: 'Recuperar senha', cancel: 'Sair da fila?', businessCancel: 'Cancelar atendimento?', logout: 'Sair da demonstração?', rate: 'Avaliar experiência', security: 'Segurança', help: 'Ajuda' }
  const showBarberNav = page === 'barberArea' && barberSession !== null && !!team[barberSession]
  const showBusinessNav = page === 'business' && !!business && businessSignedIn
  const businessNavTab = businessTab === 'history' ? 'dashboard' : businessTab
  const businessNavTabs: { id: BusinessTab; label: string; glyph?: 'grid' | 'sliders'; icon?: IconName }[] = [
    { id: 'dashboard', label: 'Painel', glyph: 'grid' }, { id: 'line', label: 'Fila', icon: 'list' },
    { id: 'team', label: 'Barbeiros', icon: 'scissors' }, { id: 'settings', label: 'Ajustes', glyph: 'sliders' },
  ]
  return <div className={`flex min-h-dvh w-full flex-col ${page === 'welcome' || page === 'tour' ? 'bg-white' : 'bg-canvas'}`}>
    {isQa && <p role="note" className="bg-ink px-3 py-1.5 text-center text-[10px] text-white">Ambiente de testes (QA) • dados fictícios</p>}
    <main ref={main} tabIndex={-1} className="flex-1 outline-none">{content}</main>
    {onTab && <nav aria-label="Navegação principal" className="sticky bottom-0 border-t border-line bg-white pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto grid w-full max-w-[550px] grid-cols-4">
        {tabs.map(tab => <button key={tab.page} onClick={() => go(tab.page)} aria-current={navPage === tab.page ? 'page' : undefined} className={`flex min-h-[72px] flex-col items-center justify-center gap-1 rounded-xl px-0.5 py-2 text-[10px] ${navPage === tab.page ? 'font-semibold font-semibold-weight text-pine' : 'text-muted hover:bg-canvas'}`}>
          <span className={`relative grid h-[30px] w-12 place-items-center rounded-full ${navPage === tab.page ? 'bg-mint' : ''}`}><Icon name={tab.icon} />{tab.page === 'notifications' && unread && <span aria-label="Há notificações não lidas" className="absolute right-2 top-1 size-2 rounded-full bg-pine" />}</span>{tab.label}
        </button>)}
      </div>
    </nav>}
    {showBusinessNav && <nav aria-label="Navegação da gestão" className="sticky bottom-0 border-t border-line bg-white pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto grid w-full max-w-[550px] grid-cols-4">
        {businessNavTabs.map(tab => <button key={tab.id} onClick={() => { setBusinessTab(tab.id); setMessage('') }} aria-current={businessNavTab === tab.id ? 'page' : undefined} className={`flex min-h-[72px] flex-col items-center justify-center gap-1 rounded-xl px-0.5 py-2 text-[10px] ${businessNavTab === tab.id ? 'font-semibold font-semibold-weight text-pine' : 'text-muted hover:text-pine'}`}>
          <span className={`grid h-[30px] w-12 place-items-center rounded-full ${businessNavTab === tab.id ? 'bg-mint' : ''}`}>{tab.glyph ? <Glyph kind={tab.glyph} className={businessNavTab === tab.id ? 'text-pine' : 'text-muted'} /> : <Icon name={tab.icon as IconName} />}</span>{tab.label}
        </button>)}
      </div>
    </nav>}
    {showBarberNav && <nav aria-label="Navegação do barbeiro" className="sticky bottom-0 border-t border-line bg-white pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto grid w-full max-w-[550px] grid-cols-2">
        {([{ id: 'queue', label: 'Minha fila', icon: 'list' }, { id: 'lunch', label: 'Almoço', icon: 'clock' }] as const).map(tab => <button key={tab.id} onClick={() => { setBarberTab(tab.id); setMessage('') }} aria-current={barberTab === tab.id ? 'page' : undefined} className={`flex min-h-[72px] flex-col items-center justify-center gap-1 rounded-xl px-0.5 py-2 text-[10px] ${barberTab === tab.id ? 'font-semibold font-semibold-weight text-pine' : 'text-muted hover:text-pine'}`}>
          <span className={`grid h-[30px] w-12 place-items-center rounded-full ${barberTab === tab.id ? 'bg-mint' : ''}`}><Icon name={tab.icon} /></span>{tab.label}
        </button>)}
      </div>
    </nav>}
    {modal && <Dialog title={modalTitles[modal]} onClose={close}>
      {modal === 'filter' && <div className="space-y-2">{[{ id: 'near', text: 'Mais próximas' }, { id: 'wait', text: 'Menor tempo de espera' }, { id: 'saved', text: 'Somente salvas' }].map(option => <button key={option.id} aria-pressed={filter === option.id} onClick={() => { setFilter(option.id); close() }} className={`flex min-h-11 w-full items-center justify-between gap-2 rounded-xl border px-3 text-left ${filter === option.id ? 'border-pine bg-mint' : 'border-line'}`}>{option.text}{filter === option.id && <Icon name="selected" />}</button>)}</div>}
      {modal === 'location' && <div className="space-y-4"><p className="text-muted">As barbearias de exemplo ficam em Vila Mariana. Uma barbearia cadastrada nesta sessão aparece na lista com o bairro informado.</p><Button icon="check" onClick={close}>Voltar à lista</Button></div>}
      {modal === 'recover' && <div className="space-y-4"><p className="text-muted">O acesso é simulado; nenhum código é enviado. Você pode voltar e usar um telefone fictício com qualquer senha para entrar.</p><Button onClick={close}>Voltar ao acesso</Button></div>}
      {modal === 'cancel' && <div className="space-y-3"><p className="text-muted">Você perderá sua posição. Se entrar novamente, irá para o fim da fila.</p><Button kind="secondary" onClick={close}>Continuar na fila</Button><Button kind="danger" onClick={() => { if (active) { updateTicket(active, 'cancelled'); notify('Você saiu da fila.'); setMessage('Você saiu da fila.') } close() }}>Confirmar saída</Button></div>}
      {modal === 'businessCancel' && <div className="space-y-3"><p className="text-muted">O atendimento será removido da fila e registrado no histórico como cancelado.</p><Button kind="secondary" onClick={close}>Manter atendimento</Button><Button kind="danger" onClick={() => { const target = tickets.find(row => row.id === cancelTicketId); if (target) changeBusinessTicket(target, 'cancelled'); setCancelTicketId(null); close() }}>Confirmar cancelamento</Button></div>}
      {modal === 'logout' && <div className="space-y-3"><p className="text-muted">{isQa ? 'O histórico, os favoritos, a fila ativa e a barbearia cadastrada nesta sessão serão apagados.' : 'O histórico, os favoritos e a fila ativa desta sessão serão apagados.'}</p><Button kind="secondary" onClick={close}>Continuar na demonstração</Button><Button kind="danger" onClick={() => { setTickets([]); setBusinessSignedIn(false); setBarberSession(null); setEditingBarber(null); setBusinessTab('dashboard'); setAvatar(''); setBarberImage(''); setEditingHours(false); setLineFilter('all'); if (isQa) { setShops(initialShops); setShopId(0); setBusinessId(null); setBusinessCredentials(null); setTeam([]); setSettings(defaultSettings); setBusinessPhotos([]); setCounts(initialShops.map(item => item.count)) } setAlerts([]); setUnread(false); setFavorites([]); setFilter('near'); setName('João'); close(); go('login') }}>Confirmar saída</Button></div>}
      {modal === 'rate' && <div className="space-y-4"><p className="text-muted">Como foi seu atendimento?</p><div className="flex justify-center gap-1" role="radiogroup" aria-label="Nota">{[1, 2, 3, 4, 5].map(n => <button key={n} type="button" role="radio" aria-checked={stars === n} aria-label={`${n} de 5`} onClick={() => setStars(n)} className={`grid size-12 place-items-center rounded-xl text-3xl ${n <= stars ? 'text-[#f5b301]' : 'text-line'}`}>★</button>)}</div><Button disabled={!stars} onClick={sendRating}>Enviar avaliação</Button></div>}
      {modal === 'security' && <div className="space-y-4"><p className="text-muted">Esta é uma demonstração: os dados ficam apenas na memória do navegador e somem ao recarregar a página. Nada é enviado para um servidor.</p><Button onClick={close}>Entendi</Button></div>}
      {modal === 'help' && <div className="space-y-4"><ol className="list-decimal space-y-1 pl-5 text-muted"><li>Escolha uma barbearia e o serviço.</li><li>Entre na fila e acompanhe sua posição.</li><li>Avise quando estiver a caminho e confirme sua chegada.</li></ol><p className="text-muted">Dúvidas sobre um atendimento? Ligue para a barbearia pelo telefone da tela de detalhes.</p><Button onClick={close}>Fechar</Button></div>}
    </Dialog>}
  </div>
}
