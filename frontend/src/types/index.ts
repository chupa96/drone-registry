export interface AuthCredentials {
  username: string;
  password: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
}

export interface UserProfile {
  id: number;
  username: string;
  email: string;
  full_name: string;
  role: UserRole;
  unit_id: number | null;
  is_active: boolean;
  permissions: string[];
}

export type UserRole = 'admin' | 'operator' | 'commander' | 'analyst' | 'viewer';

export interface MilitaryUnit {
  id: number;
  name: string;
  code: string;
  parent_unit_id: number | null;
  created_at: string;
}

export interface DroneRecord {
  id: number;
  serial_number: string;
  registration_number: string;
  model: string;
  manufacturer: string;
  category: DroneCategory;
  current_status: DroneStatus;
  current_unit_id: number;
  acquisition_date: string;
  last_maintenance_date: string | null;
  flight_hours: number;
  specifications: DroneSpecifications;
  encrypted_data: string | null;
  created_at: string;
  updated_at: string;
}

export type DroneCategory = 'reconnaissance' | 'strike' | 'kamikaze' | 'transport' | 'electronic_warfare';
export type DroneStatus = 'operational' | 'maintenance' | 'damaged' | 'destroyed' | 'transferred' | 'written_off';

export interface DroneSpecifications {
  max_speed?: number;
  max_range?: number;
  max_altitude?: number;
  payload_capacity?: number;
  battery_capacity?: number;
  camera_resolution?: string;
  [key: string]: any;
}

export interface InventoryItem {
  id: number;
  item_type: string;
  name: string;
  quantity: number;
  unit_id: number;
  location: string;
  condition: ItemCondition;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export type ItemCondition = 'new' | 'good' | 'fair' | 'poor' | 'unusable';

export interface FlightMission {
  id: number;
  drone_id: number;
  mission_type: MissionType;
  start_time: string;
  end_time: string | null;
  duration_minutes: number | null;
  operator_id: number;
  departure_location: GeoCoordinates;
  landing_location: GeoCoordinates | null;
  max_altitude: number | null;
  mission_status: MissionStatus;
  notes: string | null;
  created_at: string;
}

export type MissionType = 'reconnaissance' | 'strike' | 'patrol' | 'training' | 'transport';
export type MissionStatus = 'planned' | 'in_progress' | 'completed' | 'aborted' | 'failed';

export interface GeoCoordinates {
  latitude: number;
  longitude: number;
}

export interface TelemetryRecord {
  id: number;
  drone_id: number;
  flight_id: number | null;
  timestamp: string;
  position: GeoCoordinates;
  altitude: number;
  speed: number;
  battery_level: number;
  signal_strength: number;
  additional_data: Record<string, any>;
  file_path: string | null;
  created_at: string;
}

export interface TransferRequest {
  id: number;
  drone_id: number;
  from_unit_id: number;
  to_unit_id: number;
  requested_by: number;
  approved_by: number | null;
  transfer_status: TransferStatus;
  reason: string;
  requested_at: string;
  approved_at: string | null;
  completed_at: string | null;
}

export type TransferStatus = 'pending' | 'approved' | 'rejected' | 'completed' | 'cancelled';

export interface WriteOffRecord {
  id: number;
  drone_id: number;
  reason: WriteOffReason;
  description: string;
  incident_date: string;
  reported_by: number;
  approved_by: number | null;
  writeoff_status: WriteOffStatus;
  created_at: string;
  approved_at: string | null;
}

export type WriteOffReason = 'combat_loss' | 'technical_failure' | 'obsolete' | 'damaged_beyond_repair' | 'other';
export type WriteOffStatus = 'pending' | 'approved' | 'rejected';

export interface AuditEvent {
  id: number;
  event_type: string;
  entity_type: string;
  entity_id: number;
  user_id: number;
  timestamp: string;
  changes: Record<string, any>;
  metadata: Record<string, any>;
  previous_hash: string | null;
  current_hash: string;
}

export interface FeatureToggle {
  id: number;
  feature_name: string;
  is_enabled: boolean;
  description: string | null;
  updated_at: string;
}

export interface WorkflowDefinition {
  id: number;
  workflow_name: string;
  entity_type: string;
  steps: WorkflowStep[];
  is_active: boolean;
  created_at: string;
}

export interface WorkflowStep {
  step_number: number;
  step_name: string;
  required_role: UserRole;
  action_type: string;
  conditions: Record<string, any>;
}

export interface StatisticsOverview {
  total_drones: number;
  operational_drones: number;
  drones_in_maintenance: number;
  total_flights: number;
  total_flight_hours: number;
  active_transfers: number;
  pending_writeoffs: number;
}

export interface RiskAnalysis {
  drone_id: number;
  risk_score: number;
  risk_factors: RiskFactor[];
  recommendation: string;
}

export interface RiskFactor {
  factor: string;
  weight: number;
  value: number;
}

export interface MapHeatmapData {
  coordinates: GeoCoordinates;
  intensity: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  size: number;
  pages: number;
}

export interface ApiError {
  detail: string;
  code?: string;
}

export interface FormValidationError {
  field: string;
  message: string;
}
