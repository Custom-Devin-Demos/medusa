import { OperatorMap } from "../../../dal"
import { FindParams, SelectParams } from "../../common"
import { PickupSlotStatus } from "../../../pickup/common"

export interface AdminPickupScheduleParams extends SelectParams {}

export interface AdminPickupScheduleListParams extends FindParams {
  id?: string | string[]
  location_id?: string | string[]
  day_of_week?: number | number[]
  is_active?: boolean
}

export interface AdminPickupSlotListParams extends FindParams {
  id?: string | string[]
  location_id?: string | string[]
  schedule_id?: string | string[]
  status?: PickupSlotStatus | PickupSlotStatus[]
  starts_at?: OperatorMap<string>
}
