import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import {
  ArrowUpRight,
  Sparkles,
  Droplets,
  Heart,
  Star,
  Check,
  MessageCircle,
  ChevronDown,
  MapPin,
  Clock,
} from 'lucide-react'
import Scene3D from './components/Scene3D'
import DogCanvas2D from './components/DogCanvas2D'
import BeforeAfterSlider from './components/BeforeAfterSlider'
import { scrollState } from './store/scrollState'

gsap.registerPlugin(ScrollTrigger)

const BOUTIQUE_ITEMS = [
  {
    tag: '01 • Banho & Hidratação',
    title: 'Banho Espuma Pink',
    serviceValue: 'Banho Espuma + Hidratação',
    desc: 'Produtos hipoalergênicos suaves, hidratação profunda e secagem silenciosa que deixa o pelo super macio.',
    price: 'A partir de R$ 75',
    badgeBg: 'bg-[#FF4D8D]/15 text-[#D92B6B]',
    icon: Droplets,
  },
  {
    tag: '02 • Estética & Tosa',
    title: 'Tosa na Tesoura',
    serviceValue: 'Banho + Tosa na Tesoura',
    desc: 'Acabamento delicado respeitando a pelagem de cada raça — perfeito para Shih-tzu, Yorkshire, Maltês e Spitz.',
    price: 'A partir de R$ 110',
    badgeBg: 'bg-[#141416]/10 text-[#141416]',
    icon: Sparkles,
  },
  {
    tag: '03 • Mimos & Acessórios',
    title: 'Laços & Bandanas',
    serviceValue: 'Tosa Higiênica + Corte de Unhas',
    desc: 'Acessórios fofos, colônias suaves e petiscos naturais para o seu pet sair desfilando da BIM.',
    price: 'A partir de R$ 35',
    badgeBg: 'bg-[#E8B86D]/25 text-[#9A6F22]',
    icon: Heart,
  },
]

const REVIEWS = [
  {
    name: 'Camila S.',
    pet: 'Tutora da Mel • Shih-tzu',
    text: 'A Mel sempre voltava assustada de outros lugares. Na BIM ela entra abanando o rabinho e volta cheirosa por dias!',
  },
  {
    name: 'Rafael M.',
    pet: 'Tutor do Thor • Golden Retriever',
    text: 'A hidratação deixou o pelo dele absurdo de macio. Atendimento super carinhoso e pontual.',
  },
  {
    name: 'Juliana P.',
    pet: 'Tutora da Luna • Yorkshire',
    text: 'A tosa na tesoura ficou perfeita, exatamente como eu pedi, e o lacinho rosa combinou demais!',
  },
]

const FAQS = [
  {
    q: 'Vocês usam gaiolas durante o banho e tosa?',
    a: 'Não! Trabalhamos com horário agendado e atendimento individualizado, sem gaiolas e sem estresse para o seu pet.',
  },
  {
    q: 'Quanto tempo dura o banho completo?',
    a: 'Em média de 1h a 1h30, dependendo do porte e da pelagem. Avisamos no WhatsApp assim que ele estiver prontinho!',
  },
  {
    q: 'Atendem filhotes e cachorros idosos?',
    a: 'Sim! Temos produtos neutros especiais para filhotes e manejo extra delicado para pets idosos ou sensíveis.',
  },
  {
    q: 'Como funciona o Clube BIM?',
    a: 'Você escolhe um pacote mensal com 4 banhos (1 por semana), garante horário fixo, hidratação inclusa e desconto exclusivo.',
  },
]

