import { getCartPickupLocationIds } from "../pickup-location"

describe("getCartPickupLocationIds", () => {
  it("should return the cart's pickup location", () => {
    expect(
      getCartPickupLocationIds({ pickup_location: { id: "sloc_1" } })
    ).toEqual(["sloc_1"])
  })

  it("should return no location when the cart has no pickup location", () => {
    expect(getCartPickupLocationIds({})).toEqual([])
    expect(getCartPickupLocationIds({ pickup_location: null })).toEqual([])
    expect(getCartPickupLocationIds(null)).toEqual([])
  })
})
