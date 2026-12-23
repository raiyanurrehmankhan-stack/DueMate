/**
 * When the focused element is removed (a deleted card, say) the browser drops focus to <body>.
 * Move it to the main region so keyboard users carry on from the page content.
 */
export function recoverLostFocus() {
  requestAnimationFrame(() => {
    if (!document.activeElement || document.activeElement === document.body) {
      document.getElementById('main')?.focus({ preventScroll: true })
    }
  })
}
