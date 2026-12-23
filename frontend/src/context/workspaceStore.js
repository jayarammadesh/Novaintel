import { createContext, useContext } from 'react'

export const WorkspaceContext = createContext(null)

export function useWorkspace() {
  const workspace = useContext(WorkspaceContext)
  if (!workspace) throw new Error('useWorkspace must be used within WorkspaceProvider')
  return workspace
}
