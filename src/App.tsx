import { useEffect, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'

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
type Page = 'welcome' | 'tour' | 'login' | 'signup' | 'shop' | 'service' | 'barber' | 'confirm' | 'businessLogin' | 'business' | 'barberForm' | 'editProfile' | Tab
type Tab = 'home' | 'queues' | 'notifications' | 'profile'
type ModalName = 'filter' | 'location' | 'recover' | 'cancel' | 'businessCancel' | 'logout'
type Status = 'waiting' | 'called' | 'serving' | 'done' | 'cancelled'
type Ticket = { id: number; shopId: number; barber: number | null; status: Status; time: number; service: string; customer?: string }
type Alert = { message: string; time: number }
type BusinessTab = 'line' | 'team' | 'history' | 'settings'
type TeamMember = { name: string; description: string; available: boolean }
type BusinessCredentials = { email: string; salt: string; digest: string }
type Shop = { id: number; name: string; image: string; distance: string; score: string; reviews: number; wait: number; count: number; address: string; phone: string; area: string; open?: boolean }

const initialShops: Shop[] = [
  { id: 0, name: 'Barbearia Alvorada', image: 'd344af4da06c6b18.png', distance: '800 m', score: '4,9', reviews: 128, wait: 25, count: 3, address: 'Rua Domingos de Morais, 820', phone: '(11) 3456-7890', area: 'Vila Mariana' },
  { id: 1, name: 'Barbearia Central', image: 'b59649f19154bdbe.png', distance: '1,2 km', score: '4,8', reviews: 96, wait: 40, count: 5, address: 'Rua Vergueiro, 2.126', phone: '(11) 3456-7812', area: 'Vila Mariana' },
]
const services = [
  { name: 'Corte de cabelo', detail: 'Corte e finalização', duration: 30 },
  { name: 'Barba', detail: 'Aparar e desenhar a barba', duration: 20 },
  { name: 'Corte + barba', detail: 'Atendimento completo', duration: 45 },
]
const businessTabs: { id: BusinessTab; name: string }[] = [{ id: 'line', name: 'Fila' }, { id: 'team', name: 'Barbeiros' }, { id: 'history', name: 'Histórico' }, { id: 'settings', name: 'Configurações' }]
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
  const [failed, setFailed] = useState(false)
  if (!file) return <span aria-hidden="true" className={`grid place-items-center bg-mint ${className}`}><span className="grid size-11 place-items-center rounded-xl bg-white"><Icon name="scissors" /></span></span>
  return failed
    ? <span role="img" aria-label={label} className={`grid place-items-center bg-mint text-center text-xs text-pine ${className}`}>Foto indisponível</span>
    : <img src={`${assetPathPrefix}/${file}`} alt={label} className={`block object-cover ${className}`} onError={() => setFailed(true)} />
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
  </div>
}

