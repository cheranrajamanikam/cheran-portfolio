import { Component, type ErrorInfo, type ReactNode } from 'react'
import { FallbackPortfolio } from './FallbackPortfolio'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
  message?: string
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('3D Book UI boundary caught:', error, info)
  }

  render() {
    if (this.state.hasError) {
      return <FallbackPortfolio reason={this.state.message || 'WebGL unavailable'} />
    }
    return this.props.children
  }
}
