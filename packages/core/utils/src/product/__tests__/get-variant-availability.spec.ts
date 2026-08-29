import { getVariantAvailabilityPerLocation } from "../get-variant-availability"

const variantInventoryItems = [
  {
    variant_id: "variant_1",
    required_quantity: 1,
    variant: { manage_inventory: true, allow_backorder: false },
    inventory: {
      location_levels: [
        { location_id: "sloc_1", available_quantity: 4 },
        { location_id: "sloc_2", available_quantity: 1 },
      ],
    },
  },
  {
    variant_id: "variant_2",
    required_quantity: 2,
    variant: { manage_inventory: true, allow_backorder: false },
    inventory: {
      location_levels: [{ location_id: "sloc_1", available_quantity: 5 }],
    },
  },
]

const query = {
  graph: jest.fn().mockResolvedValue({ data: variantInventoryItems }),
} as any

describe("getVariantAvailabilityPerLocation", () => {
  it("should compute the availability of every variant in every location", async () => {
    const availability = await getVariantAvailabilityPerLocation(query, {
      variant_ids: ["variant_1", "variant_2", "variant_3"],
      location_ids: ["sloc_1", "sloc_2"],
    })

    expect(availability).toEqual({
      sloc_1: {
        variant_1: { available_quantity: 4 },
        // 5 units available for a variant requiring 2 units each
        variant_2: { available_quantity: 2 },
        // No inventory items linked to the variant
        variant_3: { available_quantity: null },
      },
      sloc_2: {
        variant_1: { available_quantity: 1 },
        // The variant has no inventory level in the location
        variant_2: { available_quantity: 0 },
        variant_3: { available_quantity: null },
      },
    })
  })
})
