import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { ArrowUpRight, Sparkles, Droplets, Heart, Star, Check, MessageCircle } from 'lucide-react'
import Scene3D from './components/Scene3D'
import DogCanvas2D from './components/DogCanvas2D'
import { scrollState } from './store/scrollState'

gsap.registerPlugin(ScrollTrigger)

const BOUTIQUE_ITEMS = [
  {
    tag: '01 • Banho & Hidratação',
    title: 'Banho Espuma Pink',
    desc: 'Produtos hipoalergênicos suaves, hidratação profunda e secagem silenciosa que deixa o pelo super macio.',
    price: 'A partir de R$ 75',
    badgeBg: 'bg-[#FF4D8D]/15 text-[#D92B6B]',
    icon: Droplets,
  },
  {
    tag: '02 • Estética & Tosa',
    title: 'Tosa na Tesoura',
    desc: 'Acabamento delicado respeitando a pelagem de cada raça — perfeito para Shih-tzu, Yorkshire, Maltês e Spitz.',
    price: 'A partir de R$ 110',
    badgeBg: 'bg-[#141416]/10 text-[#141416]',
    icon: Sparkles,
  },
  {
    tag: '03 • Mimos & Acessórios',
    title: 'Laços & Bandanas',
    desc: 'Acessórios fofos, colônias suaves e petiscos naturais para o seu pet sair desfilando da BIM.',
    price: 'A partir de R$ 35',
    badgeBg: 'bg-[#E8B86D]/25 text-[#9A6F22]',
    icon: Heart,
  },
]

