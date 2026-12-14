import { expect, mock, test } from 'claude-code/testing'

import { addressees, readGemini, transcript } from '../hooks/chat'

const PANE = {
  plugin: 'ai-group-chat',
  component: 'Pane',
  requestId: 'ai-group-chat',
  props: {
    title: 'AI group chat',
    isFocused: true,
    bodyColumns: 60,
    placement: 'dock',
    scroll: { offset: 0, bodyRows: 30 },
    view: {},
  },
} as const

test('mentions pick who answers', () => {
  expect(addressees('hey all')).toEqual(['claude', 'codex', 'gemini'])
  expect(addressees('@gemini what do you think?')).toEqual(['gemini'])
  expect(addressees('@ChatGPT and @claude, compare')).toEqual(['claude', 'codex'])
  expect(addressees('@codex @all')).toEqual(['claude', 'codex', 'gemini'])
})

test('gemini json is read for its response', () => {
  expect(readGemini('{"response":" hi ","stats":{}}')).toBe('hi')
  expect(readGemini('Loaded cached credentials.\n{"response":"ok"}')).toBe('ok')
  expect(readGemini('plain text')).toBe('plain text')
  expect(() => readGemini('{"error":{"message":"quota"}}')).toThrow('quota')
})

test('the transcript leaves out notices and keeps the newest', () => {
  const text = transcript([
    { id: '1', from: 'you', text: 'first' },
    { id: '2', from: 'system', text: 'notice' },
    { id: '3', from: 'codex', text: 'second' },
  ])
  expect(text).toBe('[You]: first\n\n[Codex]: second')
})

test('a message in the pane goes round all three members', async ($, on) => {
  const clock = mock.clock(on)
  const asked: string[] = []
  on('command.register', () => ({ value: { command: 'groupchat' } }))
  on('tool.register', () => ({ value: { tool: 'mcp__ai-group-chat__group_chat' } }))
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('session.cwd', () => ({ value: '/work' }))
  on('model.fork', (_, e) => {
    asked.push('claude')
    expect(e.prompt).toContain('[You]: which test runner?')

    return { value: { isAnswered: true, text: 'Vitest.', usage: { input_tokens: 0, output_tokens: 0, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 } } }
  })
  on('process.run', (_, e) => {
    const cli = e.argv[0] ?? ''
    asked.push(cli)
    expect(e.init?.stdin).toContain('[Claude Code]: Vitest.')
    const stdout = cli === 'codex' ? 'Agreed, Vitest.\n' : '{"response":"Jest works too."}'

    return { value: { exitCode: 0, stdout, stderr: '', isStdoutTruncated: false, isStderrTruncated: false } }
  })

  await $.session.start({ cwd: '/work', surface: 'terminal', isInteractive: true })
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  await ui.input({ key: 'say', text: 'which test runner?' })
  await clock.settle()

  expect(asked).toEqual(['claude', 'codex', 'gemini'])
  expect((await ui.find({ type: 'Text', text: /Jest works too/ }))?.text).toBe('Jest works too.')
  await ui.unmount()
})
