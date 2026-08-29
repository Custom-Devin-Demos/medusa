import {
  ContainerRegistrationKeys,
  getVariantAvailabilityPerLocation,
} from "@medusajs/framework/utils"
import { StepResponse, createStep } from "@medusajs/framework/workflows-sdk"

/**
 * The details of the variants and locations to compute the availability for.
 */
export interface GetLocationAvailabilityStepInput {
  /**
   * The IDs of the variants to compute the availability of.
   */
  variant_ids: string[]
  /**
   * The IDs of the stock locations to compute the availability in. If not
   * provided, the availability is computed in every stock location.
   */
  location_ids?: string[]
}

/**
 * The availability of variants in a stock location.
 */
export interface LocationVariantAvailability {
  /**
   * The stock location's ID.
   */
  location_id: string
  /**
   * The availability of each of the variants in the location.
   */
  variants: {
    /**
     * The variant's ID.
     */
    variant_id: string
    /**
     * The quantity of the variant that can be ordered from the location. It's
     * computed from the location's stocked and reserved quantities, and is
     * `null` if the variant's inventory isn't managed.
     */
    available_quantity: number | null
  }[]
}

/**
 * The computed availability of the variants, per stock location.
 */
export interface GetLocationAvailabilityStepOutput {
  /**
   * The availability of the variants in each of the stock locations.
   */
  locations: LocationVariantAvailability[]
}

export const getLocationAvailabilityStepId = "get-location-availability"
/**
 * This step computes the inventory availability of variants in stock locations,
 * considering only the inventory levels of each location.
 *
 * @example
 * const data = getLocationAvailabilityStep({
 *   variant_ids: ["variant_123"],
 *   location_ids: ["sloc_123"],
 * })
 */
export const getLocationAvailabilityStep = createStep(
  getLocationAvailabilityStepId,
  async (
    input: GetLocationAvailabilityStepInput,
    { container }
  ): Promise<StepResponse<GetLocationAvailabilityStepOutput>> => {
    const query = container.resolve(ContainerRegistrationKeys.QUERY)

    let locationIds = input.location_ids ?? []

    if (!locationIds.length) {
      const { data: locations } = await query.graph({
        entity: "stock_location",
        fields: ["id"],
      })

      locationIds = locations.map((location) => location.id)
    }

    if (!input.variant_ids.length || !locationIds.length) {
      return new StepResponse({ locations: [] })
    }

    const availability = await getVariantAvailabilityPerLocation(query, {
      variant_ids: input.variant_ids,
      location_ids: locationIds,
    })

    return new StepResponse({
      locations: locationIds.map((locationId) => ({
        location_id: locationId,
        variants: input.variant_ids.map((variantId) => ({
          variant_id: variantId,
          available_quantity:
            availability[locationId]?.[variantId]?.available_quantity ?? null,
        })),
      })),
    })
  }
)
