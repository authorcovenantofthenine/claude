import { expect, mock, test } from 'claude-code/testing'

const PANE = {
  plugin: 'group-chat',
  component: 'Pane',
  requestId: 'group-chat',
  props: {
    title: 'Group chat',
    isFocused: false,
    bodyColumns: 60,
    placement: 'dock',
    scroll: { offset: 0, bodyRows: 30 },
    view: {},
  },
} as const

function engine(on: any, submitted: string[]) {
  on('command.register', (_: unknown, e: any) => ({ value: { command: e.name } }))
  on('tool.register', (_: unknown, e: any) => ({ value: { name: `mcp__group-chat__${e.name}` } }))
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('session.start', (_: unknown, e: any) => ({ cwd: e.cwd }))
  on('prompt.submit', (_: unknown, e: any) => {
    submitted.push(e.text)
    return { text: e.text }
  })
  on('process.run', (_: unknown, e: any) => {
    const who = e.argv[0]
    if (who === 'gemini') return { deny: 'spawn gemini ENOENT' }
    expect(e.init.stdin).toContain('Chat so far')
    return { value: { exitCode: 0, stdout: 'Codex thinks you should add a test.\n', stderr: '', isStdoutTruncated: false, isStderrTruncated: false } }
  })
}

test('/group asks the peers, hands their replies to Claude and shows them', async ($, on) => {
  const submitted: string[] = []
  engine(on, submitted)
  const clock = mock.clock(on)
  await $.session.start({ cwd: '/repo', surface: 'desktop', isInteractive: true })

  const ran = await $.command.run({ command: 'group', args: 'How should I structure the API?' } as any)
  expect(ran.text).toContain('Codex thinks you should add a test.')
  expect(ran.text).toContain('npm i -g @google/gemini-cli')
  await clock.advance(1)
  await clock.settle()
  expect(submitted[0]).toContain('[Group chat] How should I structure the API?')

  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect((await ui.find({ type: 'Text', text: /structure the API/ }))?.text).toBe('How should I structure the API?')
  expect((await ui.find({ type: 'Text', text: /^Codex$/ }))?.text).toBe('Codex')
  await ui.unmount()
})

test('an empty chat shows how to start', async ($, on) => {
  engine(on, [])
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect((await ui.find({ type: 'Text', text: /Nobody has spoken/ }))?.text).toContain('/group')
  await ui.unmount()
})
