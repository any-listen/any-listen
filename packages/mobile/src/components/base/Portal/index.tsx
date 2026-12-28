import { Fragment, memo } from 'react'

import { usePortals } from './portal'

const Portal = memo(() => {
  const portals = usePortals()

  if (!portals.length) return null

  return (
    <>
      {portals.map((portal) => (
        <Fragment key={portal.id}>{portal.render()}</Fragment>
      ))}
    </>
  )
})

Portal.displayName = 'Portal'

export { removePortal, showPortal, usePortals } from './portal'
export type { PortalItem } from './portal'
export default Portal
