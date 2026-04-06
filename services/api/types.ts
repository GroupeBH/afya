export type UserRole = 'PATIENT' | 'DOCTOR';
export type NotificationPlatform = 'android' | 'ios' | 'web';

export interface ApiEnvelope<TData, TMeta = unknown> {
  success: boolean;
  data?: TData;
  error?: unknown;
  meta?: TMeta;
}

export interface ApiResult<TData, TMeta = unknown> {
  data: TData;
  meta?: TMeta;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  total_pages: number;
  has_next: boolean;
  has_previous: boolean;
}

export interface PaginationQuery {
  page?: number;
  limit?: number;
}

export interface TokenPair {
  access_token: string;
  refresh_token: string;
  access_expires_at: string;
  refresh_expires_at: string;
}

export interface User {
  id: string;
  phone: string;
  role: UserRole;
  created_at: string;
  updated_at: string;
  last_login_at?: string;
}

export interface EmergencyContact {
  name: string;
  phone: string;
  relationship: string;
}

export interface PatientProfile {
  id: string;
  user_id: string;
  first_name: string;
  last_name: string;
  date_of_birth: string;
  gender: string;
  blood_type?: string;
  allergies?: string[];
  chronic_conditions?: string[];
  doctor_ids?: string[];
  emergency_contact?: EmergencyContact;
  created_at: string;
  updated_at: string;
}

export interface DoctorProfile {
  id: string;
  user_id: string;
  first_name: string;
  last_name: string;
  specialty: string;
  license_number: string;
  hospital: string;
  years_of_experience: number;
  patient_ids?: string[];
  created_at: string;
  updated_at: string;
}

export interface MedicalRecord {
  id: string;
  patient_id: string;
  doctor_id: string;
  consultation_date: string;
  symptoms?: string[];
  diagnosis: string;
  notes?: string;
  vital_signs?: Record<string, string>;
  follow_up_date?: string;
  created_at: string;
  updated_at: string;
}

export interface Medication {
  name: string;
  dosage: string;
  frequency: string;
  duration_days: number;
  instructions?: string;
}

export interface Reminder {
  medication_name: string;
  remind_at: string;
  message?: string;
}

export interface Prescription {
  id: string;
  patient_id: string;
  doctor_id: string;
  medications: Medication[];
  reminders?: Reminder[];
  notes?: string;
  starts_at?: string;
  ends_at?: string;
  created_at: string;
  updated_at: string;
}

export interface ChatMessage {
  id: string;
  conversation_id: string;
  sender_id: string;
  sender_role: string;
  recipient_id: string;
  recipient_role: string;
  content: string;
  created_at: string;
}

export interface DeviceToken {
  id: string;
  user_id: string;
  token: string;
  platform: NotificationPlatform;
  device_id?: string;
  app_version?: string;
  last_seen_at: string;
  notifications_on: boolean;
  created_at: string;
  updated_at: string;
}

export interface AuthPayload {
  user: User;
  tokens: TokenPair;
}

export interface RegisterRequest {
  phone: string;
  password: string;
  role: UserRole;
}

export interface LoginRequest {
  phone: string;
  password: string;
}

export interface RefreshRequest {
  refresh_token: string;
}

export interface LogoutRequest {
  refresh_token?: string;
}

export interface CreatePatientProfileRequest {
  first_name: string;
  last_name: string;
  date_of_birth: string;
  gender: string;
  blood_type?: string;
  allergies?: string[];
  chronic_conditions?: string[];
  emergency_contact?: EmergencyContact;
}

export interface CreateDoctorProfileRequest {
  first_name: string;
  last_name: string;
  specialty: string;
  license_number: string;
  hospital: string;
  years_of_experience: number;
}

export interface AddConsultationRequest {
  patient_id: string;
  consultation_date?: string;
  symptoms?: string[];
  diagnosis: string;
  notes?: string;
  vital_signs?: Record<string, string>;
  follow_up_date?: string;
}

export interface AddPrescriptionRequest {
  patient_id: string;
  medications: Medication[];
  reminders?: Reminder[];
  notes?: string;
  starts_at?: string;
  ends_at?: string;
}

export interface ScheduleRemindersRequest {
  reminders: Reminder[];
}

export interface SendMessageRequest {
  recipient_id: string;
  content: string;
}

export interface RegisterDeviceRequest {
  device_token: string;
  platform: NotificationPlatform;
  device_id?: string;
  app_version?: string;
}

export interface UnregisterDeviceRequest {
  device_token: string;
}
