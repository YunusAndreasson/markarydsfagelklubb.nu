import { BarChart } from "echarts/charts"
import { GridComponent } from "echarts/components"
import { init, use } from "echarts/core"
import { CanvasRenderer } from "echarts/renderers"

// Ligan only needs horizontal bars and a Cartesian grid.
use([BarChart, GridComponent, CanvasRenderer])

export { init }
