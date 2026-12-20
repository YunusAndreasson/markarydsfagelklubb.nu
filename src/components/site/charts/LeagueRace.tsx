import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { LEAGUE_RACE_SIZE, type LeagueRunner } from "@/lib/charts/league-frames"
import { currentInk, fontSans } from "@/lib/charts/theme"

/**
 * The year's league as a race (docs/design.md, "Obsar och statistik"): the
 * top observers' running species counts, week by week, with a play button and
 * a slider. It starts at the end, showing where the year stands, and moves
 * only when asked. The table under it on the page has the same numbers in full.
 */

type Props = {
  year: number
  frames: string[]
  runners: LeagueRunner[]
}

const dayMonthFormat = new Intl.DateTimeFormat("sv-SE", {
  day: "numeric",
  month: "long",
  timeZone: "UTC",
})

type Chart = { setOption: (option: object) => void }

function drawRace(instance: Chart, runners: LeagueRunner[], frame: number) {
  const rows = runners.map((runner) => ({ name: runner.name, value: runner.counts[frame] ?? 0 }))
  instance.setOption({
    yAxis: { data: rows.map((row) => row.name) },
    series: [{ data: rows.map((row) => row.value) }],
  })
}

export default function LeagueRace({ year, frames, runners }: Props) {
  const box = useRef<HTMLDivElement>(null)
  const chartRef = useRef<Chart | null>(null)
  const [frame, setFrame] = useState(frames.length - 1)
  const [playing, setPlaying] = useState(false)
  const [ready, setReady] = useState(false)
  const date = frames[frame] ?? frames[frames.length - 1]
  const frameRef = useRef(frame)
  frameRef.current = frame
  const dateLabel = dayMonthFormat.format(new Date(`${date}T00:00:00Z`))

  useEffect(() => {
    const element = box.current
    if (!element) return
    let disposed = false
    let cleanup = () => {}
    setReady(false)
    ;(async () => {
      // As in ObsarChart: keeps ECharts out of the Worker bundle.
      if (import.meta.env.SSR) return
      const { init } = await import("@/lib/charts/echarts-bar")
      if (disposed) return
      const instance = init(element, undefined, { renderer: "canvas" })
      const ink = currentInk()
      const recolor = () => {
        const colors = currentInk()
        instance.setOption({
          yAxis: { axisLabel: { color: colors.black } },
          series: [{ itemStyle: { color: colors.gran }, label: { color: colors.black } }],
        })
      }
      window.addEventListener("mafk-theme-change", recolor)
      const resize = () => instance.resize()
      let observer: ResizeObserver | undefined
      cleanup = () => {
        window.removeEventListener("mafk-theme-change", recolor)
        observer?.disconnect()
        window.removeEventListener("resize", resize)
        instance.dispose()
        chartRef.current = null
      }
      chartRef.current = instance
      // Under reduced motion the race still plays, week by week, but the bars
      // jump to their places instead of sliding there.
      const motion = !window.matchMedia("(prefers-reduced-motion: reduce)").matches
      instance.setOption({
        animation: motion,
        animationDurationUpdate: motion ? 450 : 0,
        animationEasingUpdate: "linear",
        grid: { left: 8, right: 48, top: 4, bottom: 4, containLabel: true },
        xAxis: { type: "value", max: "dataMax", show: false },
        yAxis: {
          type: "category",
          inverse: true,
          max: LEAGUE_RACE_SIZE - 1,
          animationDuration: motion ? 300 : 0,
          animationDurationUpdate: motion ? 300 : 0,
          axisLine: { show: false },
          axisTick: { show: false },
          axisLabel: { color: ink.black, fontFamily: fontSans, fontSize: 13 },
        },
        series: [
          {
            type: "bar",
            realtimeSort: true,
            barCategoryGap: "28%",
            itemStyle: { color: ink.gran, borderRadius: [0, 2, 2, 0] },
            label: {
              show: true,
              position: "right",
              valueAnimation: motion,
              color: ink.black,
              fontFamily: fontSans,
              fontWeight: 600,
              fontSize: 13,
            },
            data: [],
          },
        ],
      })
      drawRace(instance, runners, frameRef.current)
      if (typeof ResizeObserver === "undefined") {
        window.addEventListener("resize", resize)
      } else {
        observer = new ResizeObserver(resize)
        observer.observe(element)
      }
      setReady(true)
    })().catch((error: unknown) => {
      if (disposed) return
      cleanup()
      cleanup = () => {}
      console.error("Could not load the league chart", error)
    })
    return () => {
      disposed = true
      cleanup()
    }
  }, [runners])

  useEffect(() => {
    if (chartRef.current) drawRace(chartRef.current, runners, frame)
  }, [runners, frame])

  useEffect(() => {
    if (!playing || !ready) return
    const timer = setTimeout(() => {
      const next = frame + 1
      setFrame(next)
      if (next >= frames.length - 1) setPlaying(false)
    }, 500)
    return () => clearTimeout(timer)
  }, [playing, ready, frame, frames.length])

  function play() {
    if (frame >= frames.length - 1) setFrame(0)
    setPlaying(true)
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Button
          type="button"
          disabled={!ready || frames.length < 2}
          size="lg"
          className="focus-strong min-h-11"
          onClick={() => (playing ? setPlaying(false) : play())}
        >
          {playing ? "Pausa" : frame >= frames.length - 1 ? `Spela upp ${year}` : "Fortsätt"}
        </Button>
        <label className="flex min-w-48 flex-1 items-center gap-3">
          <span className="sr-only">Visa läget</span>
          <input
            type="range"
            disabled={!ready || frames.length < 2}
            min={0}
            max={frames.length - 1}
            value={frame}
            aria-valuetext={dateLabel}
            onChange={(event) => {
              setPlaying(false)
              setFrame(Number(event.target.value))
            }}
            className="accent-primary w-full"
          />
        </label>
        <output
          className="type-label min-w-28 tabular-nums"
          // Quiet while it plays: a new date every half-second would drown a screen reader.
          aria-live={playing ? "off" : "polite"}
        >
          {dateLabel}
        </output>
      </div>
      <div className="relative h-[26rem] w-full">
        <div ref={box} className="absolute inset-0" aria-hidden="true" />
        {!ready && (
          <p className="bg-muted type-caption absolute inset-0 grid place-items-center p-6 text-center">
            Resultaten finns i tabellen nedanför.
          </p>
        )}
      </div>
    </div>
  )
}