export default function App() {
  const wrapperRef = useRef(null)
  const bgRef = useRef(null)
  const progressRef = useRef(null)
  const clubeArchRef = useRef(null)

  const [selectedService, setSelectedService] = useState('Banho Espuma + Hidratação')
  const [petName, setPetName] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [openFaq, setOpenFaq] = useState(0)
  const [showFloatingWa, setShowFloatingWa] = useState(false)

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const lenis = new Lenis({
      duration: prefersReduced ? 0 : 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: !prefersReduced,
    })

    lenis.on('scroll', ScrollTrigger.update)

    const raf = (time) => {
      lenis.raf(time * 1000)
    }
    gsap.ticker.add(raf)
    gsap.ticker.lagSmoothing(0)

    const ctx = gsap.context(() => {
      gsap.to(progressRef.current, {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: wrapperRef.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
          onUpdate: (self) => {
            scrollState.overallProgress = self.progress
            setShowFloatingWa(self.progress > 0.14)
          },
        },
      })

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: wrapperRef.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 1.2,
        },
      })

      tl.to(scrollState, {
        posX: -1.65,
        posY: -0.05,
        posZ: 0.35,
        scale: 1.08,
        duration: 1,
        ease: 'power2.inOut',
      })
        .to(scrollState, {
          posX: 1.75,
          posY: 0.45,
          posZ: -0.3,
          scale: 0.92,
          duration: 1,
          ease: 'power2.inOut',
        })
        .to(scrollState, {
          posX: 0,
          posY: 0,
          posZ: 0.9,
          scale: 1.22,
          duration: 1,
          ease: 'power2.inOut',
        })
        .to(scrollState, {
          posX: 1.65,
          posY: -0.1,
          posZ: 0.2,
          scale: 1.0,
          duration: 1,
          ease: 'power2.inOut',
        })

      // Joyful multi-color background journey synced to each section
      const bgStops = [
        { trigger: '#section-spa', color: '#D9F6F3' },
        { trigger: '#section-antes-depois', color: '#FFEDD0' },
        { trigger: '#section-boutique', color: '#F7DDF5' },
        { trigger: '#section-agendamento', color: '#FFDCEB' },
      ]

      bgStops.forEach(({ trigger, color }) => {
        gsap.to(bgRef.current, {
          backgroundColor: color,
          ease: 'none',
          immediateRender: false,
          scrollTrigger: {
            trigger,
            start: 'top 75%',
            end: 'top 25%',
            scrub: true,
          },
        })
      })

      // Dome-wipe organic arch reveal on Clube BIM
      if (clubeArchRef.current && !prefersReduced) {
        gsap.fromTo(
          clubeArchRef.current,
          { borderTopLeftRadius: '50% 140px', borderTopRightRadius: '50% 140px', scale: 0.96 },
          {
            borderTopLeftRadius: '0% 0px',
            borderTopRightRadius: '0% 0px',
            scale: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: '#section-clube',
              start: 'top 90%',
              end: 'top 25%',
              scrub: true,
            },
          }
        )
      }

      // Organic non-uniform entrance for reveal elements
      gsap.utils.toArray('[data-reveal]').forEach((el, idx) => {
        gsap.from(el, {
          y: 28,
          opacity: 0,
          duration: 0.75,
          delay: (idx % 3) * 0.06,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            toggleActions: 'play none none reverse',
          },
        })
      })

      ScrollTrigger.refresh()
    }, wrapperRef)

    return () => {
      ctx.revert()
      gsap.ticker.remove(raf)
      lenis.destroy()
    }
  }, [])

  const handleSelectService = (serviceValue) => {
    setSelectedService(serviceValue)
    document.getElementById('section-agendamento')?.scrollIntoView({ behavior: 'smooth' })
  }

  const handleBooking = (e) => {
    e.preventDefault()
    setSubmitted(true)
    const msg = encodeURIComponent(
      `Olá BIM Estética Canina! Gostaria de agendar "${selectedService}" para o(a) ${petName || 'meu pet'} 🐾`
    )
    window.open(`https://wa.me/5511999999999?text=${msg}`, '_blank', 'noopener,noreferrer')
    setTimeout(() => setSubmitted(false), 4500)
  }

  return (
    <div ref={wrapperRef} className="relative min-h-screen w-full overflow-x-clip">
      {/* Dynamic Joyful Multi-Color Background Layer + Ambient Pastel Glows */}
      <div
        ref={bgRef}
        className="fixed inset-0 -z-20 overflow-hidden"
        style={{ backgroundColor: '#FFE0EE' }}
      >
        <div
          className="pointer-events-none absolute -top-24 -left-24 h-[420px] w-[420px] rounded-full opacity-55 blur-3xl"
          style={{ background: 'radial-gradient(circle, #FF85B3 0%, transparent 70%)' }}
        />
        <div
          className="pointer-events-none absolute top-1/3 -right-24 h-[460px] w-[460px] rounded-full opacity-45 blur-3xl"
          style={{ background: 'radial-gradient(circle, #FFD166 0%, transparent 70%)' }}
        />
        <div
          className="pointer-events-none absolute -bottom-24 left-1/3 h-[420px] w-[420px] rounded-full opacity-45 blur-3xl"
          style={{ background: 'radial-gradient(circle, #7CE8DF 0%, transparent 70%)' }}
        />
      </div>

      {/* BIM Pink Scroll Progress Bar */}
      <div className="fixed top-0 left-0 right-0 z-50 h-1 bg-black/5">
        <div
          ref={progressRef}
          className="h-full w-full origin-left scale-x-0 bg-gradient-to-r from-[#FF4D8D] via-[#FF85B3] to-[#E8B86D]"
        />
      </div>

      {/* Fixed 2D Retina Dog Canvas + 3D Parallax Soap Bubbles (z-20) */}
      <DogCanvas2D />
      <Scene3D />

      {/* Header with Official BIM Logo + Mobile Quick CTA */}
      <header className="fixed top-0 left-0 right-0 z-40 flex items-center justify-between px-5 py-4 md:px-14">
        <a
          href="#section-hero"
          className="flex items-center gap-3 rounded-full bg-white/90 py-1.5 pl-2 pr-5 shadow-md backdrop-blur-md border border-[#FF4D8D]/20"
        >
          <img
            src={`${import.meta.env.BASE_URL}logo-bim.jpg`}
            alt="BIM Estética Canina"
            className="h-10 w-10 rounded-full object-cover border border-[#FF4D8D]/30"
          />
          <div className="leading-none">
            <span className="block font-serif-editorial text-lg font-bold tracking-tight text-[#141416]">
              BIM
            </span>
            <span className="block font-cursive-bim text-xs text-[#141416]">
              estética <span className="text-[#FF4D8D]">canina</span>
            </span>
          </div>
        </a>

        {/* Mobile Quick Agendar CTA */}
        <a
          href="#section-agendamento"
          className="md:hidden rounded-full bg-[#FF4D8D] px-4 py-2 text-xs font-bold text-white shadow-md shadow-[#FF4D8D]/30 active:scale-[0.97] transition-transform"
        >
          Agendar
        </a>

        <nav className="hidden md:flex items-center gap-7 text-sm font-semibold text-[#141416] bg-white/85 backdrop-blur-md px-5 py-2.5 rounded-full shadow-sm border border-[#FF4D8D]/15">
          <a href="#section-spa" className="hover:text-[#FF4D8D] transition-colors">Banho</a>
          <a href="#section-antes-depois" className="hover:text-[#FF4D8D] transition-colors">Antes &amp; Depois</a>
          <a href="#section-boutique" className="hover:text-[#FF4D8D] transition-colors">Serviços</a>
          <a href="#section-clube" className="hover:text-[#FF4D8D] transition-colors">Clube BIM</a>
          <a
            href="#section-agendamento"
            className="rounded-full bg-[#FF4D8D] px-5 py-2 text-white shadow-sm shadow-[#FF4D8D]/30 hover:bg-[#e53c7a] active:scale-[0.97] transition-all"
          >
            Agendar Agora
          </a>
        </nav>
      </header>

      {/* ================================================================= */}
      {/* SEÇÃO 1 — HERO (z-30: LETRAS NA FRENTE DO CACHORRO z-20!)         */}
      {/* ================================================================= */}
      <section
        id="section-hero"
        className="relative z-30 flex min-h-[100svh] flex-col items-center justify-center px-6 md:px-14 pointer-events-none"
      >
        <div className="select-none text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-[#FF4D8D] px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-white shadow-md shadow-[#FF4D8D]/25">
            🎀 Estética Canina com Muito Amor
          </span>
          <h1 className="mt-4 font-serif-editorial text-[22vw] font-bold leading-[0.82] tracking-tight text-[#141416] drop-shadow-[0_6px_28px_rgba(255,245,248,0.95)] md:text-[16vw]">
            BIM
          </h1>
          <p className="mt-1 font-cursive-bim text-4xl text-[#141416] drop-shadow-[0_4px_18px_rgba(255,245,248,0.95)] md:text-6xl">
            estética <span className="text-[#FF4D8D]">canina</span>
          </p>
        </div>

        <div className="pointer-events-auto mt-10 flex w-full max-w-5xl flex-col items-center justify-between gap-6 md:mt-12 md:flex-row">
          <p className="max-w-sm rounded-2xl bg-white/80 px-5 py-3.5 text-center text-sm font-medium leading-relaxed text-[#141416]/85 backdrop-blur-md border border-[#FF4D8D]/15 md:text-left">
            Banho cheio de espuma, tosa na tesoura com delicadeza e todo o carinho que o seu melhor amigo merece!
          </p>
          <a
            href="#section-agendamento"
            className="group inline-flex items-center gap-2.5 rounded-full bg-[#FF4D8D] px-8 py-4 text-sm font-bold text-white shadow-lg shadow-[#FF4D8D]/35 transition-transform duration-200 hover:scale-[1.03] active:scale-[0.97]"
          >
            Agendar Banho na BIM
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        </div>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 rounded-full bg-white/85 px-4 py-1.5 text-xs font-semibold text-[#141416]/70 backdrop-blur-sm border border-[#FF4D8D]/15">
          Role para ver a transformação ↓
        </div>
      </section>

      {/* ================================================================= */}
      {/* SEÇÃO 2 — BANHO & ESPUMA (z-10: CACHORRO z-20 PASSA NA FRENTE!)   */}
      {/* ================================================================= */}
      <section
        id="section-spa"
        className="relative z-10 flex min-h-screen items-center px-6 py-28 md:px-14"
      >
        <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-12 md:grid-cols-12">
          <div className="hidden md:col-span-5 md:block" />

          <div className="md:col-span-7" data-reveal>
            <span className="inline-flex items-center gap-2 rounded-full bg-[#FF4D8D]/15 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[#D92B6B]">
              <Droplets className="h-4 w-4" /> Banho &amp; Muita Espuma
            </span>
            <h2 className="mt-5 font-serif-editorial text-5xl font-bold leading-[1.02] text-[#141416] md:text-7xl">
              Cheirinho bom, <span className="text-[#FF4D8D]">zero estresse</span> e muitas bolhas!
            </h2>
            <p className="mt-6 max-w-lg text-base leading-relaxed text-[#141416]/75">
              Água quentinha na medida certa, secagem silenciosa, carinho o tempo todo e produtos suaves
              que deixam o pelo super macio e brilhante.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              {['🫧 Espuma Hipoalergênica', '🎀 Laços & Gravatas', '💗 Sem Gaiolas', '✂️ Tosa na Tesoura'].map(
                (pill) => (
                  <span
                    key={pill}
                    className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#141416] shadow-sm border border-[#FF4D8D]/20"
                  >
                    {pill}
                  </span>
                )
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* SEÇÃO 2.5 — ANTES & DEPOIS INTERATIVO (QUEBRA DE PADRÃO UAU!)     */}
      {/* ================================================================= */}
      <section
        id="section-antes-depois"
        className="relative z-30 px-6 py-20 md:px-14"
      >
        <div className="mx-auto max-w-4xl text-center" data-reveal>
          <span className="inline-flex items-center gap-2 rounded-full bg-[#141416] px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-white">
            ✨ Arraste para Transformar
          </span>
          <h2 className="mt-4 font-serif-editorial text-4xl font-bold leading-tight text-[#141416] md:text-6xl">
            Veja a mágica da <span className="text-[#FF4D8D]">BIM</span> na ponta do dedo
          </h2>
          <p className="mx-auto mt-3 max-w-md text-sm text-[#141416]/70">
            Deslize a barra abaixo para comparar o antes e depois do nosso banho com hidratação profunda.
          </p>

          <div className="mt-10">
            <BeforeAfterSlider />
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* SEÇÃO 3 — SERVIÇOS CLICÁVEIS (z-30: CARDS NA FRENTE DO CACHORRO!) */}
      {/* ================================================================= */}
      <section
        id="section-boutique"
        className="relative z-30 flex min-h-screen flex-col justify-center px-6 py-24 md:px-14"
      >
        <div className="mx-auto w-full max-w-6xl">
          <div className="max-w-xl" data-reveal>
            <span className="inline-flex items-center gap-2 rounded-full bg-[#141416] px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-white">
              <Sparkles className="h-4 w-4 text-[#FF4D8D]" /> Serviços BIM
            </span>
            <h2 className="mt-4 font-serif-editorial text-5xl font-bold leading-[1.02] text-[#141416] md:text-7xl">
              Tudo que faz o <span className="text-[#FF4D8D]">rabinho abanar</span>.
            </h2>
            <p className="mt-3 text-sm text-[#141416]/65">
              Clique em qualquer serviço para pré-selecionar no agendamento ↓
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {BOUTIQUE_ITEMS.map((item) => {
              const Icon = item.icon
              return (
                <button
                  key={item.title}
                  type="button"
                  onClick={() => handleSelectService(item.serviceValue)}
                  data-reveal
                  className="bim-card group flex flex-col justify-between rounded-3xl p-8 text-left shadow-sm active:scale-[0.98]"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className={`rounded-full px-3 py-1 text-xs font-bold ${item.badgeBg}`}>
                        {item.tag}
                      </span>
                      <Icon className="h-5 w-5 text-[#FF4D8D]" />
                    </div>
                    <h3 className="mt-6 font-serif-editorial text-3xl font-bold text-[#141416]">
                      {item.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-[#141416]/75">
                      {item.desc}
                    </p>
                  </div>
                  <div className="mt-8 flex items-center justify-between border-t border-[#141416]/10 pt-4 text-sm font-bold text-[#141416]">
                    <span>{item.price}</span>
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FF4D8D] text-white transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* SEÇÃO 4 — CLUBE BIM COM DOME WIPE + DEPOIMENTOS 5★ (z-30)         */}
      {/* ================================================================= */}
      <section
        id="section-clube"
        ref={clubeArchRef}
        className="relative z-30 flex min-h-screen flex-col items-center justify-center bg-[#141416] px-6 py-28 text-center text-white md:px-14"
      >
        <div className="mx-auto max-w-5xl">
          <div className="mx-auto max-w-3xl" data-reveal>
            <span className="inline-flex items-center gap-2 rounded-full bg-[#FF4D8D] px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-white">
              <Star className="h-3.5 w-3.5 fill-current" /> Clube BIM Estética Canina
            </span>
            <h2 className="mt-6 font-serif-editorial text-5xl font-bold leading-[0.98] md:text-8xl">
              Banho toda semana, <span className="text-[#FF4D8D]">carinho todo dia</span>!
            </h2>
            <p className="mx-auto mt-6 max-w-lg text-base leading-relaxed text-white/80">
              Pacotes mensais com horário fixo garantido, hidratação inclusa e mimos especiais
              para o seu pet estar sempre lindo e cheiroso.
            </p>
          </div>

          {/* 3 Real-Feeling 5★ Google Reviews */}
          <div className="mt-14 grid grid-cols-1 gap-5 text-left md:grid-cols-3">
            {REVIEWS.map((rev) => (
              <div
                key={rev.name}
                data-reveal
                className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-md"
              >
                <div className="flex items-center gap-1 text-[#E8B86D]">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-current" />
                  ))}
                </div>
                <p className="mt-4 text-sm leading-relaxed text-white/85">“{rev.text}”</p>
                <div className="mt-5 border-t border-white/10 pt-3">
                  <p className="text-sm font-bold text-white">{rev.name}</p>
                  <p className="text-xs text-[#FF85B3]">{rev.pet}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* SEÇÃO 4.5 — FAQ EM ACORDEÃO FLUIDO (QUEBRA DE OBJEÇÕES)           */}
      {/* ================================================================= */}
      <section className="relative z-30 px-6 py-24 md:px-14">
        <div className="mx-auto max-w-3xl" data-reveal>
          <div className="text-center">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#FF4D8D]/15 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[#D92B6B]">
              💬 Dúvidas Frequentes
            </span>
            <h2 className="mt-4 font-serif-editorial text-4xl font-bold text-[#141416] md:text-5xl">
              Tudo claro antes do <span className="text-[#FF4D8D]">primeiro banho</span>
            </h2>
          </div>

          <div className="mt-10 space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx
              return (
                <div
                  key={item.q}
                  className="overflow-hidden rounded-2xl border border-[#FF4D8D]/15 bg-white/90 backdrop-blur-md transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="flex w-full items-center justify-between px-6 py-4 text-left text-sm font-bold text-[#141416] md:text-base"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-[#FF4D8D] transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  <div
                    className="grid transition-[grid-template-rows,opacity] duration-250 ease-[cubic-bezier(0.23,1,0.32,1)]"
                    style={{
                      gridTemplateRows: isOpen ? '1fr' : '0fr',
                      opacity: isOpen ? 1 : 0,
                    }}
                  >
                    <div className="overflow-hidden">
                      <p className="px-6 pb-5 text-sm leading-relaxed text-[#141416]/75">
                        {item.a}
                      </p>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* SEÇÃO 5 — AGENDAMENTO RÁPIDO (z-30: FORMULÁRIO NA FRENTE!)        */}
      {/* ================================================================= */}
      <section
        id="section-agendamento"
        className="relative z-30 flex min-h-screen items-center px-6 py-24 md:px-14"
      >
        <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-12 md:grid-cols-12">
          <div className="md:col-span-6" data-reveal>
            <span className="inline-flex items-center gap-2 rounded-full bg-[#FF4D8D]/15 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[#D92B6B]">
              📅 Agendamento Rápido
            </span>
            <h2 className="mt-4 font-serif-editorial text-5xl font-bold leading-[1.02] text-[#141416] md:text-7xl">
              Bora deixar seu pet <span className="text-[#FF4D8D]">lindo na BIM</span>?
            </h2>

            <form
              onSubmit={handleBooking}
              className="mt-8 space-y-5 rounded-3xl bg-white/95 p-7 shadow-xl backdrop-blur-md border border-[#FF4D8D]/20 md:p-9"
            >
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#141416]/70">
                  Nome do seu Pet
                </label>
                <input
                  type="text"
                  required
                  value={petName}
                  onChange={(e) => setPetName(e.target.value)}
                  placeholder="Ex: Mel, Thor, Luna..."
                  className="mt-2 w-full rounded-2xl border border-[#141416]/15 bg-[#FFF5F8] px-4 py-3.5 text-sm font-medium text-[#141416] outline-none focus:border-[#FF4D8D]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#141416]/70">
                  O que vamos fazer hoje?
                </label>
                <select
                  value={selectedService}
                  onChange={(e) => setSelectedService(e.target.value)}
                  className="mt-2 w-full rounded-2xl border border-[#141416]/15 bg-[#FFF5F8] px-4 py-3.5 text-sm font-medium text-[#141416] outline-none focus:border-[#FF4D8D]"
                >
                  <option>Banho Espuma + Hidratação</option>
                  <option>Banho + Tosa na Tesoura</option>
                  <option>Tosa Higiênica + Corte de Unhas</option>
                  <option>Quero conhecer o Clube BIM</option>
                </select>
              </div>

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#FF4D8D] px-6 py-4 text-sm font-bold text-white shadow-lg shadow-[#FF4D8D]/35 transition-all duration-200 hover:bg-[#e53c7a] active:scale-[0.97]"
              >
                {submitted ? (
                  <>
                    <Check className="h-5 w-5" /> Abrindo WhatsApp da BIM... 🎉
                  </>
                ) : (
                  <>
                    <MessageCircle className="h-4 w-4" /> Agendar pelo WhatsApp <ArrowUpRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>
          </div>

          <div className="hidden md:col-span-6 md:block" />
        </div>
      </section>

      {/* Complete Footer with Practical Info */}
      <footer className="relative z-30 border-t border-[#FF4D8D]/15 bg-white/75 px-6 py-12 backdrop-blur-md md:px-14">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 md:flex-row">
          <div className="flex items-center gap-3">
            <img
              src={`${import.meta.env.BASE_URL}logo-bim.jpg`}
              alt="BIM Estética Canina"
              className="h-14 w-14 rounded-full object-cover shadow-sm border border-[#FF4D8D]/25"
            />
            <div>
              <p className="font-serif-editorial text-lg font-bold text-[#141416]">
                BIM <span className="font-cursive-bim font-normal text-[#FF4D8D]">estética canina</span>
              </p>
              <p className="text-xs text-[#141416]/65">Carinho, espuma e cuidado em cada detalhe 🫧</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-xs font-medium text-[#141416]/75">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-[#FF4D8D]" /> Ter a Sáb • 09h às 18h
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-[#FF4D8D]" /> Atendimento com hora marcada
            </span>
          </div>
        </div>
      </footer>

      {/* Contextual Floating WhatsApp Button (appears only after scrolling past Hero) */}
      <a
        href="https://wa.me/5511999999999?text=Ol%C3%A1%20BIM%20Est%C3%A9tica%20Canina!%20Quero%20agendar%20um%20hor%C3%A1rio%20%F0%9F%90%BE"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Falar no WhatsApp da BIM Estética Canina"
        className={`fixed right-5 bottom-5 z-50 flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-3 text-xs font-bold text-white shadow-lg shadow-[#25D366]/35 transition-all duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.95] ${
          showFloatingWa
            ? 'translate-y-0 scale-100 opacity-100 pointer-events-auto'
            : 'translate-y-4 scale-95 opacity-0 pointer-events-none'
        }`}
      >
        <MessageCircle className="h-4 w-4" />
        <span className="hidden sm:inline">WhatsApp</span>
      </a>
    </div>
  )
}
