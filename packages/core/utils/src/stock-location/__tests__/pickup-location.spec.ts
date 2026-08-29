import { getPickupLocationMetadata, isPickupLocation } from "../pickup-location"

describe("getPickupLocationMetadata", () => {
  it("should read the pickup configuration from the metadata", () => {
    expect(
      getPickupLocationMetadata({
        metadata: { pickup_enabled: true, prep_time_minutes: 15 },
      })
    ).toEqual({ pickup_enabled: true, prep_time_minutes: 15 })
  })

  it("should not consider a location pickup-enabled for truthy values", () => {
    expect(
      getPickupLocationMetadata({ metadata: { pickup_enabled: "true" } })
    ).toEqual({ pickup_enabled: false, prep_time_minutes: null })
  })

  it("should default the configuration when the metadata is unset", () => {
    expect(getPickupLocationMetadata({})).toEqual({
      pickup_enabled: false,
      prep_time_minutes: null,
    })
    expect(getPickupLocationMetadata({ metadata: null })).toEqual({
      pickup_enabled: false,
      prep_time_minutes: null,
    })
  })

  it("should ignore a preparation time that isn't a number", () => {
    expect(
      getPickupLocationMetadata({
        metadata: { pickup_enabled: true, prep_time_minutes: "soon" },
      })
    ).toEqual({ pickup_enabled: true, prep_time_minutes: null })
  })
})

describe("isPickupLocation", () => {
  it("should check whether orders can be picked up at the location", () => {
    expect(isPickupLocation({ metadata: { pickup_enabled: true } })).toBe(true)
    expect(isPickupLocation({ metadata: { pickup_enabled: false } })).toBe(
      false
    )
    expect(isPickupLocation({ metadata: {} })).toBe(false)
  })
})
