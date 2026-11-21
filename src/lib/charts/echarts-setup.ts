import { HeatmapChart, LineChart, ScatterChart } from "echarts/charts"
import { MarkLineComponent, TooltipComponent, VisualMapComponent } from "echarts/components"
import { use } from "echarts/core"
import { init } from "./echarts-bar"

/**
 * Only the parts of ECharts the Obsar figures use, so the chunk stays a
 * fraction of the whole library. Imported on demand by the figures' script
 * (`obsar-chart.client.ts`) once a figure nears the screen.
 */
use([
  HeatmapChart,
  LineChart,
  ScatterChart,
  MarkLineComponent,
  TooltipComponent,
  VisualMapComponent,
])

export { init }
