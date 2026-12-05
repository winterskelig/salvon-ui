import { createStrictContext } from '../../utils/create-strict-context'

export type AvatarStatus = 'idle' | 'loading' | 'loaded' | 'error'

export type AvatarState = {
  status: AvatarStatus
}

export type AvatarContextValue = {
  status: AvatarStatus
  setStatus: (status: AvatarStatus) => void
}

export const [AvatarContext, useAvatarContext] = createStrictContext<AvatarContextValue>('Avatar')