export default function App() {
  const wrapperRef = useRef(null)
  const bgRef = useRef(null)
  const progressRef = useRef(null)

  const [selectedService, setSelectedService] = useState('Banho Espuma + Hidratação')
  const [petName, setPetName] = useState('')
  const [submitted, setSubmitted] = useState(false)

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

      // Seção 1 -> 2 (Banho: desliza para a esquerda passando NA FRENTE das letras!)
      tl.to(scrollState, {
        posX: -1.65,
        posY: -0.05,
        posZ: 0.35,
        scale: 1.08,
        duration: 1,
        ease: 'power2.inOut',
      })
        // Seção 2 -> 3 (Estética: viaja para o topo direito passando ATRÁS dos cards!)
        .to(scrollState, {
          posX: 1.75,
          posY: 0.45,
          posZ: -0.3,
          scale: 0.92,
          duration: 1,
          ease: 'power2.inOut',
        })
        // Seção 3 -> 4 (Clube BIM: salta bem no centro NA FRENTE do texto!)
        .to(scrollState, {
          posX: 0,
          posY: 0,
          posZ: 0.9,
          scale: 1.25,
          duration: 1,
          ease: 'power2.inOut',
        })
        // Seção 4 -> 5 (Agendamento: pousa alegre na direita)
        .to(scrollState, {
          posX: 1.65,
          posY: -0.1,
          posZ: 0.2,
          scale: 1.0,
          duration: 1,
          ease: 'power2.inOut',
        })

      // Fundo Rosa Blush (#FFF5F8) -> Preto Intenso (#141416) na Seção 4 -> Rosa Blush (#FFF5F8)
      gsap.fromTo(
        bgRef.current,
        { backgroundColor: '#FFF5F8' },
        {
          backgroundColor: '#141416',
          ease: 'none',
          scrollTrigger: {
            trigger: '#section-clube',
            start: 'top 75%',
            end: 'top 20%',
            scrub: true,
          },
        }
      )

      gsap.to(bgRef.current, {
        backgroundColor: '#FFF5F8',
        ease: 'none',
        scrollTrigger: {
          trigger: '#section-agendamento',
          start: 'top 75%',
          end: 'top 25%',
          scrub: true,
        },
      })

      gsap.utils.toArray('[data-reveal]').forEach((el) => {
        gsap.from(el, {
          y: 36,
          opacity: 0,
          duration: 0.85,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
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
      {/* Dynamic Background Layer */}
      <div
        ref={bgRef}
        className="fixed inset-0 -z-20 transition-colors duration-300"
        style={{ backgroundColor: '#FFF5F8' }}
      />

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

      {/* Header with Official BIM Logo */}
      <header className="fixed top-0 left-0 right-0 z-40 flex items-center justify-between px-6 py-4 md:px-14">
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

        <nav className="hidden md:flex items-center gap-7 text-sm font-semibold text-[#141416] bg-white/85 backdrop-blur-md px-5 py-2.5 rounded-full shadow-sm border border-[#FF4D8D]/15">
          <a href="#section-spa" className="hover:text-[#FF4D8D] transition-colors">Banho &amp; Espuma</a>
          <a href="#section-boutique" className="hover:text-[#FF4D8D] transition-colors">Serviços</a>
          <a href="#section-clube" className="hover:text-[#FF4D8D] transition-colors">Clube BIM</a>
          <a
            href="#section-agendamento"
            className="rounded-full bg-[#FF4D8D] px-5 py-2 text-white shadow-sm shadow-[#FF4D8D]/30 hover:bg-[#e53c7a] transition-colors"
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
          Role para ver o salto ↓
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
      {/* SEÇÃO 3 — SERVIÇOS & MIMOS (z-30: CARDS NA FRENTE DO CACHORRO!)   */}
      {/* ================================================================= */}
      <section
        id="section-boutique"
        className="relative z-30 flex min-h-screen flex-col justify-center px-6 py-28 md:px-14"
      >
        <div className="mx-auto w-full max-w-6xl">
          <div className="max-w-xl" data-reveal>
            <span className="inline-flex items-center gap-2 rounded-full bg-[#141416] px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-white">
              <Sparkles className="h-4 w-4 text-[#FF4D8D]" /> Serviços BIM
            </span>
            <h2 className="mt-4 font-serif-editorial text-5xl font-bold leading-[1.02] text-[#141416] md:text-7xl">
              Tudo que faz o <span className="text-[#FF4D8D]">rabinho abanar</span>.
            </h2>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-3">
            {BOUTIQUE_ITEMS.map((item) => {
              const Icon = item.icon
              return (
                <article
                  key={item.title}
                  data-reveal
                  className="bim-card flex flex-col justify-between rounded-3xl p-8 shadow-sm"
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
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FF4D8D] text-white">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* SEÇÃO 4 — CLUBE BIM (z-30: TEXTO NÍTIDO NA FRENTE DO CACHORRO!)   */}
      {/* ================================================================= */}
      <section
        id="section-clube"
        className="relative z-30 flex min-h-screen flex-col items-center justify-center px-6 py-32 text-center text-white md:px-14"
      >
        <div className="mx-auto max-w-3xl" data-reveal>
          <span className="inline-flex items-center gap-2 rounded-full bg-[#FF4D8D] px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-white">
            <Star className="h-3.5 w-3.5 fill-current" /> Clube BIM Estética Canina
          </span>
          <h2 className="mt-6 font-serif-editorial text-6xl font-bold leading-[0.96] md:text-8xl">
            Banho toda semana, <span className="text-[#FF4D8D]">carinho todo dia</span>!
          </h2>
          <p className="mx-auto mt-8 max-w-lg text-base leading-relaxed text-white/80">
            Pacotes mensais com horário fixo garantido, hidratação inclusa e mimos especiais
            para o seu pet estar sempre lindo e cheiroso.
          </p>

          <div className="mt-12 grid grid-cols-3 gap-6 rounded-3xl bg-white/10 p-8 backdrop-blur-md border border-[#FF4D8D]/25">
            <div>
              <p className="font-serif-editorial text-4xl font-bold text-[#FF4D8D]">100%</p>
              <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-white/75">
                Carinho &amp; Cuidado
              </p>
            </div>
            <div>
              <p className="font-serif-editorial text-4xl font-bold text-[#E8B86D]">+4.500</p>
              <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-white/75">
                Pets Felizes
              </p>
            </div>
            <div>
              <p className="font-serif-editorial text-4xl font-bold text-[#FF85B3]">5.0★</p>
              <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-white/75">
                Avaliação Média
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* SEÇÃO 5 — AGENDAMENTO RÁPIDO (z-30: FORMULÁRIO NA FRENTE!)        */}
      {/* ================================================================= */}
      <section
        id="section-agendamento"
        className="relative z-30 flex min-h-screen items-center px-6 py-28 md:px-14"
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

      <footer className="relative z-30 flex flex-col items-center justify-center gap-3 border-t border-[#FF4D8D]/15 px-6 py-10 text-center text-xs font-medium text-[#141416]/65 md:px-14">
        <img
          src={`${import.meta.env.BASE_URL}logo-bim.jpg`}
          alt="BIM Estética Canina"
          className="h-14 w-14 rounded-full object-cover shadow-sm border border-[#FF4D8D]/25"
        />
        <p>© {new Date().getFullYear()} BIM Estética Canina — Feito com carinho e muitas bolhas de sabão 🫧</p>
      </footer>
    </div>
  )
}
