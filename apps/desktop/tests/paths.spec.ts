/** Desktop data directories stay separate from an installed upstream DeepSeek Harness. */
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  RAYLOX_DESKTOP_HOME_DIRECTORY,
  RAYLOX_DESKTOP_USER_DATA_DIRECTORY,
  resolveDesktopPaths,
  resolveRayloxDesktopHome,
  resolveRayloxDesktopUserData,
} from '../src/paths.ts'

describe('Raylox Desktop data directories', () => {
  it('keeps Electron userData out of the upstream @deepseek-ai/dsh-desktop profile', () => {
    expect(RAYLOX_DESKTOP_USER_DATA_DIRECTORY).toBe('Raylox Harness')
    expect(resolveRayloxDesktopUserData(join('C:\\Users', 'alice', 'AppData', 'Roaming')))
      .toBe(join('C:\\Users', 'alice', 'AppData', 'Roaming', 'Raylox Harness'))
  })

  it('keeps the default Harness home out of the upstream ~/.dsh root', () => {
    expect(RAYLOX_DESKTOP_HOME_DIRECTORY).toBe('.raylox-harness')
    expect(resolveRayloxDesktopHome(join('C:\\Users', 'alice')))
      .toBe(join('C:\\Users', 'alice', '.raylox-harness'))
  })

  it('still resolves profile and lock paths from an explicit isolated home', () => {
    const home = join('E:\\', 'isolated-home')
    expect(resolveDesktopPaths(home)).toEqual({
      profile: join(home, 'profiles', 'desktop'),
      lock: join(home, 'profiles', 'desktop', 'lock'),
    })
  })
})
