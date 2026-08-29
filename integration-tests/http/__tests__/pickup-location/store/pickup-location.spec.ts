import { medusaIntegrationTestRunner } from "@medusajs/test-utils"
import { ProductStatus } from "@medusajs/utils"
import {
  createAdminUser,
  generatePublishableKey,
  generateStoreHeaders,
} from "../../../../helpers/create-admin-user"

jest.setTimeout(100000)

const adminHeaders = { headers: { "x-medusa-access-token": "test_token" } }

medusaIntegrationTestRunner({
  testSuite: ({ dbConnection, getContainer, api }) => {
    let appContainer
    let storeHeaders
    let salesChannel
    let region
    let pickupLocation
    let otherPickupLocation
    let warehouse
    let variant
    let inventoryItem

    beforeEach(async () => {
      appContainer = getContainer()
      await createAdminUser(dbConnection, adminHeaders, appContainer)

      const publishableKey = await generatePublishableKey(appContainer)
      storeHeaders = generateStoreHeaders({ publishableKey })

      salesChannel = (
        await api.post(
          "/admin/sales-channels",
          { name: "Webshop" },
          adminHeaders
        )
      ).data.sales_channel

      await api.post(
        `/admin/api-keys/${publishableKey.id}/sales-channels`,
        { add: [salesChannel.id] },
        adminHeaders
      )

      region = (
        await api.post(
          "/admin/regions",
          { name: "US", currency_code: "usd", countries: ["us"] },
          adminHeaders
        )
      ).data.region

      pickupLocation = (
        await api.post(
          "/admin/stock-locations",
          {
            name: "Downtown restaurant",
            metadata: { pickup_enabled: true, prep_time_minutes: 20 },
            address: { address_1: "1 Main St", city: "SF", country_code: "us" },
          },
          adminHeaders
        )
      ).data.stock_location

      otherPickupLocation = (
        await api.post(
          "/admin/stock-locations",
          {
            name: "Airport restaurant",
            metadata: { pickup_enabled: true },
          },
          adminHeaders
        )
      ).data.stock_location

      warehouse = (
        await api.post(
          "/admin/stock-locations",
          { name: "Warehouse" },
          adminHeaders
        )
      ).data.stock_location

      for (const location of [pickupLocation, otherPickupLocation, warehouse]) {
        await api.post(
          `/admin/stock-locations/${location.id}/sales-channels`,
          { add: [salesChannel.id] },
          adminHeaders
        )
      }

      const shippingProfile = (
        await api.post(
          "/admin/shipping-profiles",
          { name: "default", type: "default" },
          adminHeaders
        )
      ).data.shipping_profile

      const product = (
        await api.post(
          "/admin/products",
          {
            title: "Burger",
            status: ProductStatus.PUBLISHED,
            shipping_profile_id: shippingProfile.id,
            options: [{ title: "Size", values: ["Large"] }],
            variants: [
              {
                title: "Large burger",
                sku: "burger-large",
                manage_inventory: true,
                options: { Size: "Large" },
                prices: [{ currency_code: "usd", amount: 10 }],
              },
            ],
          },
          adminHeaders
        )
      ).data.product

      variant = product.variants[0]
      inventoryItem = (
        await api.get(`/admin/inventory-items?sku=burger-large`, adminHeaders)
      ).data.inventory_items[0]

      await api.post(
        `/admin/inventory-items/${inventoryItem.id}/location-levels`,
        { location_id: pickupLocation.id, stocked_quantity: 4 },
        adminHeaders
      )

      await api.post(
        `/admin/inventory-items/${inventoryItem.id}/location-levels`,
        { location_id: otherPickupLocation.id, stocked_quantity: 10 },
        adminHeaders
      )

      await api.post(
        `/admin/inventory-items/${inventoryItem.id}/location-levels`,
        { location_id: warehouse.id, stocked_quantity: 100 },
        adminHeaders
      )
    })

    describe("GET /store/pickup-locations", () => {
      it("should only list the pickup-enabled locations of the sales channel", async () => {
        const response = await api.get("/store/pickup-locations", storeHeaders)

        expect(response.status).toEqual(200)
        expect(response.data.count).toEqual(2)
        expect(response.data.pickup_locations).toEqual(
          expect.arrayContaining([
            expect.objectContaining({
              id: pickupLocation.id,
              name: "Downtown restaurant",
              prep_time_minutes: 20,
              address: expect.objectContaining({ city: "SF" }),
            }),
            expect.objectContaining({
              id: otherPickupLocation.id,
              prep_time_minutes: null,
            }),
          ])
        )
        expect(
          response.data.pickup_locations.map((location) => location.id)
        ).not.toContain(warehouse.id)
      })
    })

    describe("GET /store/pickup-locations/:id/availability", () => {
      it("should return the availability of the location only", async () => {
        const response = await api.get(
          `/store/pickup-locations/${pickupLocation.id}/availability?variant_ids=${variant.id}`,
          storeHeaders
        )

        expect(response.status).toEqual(200)
        expect(response.data.availability).toEqual({
          location_id: pickupLocation.id,
          variants: [{ variant_id: variant.id, available_quantity: 4 }],
        })
      })

      it("should throw when the location isn't enabled for pickup", async () => {
        const error = await api
          .get(
            `/store/pickup-locations/${warehouse.id}/availability?variant_ids=${variant.id}`,
            storeHeaders
          )
          .catch((e) => e)

        expect(error.response.status).toEqual(404)
      })
    })

    describe("POST /store/carts/:id/pickup-location", () => {
      let cart

      beforeEach(async () => {
        cart = (
          await api.post(
            "/store/carts",
            {
              region_id: region.id,
              sales_channel_id: salesChannel.id,
              items: [{ variant_id: variant.id, quantity: 2 }],
            },
            storeHeaders
          )
        ).data.cart
      })

      it("should set the pickup location of the cart", async () => {
        const response = await api.post(
          `/store/carts/${cart.id}/pickup-location`,
          { location_id: pickupLocation.id },
          storeHeaders
        )

        expect(response.status).toEqual(200)
        expect(response.data.cart.pickup_location).toEqual(
          expect.objectContaining({
            id: pickupLocation.id,
            name: "Downtown restaurant",
          })
        )

        const query = appContainer.resolve("query")
        const { data } = await query.graph({
          entity: "cart",
          fields: ["id", "pickup_location.id"],
          filters: { id: cart.id },
        })

        expect(data[0].pickup_location).toEqual(
          expect.objectContaining({ id: pickupLocation.id })
        )
      })

      it("should replace the pickup location of the cart", async () => {
        await api.post(
          `/store/carts/${cart.id}/pickup-location`,
          { location_id: pickupLocation.id },
          storeHeaders
        )

        const response = await api.post(
          `/store/carts/${cart.id}/pickup-location`,
          { location_id: otherPickupLocation.id },
          storeHeaders
        )

        expect(response.data.cart.pickup_location).toEqual(
          expect.objectContaining({ id: otherPickupLocation.id })
        )

        const query = appContainer.resolve("query")
        const { data } = await query.graph({
          entity: "cart",
          fields: ["id", "pickup_location.id"],
          filters: { id: cart.id },
        })

        expect(data[0].pickup_location).toEqual(
          expect.objectContaining({ id: otherPickupLocation.id })
        )
      })

      it("should throw when the location isn't enabled for pickup", async () => {
        const error = await api
          .post(
            `/store/carts/${cart.id}/pickup-location`,
            { location_id: warehouse.id },
            storeHeaders
          )
          .catch((e) => e)

        expect(error.response.status).toEqual(400)
        expect(error.response.data.message).toEqual(
          `Stock location ${warehouse.id} is not enabled for pickup.`
        )
      })

      it("should throw when the location does not exist", async () => {
        const error = await api
          .post(
            `/store/carts/${cart.id}/pickup-location`,
            { location_id: "sloc_does_not_exist" },
            storeHeaders
          )
          .catch((e) => e)

        expect([400, 404]).toContain(error.response.status)
      })

      it("should throw when the items are not available in the location", async () => {
        await api.post(
          `/store/carts/${cart.id}/line-items`,
          { variant_id: variant.id, quantity: 5 },
          storeHeaders
        )

        const error = await api
          .post(
            `/store/carts/${cart.id}/pickup-location`,
            { location_id: pickupLocation.id },
            storeHeaders
          )
          .catch((e) => e)

        expect(error.response.status).toEqual(400)
        expect(error.response.data.message).toContain("Some variant does not")

        const query = appContainer.resolve("query")
        const { data } = await query.graph({
          entity: "cart",
          fields: ["id", "pickup_location.id"],
          filters: { id: cart.id },
        })

        expect(data[0].pickup_location).toBeFalsy()
      })
    })
  },
})
