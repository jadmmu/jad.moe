import { Component, type ErrorInfo, type ReactNode } from 'react'

interface Props {
  resetKey: string
  children: ReactNode
}

interface State {
  error: Error | null
  resetKey: string
}

export class ErrorBoundary extends Component<Props, State> {
  override state: State = { error: null, resetKey: this.props.resetKey }

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { error }
  }

  static getDerivedStateFromProps(props: Props, state: State): Partial<State> | null {
    return props.resetKey === state.resetKey ? null : { error: null, resetKey: props.resetKey }
  }

  override componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error(error, info.componentStack)
  }

  override render() {
    if (!this.state.error) return this.props.children
    return (
      <div role="alert" className="card">
        <h1 className="text-2xl">Something went wrong</h1>
        <p className="mt-3 text-fg-muted">This page failed to load. A network problem is the most likely cause.</p>
        <p className="mt-4 flex gap-4">
          <button type="button" className="underline" onClick={() => window.location.reload()}>
            Reload
          </button>
          <a href="/">Home</a>
        </p>
      </div>
    )
  }
}
