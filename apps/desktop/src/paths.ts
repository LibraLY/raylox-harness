/** Filesystem ownership for the Electron-managed desktop installation. */

import { join } from 'node:path'
import { resolveDshHome } from '@deepseek-ai/dsh-home-paths'

/** Raylox Desktop's own Electron profile directory under the OS application-data root. */
export const RAYLOX_DESKTOP_USER_DATA_DIRECTORY = 'Raylox Harness'

/** Raylox Desktop's own default Harness home when `DSH_HOME` is unset. */
export const RAYLOX_DESKTOP_HOME_DIRECTORY = '.raylox-harness'

/**
 * Resolve Electron's default Raylox profile without sharing the upstream app's
 * single-instance lock and browser storage.
 * @param appData - Operating-system application-data root.
 * @returns the dedicated Raylox Desktop profile directory.
 */
export function resolveRayloxDesktopUserData(appData: string): string {
  return join(appData, RAYLOX_DESKTOP_USER_DATA_DIRECTORY)
}

/**
 * Resolve Raylox Desktop's default Harness home when no explicit `DSH_HOME` is set.
 * @param home - Operating-system user home directory.
 * @returns the dedicated Raylox Harness home directory.
 */
export function resolveRayloxDesktopHome(home: string): string {
  return join(home, RAYLOX_DESKTOP_HOME_DIRECTORY)
}

/** Stable desktop installation paths under the shared Harness home. */
export interface DesktopPaths {
  readonly profile: string
  readonly lock: string
}

/**
 * Resolve every Electron-owned path without changing the shared data roots.
 * @param dshHome - Harness home shared with npm-installed dsh.
 * @returns immutable desktop path set.
 */
export function resolveDesktopPaths(dshHome: string = resolveDshHome()): DesktopPaths {
  return {
    profile: join(dshHome, 'profiles', 'desktop'),
    lock: join(dshHome, 'profiles', 'desktop', 'lock'),
  }
}
