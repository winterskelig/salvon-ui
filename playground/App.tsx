import { Div, ThemeProvider, useThemeMode } from '@salvon/ui'
import { Global } from '@salvon/ui/esixs'
import { groups } from './demos'
import { theme } from './theme'

function ModeSwitch() {
  const { mode, modes, setMode } = useThemeMode()
  return (
    <Div
      role="group"
      aria-label="Theme mode"
      ex={(t) => ({
        display: 'flex',
        gap: 2,
        padding: 2,
        borderRadius: t.vars.radius.md,
        background: t.vars.color.surfaceAlt,
      })}
    >
      {modes.map((name) => (
        <Div
          as="button"
          key={name}
          type="button"
          aria-pressed={name === mode}
          onClick={() => setMode(name)}
          ex={(t) => ({
            border: 0,
            cursor: 'pointer',
            padding: '6px 10px',
            borderRadius: t.vars.radius.sm,
            font: 'inherit',
            fontSize: t.vars.font.sm,
            color: t.vars.color.textMuted,
            background: 'transparent',
            '&[aria-pressed="true"]': {
              color: t.vars.color.text,
              background: t.vars.color.surface,
              boxShadow: t.vars.shadow.sm,
            },
          })}
        >
          {name}
        </Div>
      ))}
    </Div>
  )
}

function Sidebar() {
  return (
    <Div
      as="nav"
      aria-label="Components"
      ex={(t) => ({
        position: 'sticky',
        top: 0,
        alignSelf: 'start',
        height: '100vh',
        overflowY: 'auto',
        padding: t.vars.space[5],
        borderRight: `1px solid ${t.vars.color.border}`,
        background: t.vars.color.surface,
        '@media (max-width: 800px)': { display: 'none' },
      })}
    >
      <Div ex={(t) => ({ fontWeight: 700, fontSize: t.vars.font.lg, marginBottom: t.vars.space[5] })}>salvon-ui</Div>
      {groups.map((group) => (
        <Div key={group.id} ex={(t) => ({ marginBottom: t.vars.space[5] })}>
          <Div
            as="a"
            href={`#${group.id}`}
            ex={(t) => ({
              display: 'block',
              fontSize: t.vars.font.sm,
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
              color: t.vars.color.textMuted,
              textDecoration: 'none',
              marginBottom: t.vars.space[2],
            })}
          >
            {group.title}
          </Div>
          {group.demos.map((demo) => (
            <Div
              as="a"
              key={demo.id}
              href={`#${demo.id}`}
              ex={(t) => ({
                display: 'block',
                padding: '5px 8px',
                borderRadius: t.vars.radius.sm,
                fontSize: t.vars.font.md,
                color: t.vars.color.text,
                textDecoration: 'none',
                '&:hover': { background: t.vars.color.surfaceAlt },
              })}
            >
              {demo.title}
            </Div>
          ))}
        </Div>
      ))}
    </Div>
  )
}

function Content() {
  return (
    <Div as="main" ex={(t) => ({ minWidth: 0, padding: t.vars.space[6], maxWidth: 1100 })}>
      <Div
        as="header"
        ex={(t) => ({
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: t.vars.space[4],
          marginBottom: t.vars.space[6],
        })}
      >
        <Div as="h1" ex={(t) => ({ margin: 0, fontSize: t.vars.font.xl })}>
          Components
        </Div>
        <ModeSwitch />
      </Div>
      {groups.map((group) => (
        <Div as="section" key={group.id} id={group.id} ex={(t) => ({ marginBottom: t.vars.space[6] })}>
          <Div as="h2" ex={(t) => ({ fontSize: t.vars.font.lg, margin: `0 0 ${t.vars.space[4]}` })}>
            {group.title}
          </Div>
          <Div ex={(t) => ({ display: 'grid', gap: t.vars.space[4] })}>
            {group.demos.map((demo) => (
              <Div
                as="article"
                key={demo.id}
                id={demo.id}
                ex={(t) => ({
                  scrollMarginTop: t.vars.space[4],
                  border: `1px solid ${t.vars.color.border}`,
                  borderRadius: t.vars.radius.lg,
                  background: t.vars.color.surface,
                  padding: t.vars.space[5],
                })}
              >
                <Div as="h3" ex={(t) => ({ margin: 0, fontSize: t.vars.font.lg })}>
                  {demo.title}
                </Div>
                <Div
                  as="p"
                  ex={(t) => ({
                    margin: `${t.vars.space[1]} 0 ${t.vars.space[4]}`,
                    fontSize: t.vars.font.md,
                    color: t.vars.color.textMuted,
                  })}
                >
                  {demo.description}
                </Div>
                <demo.render />
              </Div>
            ))}
          </Div>
        </Div>
      ))}
    </Div>
  )
}

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <Global
        styles={{
          '*, *::before, *::after': { boxSizing: 'border-box' },
          body: {
            margin: 0,
            fontFamily: theme.vars.font.body,
            fontSize: theme.vars.font.md,
            color: theme.vars.color.text,
            background: theme.vars.color.bg,
          },
          ':focus-visible': { outline: `2px solid ${theme.vars.color.focus}`, outlineOffset: 2 },
        }}
      />
      <Div ex={{ display: 'grid', gridTemplateColumns: '240px minmax(0, 1fr)', minHeight: '100vh' }}>
        <Sidebar />
        <Content />
      </Div>
    </ThemeProvider>
  )
}
