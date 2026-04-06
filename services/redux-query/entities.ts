import type {
  ChatMessage,
  DeviceToken,
  DoctorProfile,
  MedicalRecord,
  PaginationMeta,
  PatientProfile,
  Prescription,
  User,
} from '@/services/api/types';

export interface ApiEntitiesState {
  currentUser: User | null;
  myPatientProfile: PatientProfile | null;
  selectedPatient: PatientProfile | null;
  myDoctorProfile: DoctorProfile | null;
  doctorPatients: PatientProfile[];
  doctorPatientsMeta: PaginationMeta | null;
  activePatientRecords: MedicalRecord[];
  activePatientRecordsMeta: PaginationMeta | null;
  activePatientPrescriptions: Prescription[];
  activePatientPrescriptionsMeta: PaginationMeta | null;
  activeConversation: ChatMessage[];
  activeConversationMeta: PaginationMeta | null;
  registeredDevice: DeviceToken | null;
}

export const initialApiEntitiesState: ApiEntitiesState = {
  currentUser: null,
  myPatientProfile: null,
  selectedPatient: null,
  myDoctorProfile: null,
  doctorPatients: [],
  doctorPatientsMeta: null,
  activePatientRecords: [],
  activePatientRecordsMeta: null,
  activePatientPrescriptions: [],
  activePatientPrescriptionsMeta: null,
  activeConversation: [],
  activeConversationMeta: null,
  registeredDevice: null,
};
