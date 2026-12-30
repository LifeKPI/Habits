import { useEffect, useState } from "react"

type DeviceType = "mobile" | "tablet" | "desktop"

function getDeviceType(): DeviceType {
  if (typeof window === "undefined") return "desktop"
  if (window.innerWidth < 768) return "mobile"
  if (window.innerWidth < 1024) return "tablet"
  return "desktop"
}

/** Browser-only adapter for the habits components; it does not load settings or user data. */
export function useDevice() {
  const [deviceType, setDeviceType] = useState<DeviceType>(getDeviceType)

  useEffect(() => {
    const update = () => setDeviceType(getDeviceType())
    window.addEventListener("resize", update)
    return () => window.removeEventListener("resize", update)
  }, [])

  return { deviceType }
}
