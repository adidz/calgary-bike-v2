
export enum LaneType {
  REGIONAL_PATHWAY = 'Regional Pathway',
  PROTECTED_LANE = 'Protected Lane',
  PAINTED_LANE = 'Painted Lane',
  COMMUNITY_STREET = 'Community Street',
  MAJOR_STREET = 'Major Street'
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export type HazardCategory = 'pothole' | 'construction' | 'debris' | 'ice/snow' | 'other';

export interface HazardReport {
  id: string;
  category: HazardCategory;
  lat: number;
  lng: number;
  comment?: string;
  timestamp: number;
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface Recommendation {
  title: string;
  description: string;
  laneType: LaneType;
  sources?: GroundingSource[];
}

export interface Amenity {
  id: string;
  name: string;
  type: 'parking' | 'repair' | 'washroom' | 'transit';
  lat: number;
  lng: number;
  description: string;
}
