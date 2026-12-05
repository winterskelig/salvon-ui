import { createTheme } from '@salvon/ui'
import { components as display } from './display'
import { components as inputs } from './inputs'
import { components as overlays } from './overlays'
import { components as pickers } from './pickers'
import { components as selection } from './selection'
import { modes, tokens } from './tokens'

export const theme = createTheme({
  tokens,
  modes,
  defaultMode: 'light',
  components: { ...inputs, ...selection, ...display, ...overlays, ...pickers },
})
