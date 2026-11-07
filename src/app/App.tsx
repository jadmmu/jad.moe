import { NavigationProvider } from './navigation/NavigationProvider.tsx'
import { Shell } from './shell/Shell.tsx'

export function App() {
  return (
    <NavigationProvider>
      <Shell />
    </NavigationProvider>
  )
}
