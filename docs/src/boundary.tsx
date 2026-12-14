/** Keeps one example's failure, such as a map in a browser without WebGL2, to that example. */

import { Component, type ReactNode } from 'react'

export class ExampleBoundary extends Component<{ name: string; children: ReactNode }, { failed: boolean }> {
  override state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  override componentDidCatch(error: unknown) {
    console.error(`The "${this.props.name}" example failed`, error)
  }

  override render() {
    return this.state.failed
      ? <div className="demo-status">This example could not run in this browser.</div>
      : this.props.children
  }
}