function businessDetails(data: FormData) {
  const details = { name: readText(data, 'business-name'), phone: readText(data, 'business-phone'), address: readText(data, 'business-address'), area: readText(data, 'business-area') }
  return details.name.length >= 2 && details.address.length >= 4 && details.area.length >= 2 && /^\d{10,13}$/.test(details.phone.replace(/\D/g, '')) ? details : null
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
  const [businessTab, setBusinessTab] = useState<BusinessTab>('line')
  const [businessCredentials, setBusinessCredentials] = useState<BusinessCredentials | null>(null)
  const [businessSignedIn, setBusinessSignedIn] = useState(false)
  const [businessLoginBack, setBusinessLoginBack] = useState<'home' | 'profile' | 'login' | 'queues'>('login')
  const [authPending, setAuthPending] = useState(false)
  const [team, setTeam] = useState<TeamMember[]>([])
  const [editingBarber, setEditingBarber] = useState<number | null>(null)
  const [service, setService] = useState(0)
  const [shopId, setShopId] = useState(0)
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
  const main = useRef<HTMLElement>(null)
  const ticketId = useRef(0)
  const nearNotice = useRef<number | null>(null)
  const shop = shops[shopId]
  const business = businessId === null ? undefined : shops[businessId]
  const shopBarbers = shop.open === undefined
    ? barbers.map((member, index) => ({ ...member, index, available: true }))
    : team.map((member, index) => ({ ...member, index, image: '' })).filter(member => member.available && shop.open)
  const barberName = (ticket: Ticket) => ticket.barber === null ? 'Primeiro disponível' : (shops[ticket.shopId].open === undefined ? barbers[ticket.barber]?.name : team[ticket.barber]?.name) ?? 'Primeiro disponível'
  const active = tickets.find(ticket => !ticket.customer && openTicket(ticket))
  const businessTickets = tickets.filter(ticket => ticket.shopId === businessId)
  const businessLine = businessTickets.filter(openTicket).reverse()
  const serving = businessLine.find(ticket => ticket.status === 'serving' || ticket.status === 'called')
  const nextCustomer = businessLine.find(ticket => ticket.status === 'waiting')
  const peopleAhead = (id: number, ticket?: Ticket) => shops[id].open === undefined ? counts[id] : tickets.filter(row => row.shopId === id && openTicket(row) && (!ticket || row.id < ticket.id)).length
  const estimate = (id: number, preference: number | null = null, ticket?: Ticket) => {
    const count = peopleAhead(id, ticket)
    if (!count) return 0
    if (shops[id].open !== undefined) return tickets.filter(row => row.shopId === id && openTicket(row) && (!ticket || row.id < ticket.id)).reduce((total, row) => total + (services.find(item => item.name === row.service)?.duration ?? 30), 0)
    return Math.round(shops[id].wait * count / shops[id].count) + (preference === null ? 0 : barbers[preference].extra)
  }
  const currentBarber = shopBarbers.find(member => member.index === barber) ?? shopBarbers[0]
  const onTab = tabs.some(tab => tab.page === page)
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

  function openShop(id: number) {
    setShopId(id); setBarber(null); setChoose(false); setService(0); go('shop')
  }

  function joinQueue() {
    if (shop.open === false) { go('shop'); return }
    if (barber !== null && !shopBarbers.some(member => member.index === barber)) { go('barber'); setBarber(null); setChoose(false); setMessage('O barbeiro selecionado não está disponível. Escolha outra opção.'); return }
    if (active) { go('queues'); setMessage('Você já tem um atendimento ativo. Conclua-o ou saia da fila para entrar em outra.'); return }
    const now = Date.now()
    const status = peopleAhead(shopId) || shop.open !== undefined ? 'waiting' : 'called'
    const id = ++ticketId.current
    setTickets(previous => [{ id, shopId, barber, service: services[service].name, status, time: now }, ...previous])
    notify(status === 'waiting' ? `Seu lugar na fila da ${shop.name} está garantido.` : `Seu lugar está garantido. Já é sua vez na ${shop.name}!`)
    go('queues')
  }

  function changeBusinessTicket(ticket: Ticket, status: Status) {
    if (status === 'called' && ticket.barber === null) {
      const assignedBarber = team.findIndex(member => member.available)
      setTickets(previous => previous.map(row => row.id === ticket.id ? { ...row, status, barber: assignedBarber < 0 ? null : assignedBarber } : row))
    } else {
      updateTicket(ticket, status)
    }
    setMessage(status === 'called' ? 'Próximo cliente chamado.' : status === 'serving' ? 'Atendimento iniciado.' : status === 'done' ? 'Atendimento concluído.' : 'Atendimento removido da fila.')
    if (ticket.customer) return
    if (status === 'called') notify(`É sua vez na ${shops[ticket.shopId].name}! Confirme sua chegada.`)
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
        setBusinessTab('line')
        go('business')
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
      if (!details) { setMessage('Confira o nome, o endereço, o bairro e o telefone comercial com DDD.'); return }
      const email = readText(data, 'business-email').toLowerCase()
      const password = String(data.get('business-password') ?? '')
      if (password.trim().length < 8) { setMessage('Crie uma senha fictícia com pelo menos 8 caracteres.'); return }
      setAuthPending(true)
      try {
        const salt = crypto.randomUUID()
        const digest = await demoPasswordDigest(password, salt)
        if (!form.isConnected) return
        const id = shops.length
        setShops(previous => [...previous, { id, ...details, image: '', distance: '', score: '', reviews: 0, wait: 0, count: 0, open: true }])
        setBusinessId(id)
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
        {registeringBusiness ? businessCredentials ? <div className="space-y-3"><p className="text-muted">Já existe uma barbearia cadastrada nesta sessão.</p><Button kind="secondary" onClick={() => openBusinessLogin('login')}>Acessar como barbearia</Button></div> : <div className="space-y-4">
          <BusinessFields />
          <div className="space-y-4 rounded-[20px] border border-line p-4">
            <p className="font-semibold-weight">Dados de acesso ao painel</p>
            <Field name="business-email" label="E-mail da barbearia" placeholder="barbearia@exemplo.com" icon="mail" type="email" autoComplete="username" expanded />
            <Field name="business-password" label="Senha da barbearia" placeholder="Crie uma senha fictícia" icon="eye" type="password" minLength={8} autoComplete="new-password" expanded />
            <p className="text-muted">Use pelo menos 8 caracteres.</p>
          </div>
        </div> : <div className="space-y-[15px]">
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
          </div>
        </>}
      </form>
    </div>
  } else if (page === 'home') {
    const visible = filter === 'saved' ? shops.filter(item => favorites.includes(item.id)) : filter === 'wait' ? [...shops].sort((a, b) => estimate(a.id) - estimate(b.id)) : shops
    content = <div className="mx-auto w-full max-w-[1000px] px-6 pb-10 pt-3">
      <header className="flex min-h-[68px] flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <div className="flex flex-wrap items-center gap-x-3"><Brand /><button className="min-h-11 font-medium font-medium-weight text-xs text-pine hover:underline" onClick={() => setModal('location')}>Vila Mariana <span className="[font-family:'Poppins:Medium','Noto_Sans_Math:Regular','Noto_Sans_Symbols2:Regular','Noto_Sans_Symbols:Medium','Noto_Sans:Medium',sans-serif]">⌄</span></button></div>
        <button onClick={() => openBusinessLogin('home')} className="flex min-h-11 items-center gap-2 rounded-xl border border-line bg-white px-3 font-semibold-weight text-pine hover:bg-mint"><Icon name="summaryScissors" />Acessar como barbearia</button>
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
        {!visible.length && <p className={`${card} p-5 text-muted`}>Nenhuma barbearia salva. Toque em “Salvar” na página de uma barbearia para encontrá-la aqui.</p>}
      </div>
    </div>
  } else if (page === 'shop') {
    const saved = favorites.includes(shopId)
    content = <div className="pt-3">
      <Header title="A barbearia" back={() => go('home')} action={<button aria-pressed={saved} onClick={() => setFavorites(previous => saved ? previous.filter(id => id !== shopId) : [...previous, shopId])} className="min-h-11 font-medium font-medium-weight text-xs text-pine hover:underline">{saved ? '♥ Salva' : '♡ Salvar'}</button>} />
      <div className={`${column} space-y-5 pb-8 pt-3`}>
        <div className="relative flex overflow-hidden rounded-[20px] pl-3"><Photo key={shop.image} file={shop.image} label={`Interior da ${shop.name}`} className="absolute inset-0 h-full w-full" /><OpenBadge open={shop.open} /><span aria-hidden="true" className="h-[157px] sm:h-[205px]" /></div>
        <div className="space-y-1.5 break-words"><h1 className="font-bold font-bold-weight text-[25px] leading-tight tracking-[-0.5px]">{shop.name}</h1>{shop.score ? <p className="flex items-center gap-1.5 text-[11px] text-muted"><Icon name="detailStar" />{shop.score} ({shop.reviews} avaliações) &nbsp;•&nbsp; a {shop.distance} de você</p> : <p className="text-muted">{shop.area} · Barbearia da demonstração</p>}</div>
        <div className={`${card} px-4 py-2 text-xs text-muted`}>
          {shop.open !== undefined ? <div className="flex min-h-11 items-center gap-2.5 break-words text-sm"><Icon name="pin" /><span className="min-w-0">{shop.address} · {shop.area}</span></div> : <><a className="flex min-h-11 items-center gap-2.5 hover:underline" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${shop.address}, ${shop.area}, São Paulo`)}`} target="_blank" rel="noreferrer">
            <Icon name="pin" /><span className="flex-1"><span className="block font-medium font-medium-weight text-[11px] text-ink">{shop.address}</span><span className="text-[10px]">{shop.area}, São Paulo</span></span><Icon name="external" />
          </a>
          <div className="flex min-h-8 items-center gap-2.5"><Icon name="detailClock" /><span className="flex-1">Seg a sáb</span><span className="font-semibold font-semibold-weight text-ink">09:00 às 19:00</span></div>
          <a className="flex min-h-11 items-center gap-2.5 hover:underline" href={`tel:+55${shop.phone.replace(/\D/g, '')}`}><Icon name="detailPhone" /><span className="flex-1">Telefone</span><span className="font-semibold font-semibold-weight text-ink">{shop.phone}</span></a></>}
          {shop.open !== undefined && <p className="flex min-h-11 items-center gap-2.5 text-sm"><Icon name="detailPhone" />{shop.phone}</p>}
        </div>
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2"><h2 className="font-semibold font-semibold-weight text-base">Barbeiros disponíveis</h2><p className="shrink-0 text-sm text-pine">{shopBarbers.length} agora</p></div>
          {shopBarbers.length ? <div className="grid gap-2.5 min-[390px]:grid-cols-2">{shopBarbers.map(item => <div key={item.index} className="flex items-center gap-2 rounded-[14px] bg-white p-2.5">
            {item.image ? <Photo file={item.image} label={item.name} className="size-[34px] shrink-0 rounded-full" /> : <span className="grid size-[34px] shrink-0 place-items-center rounded-full bg-mint"><Icon name="person" /></span>}
            <div className="min-w-0 break-words"><p className={`font-semibold-weight ${item.image ? 'text-[10px]' : 'text-sm'}`}>{item.name}</p><p className={`text-pine ${item.image ? 'text-[9px]' : 'text-sm'}`}>Disponível</p></div>
          </div>)}</div> : <p className="rounded-[14px] bg-white p-4 text-muted">Nenhum profissional está listado como disponível.</p>}
        </div>
        <div className="flex items-center justify-between gap-3 rounded-[20px] bg-mint p-4 text-[11px] text-pine"><div>Tempo médio da fila<p className="mt-1 font-bold font-bold-weight text-[25px] text-ink">{estimate(shopId)} minutos</p></div><div className="flex flex-col items-end gap-1.5 text-right"><Icon name="people" />{peopleLabel(peopleAhead(shopId))} na fila</div></div>
        {shop.open === false ? <p className={`${card} p-4 text-muted`}>A barbearia não está recebendo novos clientes na fila.</p> : <Button onClick={() => { if (active) { go('queues'); setMessage('Você já tem um atendimento ativo.') } else { go('service') } }}>Entrar na fila</Button>}
      </div>
    </div>
  } else if (page === 'service') {
    content = <div className="flex min-h-dvh flex-col pt-3">
      <Header title="Seu atendimento" back={() => go('shop')} />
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
              {item.image ? <Photo file={item.image} label={item.name} className="size-[46px] shrink-0 rounded-full" /> : <span className="grid size-[46px] shrink-0 place-items-center rounded-full bg-mint"><Icon name="person" /></span>}<span className="min-w-0 flex-1 break-words"><span className="block font-semibold-weight text-sm">{item.name}</span><span className="mt-1 block text-sm text-muted">{item.description}</span></span><span className="shrink-0 text-right"><span className="block font-semibold-weight">{estimate(shopId, index)} min</span></span>
            </button>)}
          </div>}
          <div className="mt-auto space-y-4 pt-8"><Note icon="noteClock" title="Seu lugar, sem horário marcado.">É fila virtual: a previsão acompanha o ritmo dos atendimentos.</Note><Button icon="arrow" onClick={() => go('confirm')}>Continuar</Button></div>
        </>}
      </div>
    </div>
  } else if (page === 'barberForm' && business && businessSignedIn) {
    const member = editingBarber === null ? undefined : team[editingBarber]
    content = <div className="pt-3">
      <Header title="Equipe de barbeiros" back={() => go('business')} />
      <div className={`${column} pb-10 pt-3`}>
        <form className={`${card} space-y-5 p-5 sm:p-7`} onSubmit={event => {
          event.preventDefault()
          const data = new FormData(event.currentTarget)
          const barberName = readText(data, 'barber-name')
          const description = readText(data, 'barber-specialty')
          if (barberName.length < 2 || description.length < 2) { setMessage('Preencha o nome e a especialidade do profissional.'); return }
          const available = data.has('barber-available')
          const updated = { name: barberName, description, available }
          setTeam(previous => editingBarber === null ? [...previous, updated] : previous.map((item, index) => index === editingBarber ? updated : item))
          setBusinessTab('team')
          go('business')
          setMessage(member ? 'Cadastro do barbeiro atualizado.' : 'Barbeiro cadastrado na equipe.')
        }}>
          <span className="grid size-[52px] place-items-center rounded-[14px] bg-mint"><Icon name="scissors" /></span>
          <div className="space-y-2">
            <h1 className={heading}>{member ? 'Editar barbeiro' : 'Cadastrar barbeiro'}</h1>
            <p className="text-muted">Informe como esse profissional vai aparecer para os clientes.</p>
          </div>
          <Field label="Nome do barbeiro" name="barber-name" icon="person" placeholder="Ex.: Rafael Costa" defaultValue={member?.name} minLength={2} expanded />
          <Field label="Especialidade" name="barber-specialty" icon="scissors" placeholder="Ex.: Degradê e corte clássico" defaultValue={member?.description} minLength={2} expanded />
          <label className="flex min-h-11 cursor-pointer items-start gap-3 rounded-[14px] bg-mint p-3">
            <input name="barber-available" type="checkbox" defaultChecked={member?.available ?? true} className="mt-1 size-5 shrink-0 accent-pine" />
            <span><span className="block font-semibold-weight text-pine">Disponível para novos atendimentos</span><span className="block text-muted">Quando disponível, o profissional aparece na escolha de barbeiro.</span></span>
          </label>
          {message && <p role="alert" className="text-[#982a32]">{message}</p>}
          <Button type="submit" icon="check">{member ? 'Salvar alterações' : 'Cadastrar barbeiro'}</Button>
        </form>
      </div>
    </div>
  } else if (page === 'business' && business && businessSignedIn) {
    const waiting = businessLine.filter(ticket => ticket.status === 'waiting')
    const history = businessTickets.filter(ticket => !openTicket(ticket))
    const ticketName = (ticket: Ticket) => ticket.customer ?? name
    const ticketRow = (ticket: Ticket) => <div key={ticket.id} className="flex flex-wrap items-start justify-between gap-2 py-3">
      <div className="min-w-0"><p className="break-words font-semibold-weight">{ticketName(ticket)}</p><p className="text-muted">{ticket.service} · {timeLabel(ticket.time)}</p><p className="break-words text-muted">Barbeiro: {barberName(ticket)}</p></div>
      <span className="rounded-full bg-mint px-3 py-1 text-xs font-semibold-weight text-pine">{statusLabels[ticket.status]}</span>
    </div>
    content = <div className="mx-auto w-full max-w-[940px] space-y-6 px-5 pb-10 pt-6 sm:px-8">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <Brand />
        <button onClick={() => { setBusinessSignedIn(false); setFilter('near'); go('home') }} className="min-h-11 rounded-xl border border-line bg-white px-4 font-semibold-weight text-pine hover:bg-mint">Ver como cliente</button>
      </header>
      <section className="space-y-2">
        <p className="font-semibold-weight text-pine">Painel da barbearia · Demonstração</p>
        <h1 className={`${heading} break-words`}>{business.name}</h1>
        <p className="text-muted">Gerencie sua fila virtual e acompanhe os atendimentos desta sessão.</p>
      </section>
      <section aria-label="Resumo da fila" className="grid grid-cols-1 gap-3 min-[390px]:grid-cols-3">
        {[{ label: 'Na espera', count: waiting.length }, { label: 'Em atendimento', count: businessLine.filter(ticket => ticket.status === 'serving').length }, { label: 'Concluídos', count: history.filter(ticket => ticket.status === 'done').length }].map(item => <div key={item.label} className={`${card} flex items-center justify-between gap-3 p-4 min-[390px]:block`}><p className="text-muted">{item.label}</p><p className="font-bold-weight text-2xl">{item.count}</p></div>)}
      </section>
      <nav aria-label="Seções do painel" className="grid grid-cols-2 gap-1 rounded-[14px] border border-line bg-white p-1 sm:grid-cols-4">
        {businessTabs.map(tab => <button key={tab.id} aria-current={tab.id === businessTab ? 'page' : undefined} onClick={() => { setBusinessTab(tab.id); setMessage('') }} className={`min-h-11 rounded-[10px] px-1 font-semibold-weight ${tab.id === businessTab ? 'bg-mint text-pine' : 'text-muted hover:bg-canvas'}`}>{tab.name}</button>)}
      </nav>
      {message && <p role="status" className="rounded-[14px] bg-mint p-4 text-pine">{message}</p>}
      {businessTab === 'line' && <div className="grid items-start gap-4 md:grid-cols-2">
        <section className={`${card} space-y-4 p-5`}>
          <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-lg font-semibold-weight">Atendimento atual</h2><span className="rounded-full bg-canvas px-3 py-1 text-xs font-semibold-weight text-pine">{business.open ? 'Fila aberta' : 'Fila fechada'}</span></div>
          {serving ? <>
            {ticketRow(serving)}
            {serving.status === 'called' && <Button icon="check" onClick={() => changeBusinessTicket(serving, 'serving')}>Iniciar atendimento</Button>}
            {serving.status === 'serving' && <Button icon="check" onClick={() => changeBusinessTicket(serving, 'done')}>Concluir atendimento</Button>}
            <Button kind="danger" onClick={() => setModal('businessCancel')}>Cancelar atendimento</Button>
          </> : <><p className="text-muted">{nextCustomer ? `Próximo da fila: ${ticketName(nextCustomer)}.` : 'Nenhum cliente chamado. Adicione um cliente de teste para experimentar.'}</p>
            <Button icon="bell" disabled={!nextCustomer} onClick={() => { if (nextCustomer) changeBusinessTicket(nextCustomer, 'called') }}>Chamar próximo</Button>
          </>}
        </section>
        <section className={`${card} space-y-4 p-5`}>
          <h2 className="text-lg font-semibold-weight">Clientes na espera</h2>
          {waiting.length ? <ol className="divide-y divide-line">{waiting.map(ticket => <li key={ticket.id}>{ticketRow(ticket)}</li>)}</ol> : <p className="text-muted">Ainda não há clientes aguardando.</p>}
          <Button kind="secondary" icon="person" disabled={!business.open} onClick={() => {
            const index = businessTickets.filter(ticket => ticket.customer).length
            const id = ++ticketId.current
            const customer = demoCustomers[index % demoCustomers.length]
            const time = Date.now()
            setTickets(previous => [{ id, customer, shopId: business.id, status: 'waiting', barber: null, service: services[index % services.length].name, time }, ...previous])
            setMessage(`${customer} entrou na fila de teste.`)
          }}>Adicionar cliente de teste</Button>
          {!business.open && <p className="text-muted">Reabra a fila em Configurações para receber novos clientes.</p>}
        </section>
      </div>}
      {businessTab === 'team' && <section className={`${card} space-y-5 p-5`}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-lg font-semibold-weight">Equipe de barbeiros</h2>
            <p className="text-muted">{team.filter(member => member.available).length} de {team.length} disponíveis para novos atendimentos</p>
          </div>
          <div className="w-full sm:w-auto"><Button icon="person" onClick={() => { setEditingBarber(null); go('barberForm') }}>Cadastrar barbeiro</Button></div>
        </div>
        {team.length ? <ul className="grid gap-3 md:grid-cols-2">
          {team.map((member, index) => <li key={index} className="space-y-4 rounded-[14px] border border-line bg-canvas p-4">
            <div className="flex items-start gap-3">
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-mint"><Icon name="person" /></span>
              <div className="min-w-0 flex-1 break-words"><p className="font-semibold-weight">{member.name}</p><p className="text-muted">{member.description}</p><p className={`mt-2 inline-block rounded-full px-2.5 py-1 text-xs font-semibold-weight ${member.available ? 'bg-mint text-pine' : 'bg-white text-muted'}`}>{member.available ? 'Disponível' : 'Indisponível'}</p></div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button aria-label={`Editar ${member.name}`} onClick={() => { setEditingBarber(index); go('barberForm') }} className="min-h-11 rounded-xl border border-line bg-white px-3 font-semibold-weight hover:bg-mint">Editar</button>
              <button aria-label={`${member.available ? 'Indisponibilizar' : 'Disponibilizar'} ${member.name}`} onClick={() => {
                setTeam(previous => previous.map((item, position) => position === index ? { ...item, available: !item.available } : item))
                setMessage(member.available ? 'Profissional removido das novas escolhas. Os atendimentos existentes foram mantidos.' : 'Profissional disponível para novas escolhas.')
              }} className="min-h-11 rounded-xl border border-line bg-white px-3 font-semibold-weight text-pine hover:bg-mint">{member.available ? 'Indisponibilizar' : 'Disponibilizar'}</button>
            </div>
          </li>)}
        </ul> : <p className="rounded-[14px] bg-canvas p-4 text-muted">Nenhum barbeiro cadastrado. Adicione o primeiro profissional para que os clientes possam escolhê-lo ao entrar na fila.</p>}
      </section>}
      {businessTab === 'history' && <section className={`${card} space-y-3 p-5`}>
        <h2 className="text-lg font-semibold-weight">Histórico de atendimentos</h2>
        {history.length ? <div className="divide-y divide-line">{history.map(ticketRow)}</div> : <p className="text-muted">Atendimentos concluídos e cancelados aparecerão aqui.</p>}
      </section>}
      {businessTab === 'settings' && <div className="grid items-start gap-4 md:grid-cols-2">
        <section className={`${card} space-y-4 p-5`}>
          <h2 className="text-lg font-semibold-weight">Disponibilidade da fila</h2>
          <p className="text-muted">{business.open ? 'Novos clientes podem entrar na fila.' : 'A fila está fechada para novas entradas.'} Quem já entrou pode ser atendido normalmente.</p>
          <Button kind="secondary" onClick={() => {
            setShops(previous => previous.map(item => item.id === business.id ? { ...item, open: !business.open } : item))
            setMessage(business.open ? 'Fila fechada para novas entradas.' : 'Fila aberta para novas entradas.')
          }}>{business.open ? 'Fechar fila' : 'Reabrir fila'}</Button>
        </section>
        <form className={`${card} space-y-4 p-5 [&_div.grid]:grid-cols-1`} onSubmit={event => {
          event.preventDefault()
          const details = businessDetails(new FormData(event.currentTarget))
          if (!details) { setMessage('Confira o nome, o endereço, o bairro e o telefone com DDD.'); return }
          setShops(previous => previous.map(item => item.id === business.id ? { ...item, ...details } : item))
          setMessage('Dados da barbearia atualizados.')
        }}>
          <h2 className="text-lg font-semibold-weight">Dados da barbearia</h2>
          <BusinessFields shop={business} />
          <Button type="submit">Salvar dados</Button>
        </form>
      </div>}
    </div>
  } else if (page === 'editProfile') {
    content = <div className="pt-3"><Header title="Meu perfil" back={() => go('profile')} />
      <form className={`${column} space-y-5 pb-8 pt-3`} onSubmit={event => {
        event.preventDefault()
        const updated = readText(new FormData(event.currentTarget), 'profile-name')
        if (updated.length < 2) { setMessage('Informe um nome com pelo menos dois caracteres.'); return }
        setName(updated); go('profile'); setMessage('Perfil atualizado nesta sessão.')
      }}>
        <h1 className={heading}>Editar perfil</h1>
        <Field label="Seu nome" name="profile-name" icon="person" placeholder="João Silva" defaultValue={name} expanded minLength={2} />
        {message && <p role="status" className="text-pine">{message}</p>}
        <Button type="submit">Salvar perfil</Button>
      </form>
    </div>
  } else {
    content = <section className={`${column} space-y-5 pb-10 pt-6`}>
      <Brand />
      <h1 className={heading}>{page === 'queues' ? 'Minhas filas' : page === 'notifications' ? 'Notificações' : 'Meu perfil'}</h1>
      {message && <p role="status" className="rounded-xl bg-mint p-4 text-pine">{message}</p>}
      {page === 'queues' && <>
        {active ? <article className={`${card} space-y-4 p-5`}>
          <p aria-live="polite" className="w-fit rounded-full bg-mint px-3 py-1.5 font-semibold font-semibold-weight text-pine">{statusLabels[active.status]}</p>
          <h2 className="break-words font-semibold font-semibold-weight text-lg">{shops[active.shopId].name}</h2>
          <p className="text-muted">Serviço: {active.service}</p>
          <p className="break-words text-muted">Barbeiro: {barberName(active)}</p>
          {active.status === 'waiting' && <div className="grid grid-cols-2 gap-3 rounded-[14px] bg-canvas p-4" aria-live="polite"><div><p className="text-muted">Posição na fila</p><p className="font-bold font-bold-weight text-2xl">{peopleAhead(active.shopId, active) + 1}º lugar</p></div><div><p className="text-muted">Tempo estimado</p><p className="font-bold font-bold-weight text-2xl">{estimate(active.shopId, active.barber, active)} min</p></div></div>}
          <p className="text-muted">{active.status === 'waiting' ? shops[active.shopId].open === undefined ? 'Na simulação, uma pessoa é atendida a cada 20 segundos. Você também pode avançar a fila manualmente.' : 'Aguarde a chamada da barbearia. Nesta demonstração, você pode testar a chamada no painel.' : active.status === 'called' ? 'Confirme sua chegada para iniciar o atendimento simulado.' : 'Finalize para registrar o atendimento no histórico.'}</p>
          {active.status === 'waiting' && shops[active.shopId].open === undefined && <Button icon="arrow" onClick={() => {
            const remaining = Math.max(0, counts[active.shopId] - 1)
            setCounts(previous => previous.map((count, index) => index === active.shopId ? Math.max(0, count - 1) : count))
            if (remaining > 1) notify(`A fila andou! ${peopleLabel(remaining)} na sua frente.`)
          }}>Simular avanço da fila</Button>}
          {active.status === 'waiting' && active.shopId === businessId && <Button kind="secondary" onClick={() => openBusinessLogin('queues')}>Acessar como barbearia</Button>}
          {active.status === 'called' && <Button icon="check" onClick={() => { updateTicket(active, 'serving'); notify('Seu atendimento simulado começou.') }}>Confirmar chegada</Button>}
          {active.status === 'serving' ? <Button icon="check" onClick={() => { updateTicket(active, 'done'); notify('Seu atendimento foi concluído.'); setMessage('Atendimento concluído com sucesso.') }}>Concluir atendimento</Button> : <Button kind="danger" onClick={() => setModal('cancel')}>Sair da fila</Button>}
        </article> : <div className={`${card} space-y-4 p-5`}><p className="text-muted">Você não tem atendimentos ativos. Escolha uma barbearia para entrar na fila virtual.</p><Button onClick={() => go('home')}>Encontrar barbearias</Button></div>}
        {tickets.some(ticket => !ticket.customer && !openTicket(ticket)) && <section className="space-y-3">
          <h2 className="font-semibold font-semibold-weight text-base">Histórico de atendimentos</h2>
          {tickets.filter(ticket => !ticket.customer && !openTicket(ticket)).map(ticket => <div key={ticket.id} className={`${card} flex flex-wrap justify-between gap-2 p-4`}><div className="min-w-0 break-words"><p className="font-semibold font-semibold-weight">{shops[ticket.shopId].name}</p><p className="text-muted">{ticket.service}</p><p className="text-muted">{new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(ticket.time)}</p></div><span className="text-pine">{statusLabels[ticket.status]}</span></div>)}
        </section>}
      </>}
      {page === 'notifications' && <div className="space-y-3">{alerts.length ? alerts.map((alert, index) => <div key={`${alert.time}-${index}`} className={`${card} flex items-start gap-3 p-4`}><Icon name="bell" /><p className="min-w-0 flex-1 break-words">{alert.message}</p><time className="text-muted" dateTime={new Date(alert.time).toISOString()}>{timeLabel(alert.time)}</time></div>) : <p className={`${card} p-5 text-muted`}>As atualizações da sua fila aparecem aqui. Nenhuma notificação por enquanto.</p>}</div>}
      {page === 'profile' && <div className={`${card} space-y-4 p-5`}><div className="flex items-center gap-3"><span className="grid size-11 shrink-0 place-items-center rounded-full bg-mint"><Icon name="profile" /></span><div className="min-w-0 break-words"><p className="font-semibold font-semibold-weight">{name}</p><p className="text-muted">Perfil de demonstração</p></div></div><p className="text-muted">Os dados são simulados e ficam disponíveis apenas enquanto esta página estiver aberta.</p><Button kind="secondary" onClick={() => go('editProfile')}>Editar perfil</Button><Button kind="secondary" onClick={() => { setFilter('saved'); go('home') }}>Ver barbearias salvas ({favorites.length})</Button><Button kind="secondary" icon="scissors" onClick={() => openBusinessLogin('profile')}>Acessar como barbearia</Button><Button kind="danger" onClick={() => setModal('logout')}>Sair</Button></div>}
    </section>
  }

  const modalTitles = { filter: 'Filtrar barbearias', location: 'Sua região', recover: 'Recuperar senha', cancel: 'Sair da fila?', businessCancel: 'Cancelar atendimento?', logout: 'Sair da demonstração?' }
  return <div className={`flex min-h-dvh w-full flex-col ${page === 'welcome' || page === 'tour' ? 'bg-white' : 'bg-canvas'}`}>
    <main ref={main} tabIndex={-1} className="flex-1 outline-none">{content}</main>
    {onTab && <nav aria-label="Navegação principal" className="sticky bottom-0 border-t border-line bg-white pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto grid w-full max-w-[550px] grid-cols-4">
        {tabs.map(tab => <button key={tab.page} onClick={() => go(tab.page)} aria-current={page === tab.page ? 'page' : undefined} className={`flex min-h-[72px] flex-col items-center justify-center gap-1 rounded-xl px-0.5 py-2 text-[10px] ${page === tab.page ? 'font-semibold font-semibold-weight text-pine' : 'text-muted hover:bg-canvas'}`}>
          <span className={`relative grid h-[30px] w-12 place-items-center rounded-full ${page === tab.page ? 'bg-mint' : ''}`}><Icon name={tab.icon} />{tab.page === 'notifications' && unread && <span aria-label="Há notificações não lidas" className="absolute right-2 top-1 size-2 rounded-full bg-pine" />}</span>{tab.label}
        </button>)}
      </div>
    </nav>}
    {modal && <Dialog title={modalTitles[modal]} onClose={close}>
      {modal === 'filter' && <div className="space-y-2">{[{ id: 'near', text: 'Mais próximas' }, { id: 'wait', text: 'Menor tempo de espera' }, { id: 'saved', text: 'Somente salvas' }].map(option => <button key={option.id} aria-pressed={filter === option.id} onClick={() => { setFilter(option.id); close() }} className={`flex min-h-11 w-full items-center justify-between gap-2 rounded-xl border px-3 text-left ${filter === option.id ? 'border-pine bg-mint' : 'border-line'}`}>{option.text}{filter === option.id && <Icon name="selected" />}</button>)}</div>}
      {modal === 'location' && <div className="space-y-4"><p className="text-muted">As barbearias de exemplo ficam em Vila Mariana. Uma barbearia cadastrada nesta sessão aparece na lista com o bairro informado.</p><Button icon="check" onClick={close}>Voltar à lista</Button></div>}
      {modal === 'recover' && <div className="space-y-4"><p className="text-muted">O acesso é simulado; nenhum código é enviado. Você pode voltar e usar um telefone fictício com qualquer senha para entrar.</p><Button onClick={close}>Voltar ao acesso</Button></div>}
      {modal === 'cancel' && <div className="space-y-3"><p className="text-muted">Você perderá sua posição. Se entrar novamente, irá para o fim da fila.</p><Button kind="secondary" onClick={close}>Continuar na fila</Button><Button kind="danger" onClick={() => { if (active) { updateTicket(active, 'cancelled'); notify('Você saiu da fila.'); setMessage('Você saiu da fila.') } close() }}>Confirmar saída</Button></div>}
      {modal === 'businessCancel' && <div className="space-y-3"><p className="text-muted">O atendimento será removido da fila e registrado no histórico como cancelado.</p><Button kind="secondary" onClick={close}>Manter atendimento</Button><Button kind="danger" onClick={() => { if (serving) changeBusinessTicket(serving, 'cancelled'); close() }}>Confirmar cancelamento</Button></div>}
      {modal === 'logout' && <div className="space-y-3"><p className="text-muted">O histórico, os favoritos, a fila ativa e a barbearia cadastrada nesta sessão serão apagados.</p><Button kind="secondary" onClick={close}>Continuar na demonstração</Button><Button kind="danger" onClick={() => { setTickets([]); setShops(initialShops); setShopId(0); setBusinessId(null); setBusinessCredentials(null); setBusinessSignedIn(false); setTeam([]); setEditingBarber(null); setBusinessTab('line'); setCounts(initialShops.map(item => item.count)); setAlerts([]); setUnread(false); setFavorites([]); setFilter('near'); setName('João'); close(); go('login') }}>Confirmar saída</Button></div>}
    </Dialog>}
  </div>
}
