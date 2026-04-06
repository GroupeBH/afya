import type { RootState } from '@/store';

export const selectApiEntities = (state: RootState) => state.entities;
export const selectMyPatientProfile = (state: RootState) => state.entities.myPatientProfile;
export const selectSelectedPatient = (state: RootState) => state.entities.selectedPatient;
export const selectMyDoctorProfile = (state: RootState) => state.entities.myDoctorProfile;
export const selectDoctorPatients = (state: RootState) => state.entities.doctorPatients;
export const selectDoctorPatientsMeta = (state: RootState) => state.entities.doctorPatientsMeta;
export const selectActivePatientRecords = (state: RootState) => state.entities.activePatientRecords;
export const selectActivePatientRecordsMeta = (state: RootState) => state.entities.activePatientRecordsMeta;
export const selectActivePatientPrescriptions = (state: RootState) =>
  state.entities.activePatientPrescriptions;
export const selectActivePatientPrescriptionsMeta = (state: RootState) =>
  state.entities.activePatientPrescriptionsMeta;
export const selectActiveConversation = (state: RootState) => state.entities.activeConversation;
export const selectActiveConversationMeta = (state: RootState) => state.entities.activeConversationMeta;
