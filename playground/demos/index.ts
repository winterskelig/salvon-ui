import { demos as display } from './display'
import { demos as inputs } from './inputs'
import { demos as overlays } from './overlays'
import { demos as pickers } from './pickers'
import { demos as selection } from './selection'
import type { DemoGroup } from './types'

export const groups: DemoGroup[] = [
  { id: 'inputs', title: 'Buttons & inputs', demos: inputs },
  { id: 'selection', title: 'Selection', demos: selection },
  { id: 'display', title: 'Data display', demos: display },
  { id: 'overlays', title: 'Overlays', demos: overlays },
  { id: 'pickers', title: 'Date & time', demos: pickers },
]
