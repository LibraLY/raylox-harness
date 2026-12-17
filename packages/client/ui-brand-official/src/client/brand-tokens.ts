/** Raylox palette layer sampled from the supplied rounded-square R emblem. */
import type { ThemeTokenOverrides } from '@deepseek-ai/dsh-client-ui-theme/client'

/** Token-layer source naming this package's override layer; removing it restores the base palette. */
export const RAYLOX_TOKEN_SOURCE = '@deepseek-ai/dsh-client-ui-brand-official'

/**
 * Graphite, brushed warm silver, and alabaster brand tokens. Every token supplies
 * both palette modes so switching light and dark never falls back to a mismatched color.
 */
export const RAYLOX_TOKENS: ThemeTokenOverrides = {
  '--dsw-alias-brand-primary': { light: '#2c2925', dark: '#e8e2da' },
  '--dsw-alias-label-primary': { light: '#211f1c', dark: '#ece8e1' },
  '--dsw-alias-label-secondary': { light: '#69635c', dark: '#b8b0a7' },
  '--dsw-specific-sidebar-fill': { light: '#f4f1ed', dark: '#191817' },
  '--dsw-alias-border-l1': {
    light: 'rgba(52, 44, 36, 0.07)',
    dark: 'rgba(232, 226, 218, 0.075)',
  },
}
